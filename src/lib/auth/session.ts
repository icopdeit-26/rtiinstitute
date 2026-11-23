import { createHash, randomBytes } from "node:crypto";
import type { Prisma, RoleCode } from "@prisma/client";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/db/prisma";
import { hasPermission, type Permission } from "./rbac";
import { verifiedIngressClientIp } from "./ingress";
import { SESSION_COOKIE_NAME, isSecureRequest } from "./session-cookie";

export { isSecureRequest } from "./session-cookie";

const SESSION_TTL_SECONDS = 8 * 60 * 60;
const PENDING_TTL_SECONDS = 5 * 60;

export interface AdminSessionPayload {
  userId: string;
  email: string;
  name: string;
  roleCode: RoleCode;
  totpVerified: boolean;
}

function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function currentTokenHash(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  if (process.env.NODE_ENV === "production" && !verifiedIngressClientIp(await headers())) return null;
  return tokenHash(token);
}

async function writeSessionCookie(token: string, maxAge: number, request: Request): Promise<void> {
  (await cookies()).set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function beginAdminLogin(userId: string, passwordHash: string, request: Request): Promise<boolean> {
  const token = randomBytes(32).toString("hex");
  const previous = await currentTokenHash();
  const now = new Date();
  const created = await prisma.$transaction(async (tx) => {
    const [user] = await tx.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "User"
      WHERE "id" = CAST(${userId} AS UUID) AND "passwordHash" = ${passwordHash}
        AND "isActive" AND "deletedAt" IS NULL AND "totpSecretEncrypted" IS NOT NULL
      FOR UPDATE
    `;
    if (!user) return false;

    await tx.adminSession.deleteMany({ where: { userId, expiresAt: { lte: now } } });
    if (previous) await tx.adminSession.deleteMany({ where: { tokenHash: previous } });
    await tx.adminSession.create({ data: {
      userId,
      tokenHash: tokenHash(token),
      expiresAt: new Date(now.getTime() + PENDING_TTL_SECONDS * 1000),
    } });
    return true;
  });

  if (created) await writeSessionCookie(token, PENDING_TTL_SECONDS, request);
  return created;
}

async function currentSessionWhere(totpVerified: boolean): Promise<Prisma.AdminSessionWhereInput | null> {
  const hash = await currentTokenHash();
  if (!hash) return null;
  return {
    tokenHash: hash,
    totpVerified,
    expiresAt: { gt: new Date() },
    user: {
      isActive: true, deletedAt: null, totpSecretEncrypted: { not: null },
      ...(totpVerified ? { totpEnabled: true } : {}),
    },
  };
}

export async function getPendingAdminSession() {
  const where = await currentSessionWhere(false);
  if (!where) return null;
  return prisma.adminSession.findFirst({
    where,
    select: {
      tokenHash: true,
      user: { select: {
        id: true, email: true, totpSecretEncrypted: true,
        role: { select: { code: true } },
      } },
    },
  });
}

const invalidPendingSession = new Error("INVALID_PENDING_SESSION");

export async function verifyAdminSession(
  pending: NonNullable<Awaited<ReturnType<typeof getPendingAdminSession>>>,
  step: bigint,
  request: Request,
): Promise<boolean> {
  const token = randomBytes(32).toString("hex");
  const { user } = pending;
  try {
    await prisma.$transaction(async (tx) => {
      const now = new Date();
      const factor = await tx.user.updateMany({
        where: {
          id: user.id, isActive: true, deletedAt: null, totpSecretEncrypted: user.totpSecretEncrypted,
          OR: [{ totpLastUsedStep: null }, { totpLastUsedStep: { lt: step } }],
        },
        data: { totpEnabled: true, totpLastUsedStep: step, lastLoginAt: now },
      });
      if (!factor.count) throw invalidPendingSession;

      const consumed = await tx.adminSession.deleteMany({ where: {
        tokenHash: pending.tokenHash, userId: user.id, totpVerified: false, expiresAt: { gt: now },
      } });
      if (!consumed.count) throw invalidPendingSession;

      await tx.adminSession.create({ data: {
        userId: user.id,
        tokenHash: tokenHash(token),
        totpVerified: true,
        expiresAt: new Date(now.getTime() + SESSION_TTL_SECONDS * 1000),
      } });
    });
  } catch (error) {
    if (error === invalidPendingSession) return false;
    throw error;
  }
  await writeSessionCookie(token, SESSION_TTL_SECONDS, request);
  return true;
}

export async function clearAdminSessionCookie(request: Request): Promise<void> {
  const hash = await currentTokenHash();
  if (hash) await prisma.adminSession.deleteMany({ where: { tokenHash: hash } });
  await writeSessionCookie("", 0, request);
}

export const getAdminSession = cache(async (): Promise<AdminSessionPayload | null> => {
  const where = await currentSessionWhere(true);
  if (!where) return null;
  const session = await prisma.adminSession.findFirst({
    where,
    select: { user: { select: { id: true, email: true, name: true, role: { select: { code: true } } } } },
  });
  if (!session) return null;
  const { user } = session;
  return { userId: user.id, email: user.email, name: user.name, roleCode: user.role.code, totpVerified: true };
});

export async function requireAdminPermission(permission: Permission): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) throw new Error("UNAUTHORIZED");
  if (!hasPermission(session.roleCode, permission)) throw new Error("FORBIDDEN");
  return session;
}

export async function requireAdminPagePermission(permission: Permission): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    const requested = (await headers()).get("x-rti-admin-path");
    redirect(requested ? `/admin/login?${new URLSearchParams({ next: requested })}` : "/admin/login");
  }
  if (!hasPermission(session.roleCode, permission)) redirect("/admin");
  return session;
}
