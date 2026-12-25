import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { authenticator } from "otplib";
import QRCode from "qrcode";
import { z } from "zod";
import { recordAuditLog } from "@/lib/audit/logger";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getRateLimitClient, readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { beginAdminLogin } from "@/lib/auth/session";
import { decryptTotpSecret, encryptTotpSecret, generateTotpSetup } from "@/lib/auth/totp";
import { prisma } from "@/lib/db/prisma";

const LoginSchema = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(8).max(72).refine((password) => !bcrypt.truncates(password)),
});

const DUMMY_PASSWORD_HASH = "$2b$12$tFs..nsOd5.6vnnYGpMOHusPzms5fMi8qZy/RPp076H0ZB1xzIKf6";

function invalidCredentials() {
  return NextResponse.json({ error: "Kredensial tidak valid" }, { status: 401 });
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const source = getRateLimitClient(request);
    await checkRateLimit("admin-login-source", [source], { limit: 120, windowSeconds: 900 });

    const parsed = LoginSchema.safeParse(await readJsonBody(request, 4096));
    if (!parsed.success) return NextResponse.json({ error: "Email atau kata sandi tidak valid" }, { status: 400 });

    const { email, password } = parsed.data;
    await checkRateLimit("admin-login-account-source", [email, source], { limit: 10, windowSeconds: 900 });
    await checkRateLimit("admin-login-account", [email], { limit: 50, windowSeconds: 3600 });

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, passwordHash: true, isActive: true, deletedAt: true, totpEnabled: true, totpSecretEncrypted: true },
    });
    const activeUser = user?.isActive && !user.deletedAt ? user : null;
    const valid = await bcrypt.compare(password, activeUser?.passwordHash ?? DUMMY_PASSWORD_HASH);
    if (!activeUser || !valid) {
      await recordAuditLog({ action: "AUTH_LOGIN_DENIED", entityType: "USER" });
      return invalidCredentials();
    }

    let setup: { qrDataUrl: string; manualSecret: string } | undefined;
    // The secret is only ever returned until the first code is verified; afterwards the factor is never shown again.
    if (!activeUser.totpEnabled) {
      let encrypted = activeUser.totpSecretEncrypted;
      if (!encrypted) {
        const generated = encryptTotpSecret(generateTotpSetup(email).secret);
        const stored = await prisma.user.updateMany({
          where: { id: activeUser.id, passwordHash: activeUser.passwordHash, isActive: true, deletedAt: null, totpEnabled: false, totpSecretEncrypted: null },
          data: { totpSecretEncrypted: generated },
        });
        encrypted = stored.count ? generated : (await prisma.user.findFirst({
          where: { id: activeUser.id, totpEnabled: false }, select: { totpSecretEncrypted: true },
        }))?.totpSecretEncrypted ?? null;
      }
      if (!encrypted) return invalidCredentials();
      const secret = decryptTotpSecret(encrypted);
      setup = { qrDataUrl: await QRCode.toDataURL(authenticator.keyuri(email, "RTI Institute Admin", secret), { width: 440, margin: 2 }), manualSecret: secret };
    } else if (!activeUser.totpSecretEncrypted) {
      return NextResponse.json({ error: "Faktor 2FA belum disiapkan. Hubungi administrator." }, { status: 403 });
    }

    if (!await beginAdminLogin(activeUser.id, activeUser.passwordHash, request)) return invalidCredentials();

    await recordAuditLog({
      actorId: activeUser.id,
      actorEmail: activeUser.email,
      action: setup ? "AUTH_2FA_SETUP_SHOWN" : "AUTH_LOGIN_STEP1",
      entityType: "USER",
      entityId: activeUser.id,
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json(setup ? { requires2FASetup: true, ...setup } : { requires2FAVerify: true });
  } catch (error) {
    const rejected = requestSecurityResponse(error);
    if (rejected) return rejected;
    console.error("[API auth/login]", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "Gagal memproses login" }, { status: 503 });
  }
}
