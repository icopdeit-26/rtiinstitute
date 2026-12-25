import { createHash, randomBytes } from "node:crypto";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import {
  getRateLimitClient,
  getRequestSiteOrigin,
  readJsonBody,
  requestSecurityResponse,
  requireSameOrigin,
} from "@/lib/auth/request-security";
import { assertSmtpConfigured, sendAdminPasswordResetEmail } from "@/lib/auth/password-reset-email";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";

const RequestSchema = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
});

const genericResponse = () => NextResponse.json(
  { message: "Jika alamat email terdaftar, instruksi reset password akan dikirim." },
  { headers: { "Cache-Control": "private, no-store" } },
);

async function issuePasswordReset(user: { id: string; email: string }, origin: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  try {
    await prisma.$transaction(async (tx) => {
      await tx.adminPasswordReset.deleteMany({ where: { userId: user.id } });
      await tx.adminPasswordReset.create({
        data: { tokenHash, userId: user.id, expiresAt: new Date(Date.now() + 30 * 60 * 1000) },
      });
    });
    // A fragment never leaves the browser, so the token stays out of CDN and access logs.
    const resetUrl = new URL("/admin/reset-password", origin);
    resetUrl.hash = `token=${token}`;
    await sendAdminPasswordResetEmail(user.email, resetUrl.toString());
  } catch (error) {
    console.error("[AUTH password-reset email]", error instanceof Error ? error.name : "UnknownError");
    await prisma.adminPasswordReset.deleteMany({ where: { tokenHash } }).catch(() => undefined);
  }
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const source = getRateLimitClient(request);
    const parsed = RequestSchema.safeParse(await readJsonBody(request, 2048));
    if (!parsed.success) return NextResponse.json({ error: "Alamat email tidak valid." }, { status: 400 });

    assertSmtpConfigured();
    const email = parsed.data.email;
    await checkRateLimit("admin-password-reset-source", [source], { limit: 10, windowSeconds: 3600 });
    await checkRateLimit("admin-password-reset-email", [email, source], { limit: 3, windowSeconds: 3600 });
    // Bound recovery requests per mailbox independently of the client IP.
    // Apply the same limit before any account lookup, including unknown mailboxes.
    await checkRateLimit("admin-password-reset-account", [email], { limit: 8, windowSeconds: 3600 });

    // Validate SMTP configuration before checking account existence so configuration
    // failures cannot become an account-enumeration signal.
    const user = await prisma.user.findFirst({
      where: { email, isActive: true, deletedAt: null },
      select: { id: true, email: true },
    });

    if (user) {
      const origin = getRequestSiteOrigin(request);
      // Token creation and SMTP delivery run after the response, so its latency does not
      // reveal whether the mailbox belongs to an administrator.
      after(() => issuePasswordReset(user, origin));
    }

    return genericResponse();
  } catch (error) {
    const rejected = requestSecurityResponse(error);
    if (rejected) return rejected;
    console.error("[API auth/password-reset/request]", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json(
      { error: "Layanan reset password sementara tidak tersedia." },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
