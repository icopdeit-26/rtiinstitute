import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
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
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const user = await prisma.user.findFirst({
      where: { email, isActive: true, deletedAt: null },
      select: { id: true, email: true },
    });

    if (user) {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 30 * 60 * 1000);
      await prisma.$transaction(async (tx) => {
        await tx.adminPasswordReset.deleteMany({ where: { userId: user.id } });
        await tx.adminPasswordReset.create({ data: { tokenHash, userId: user.id, expiresAt } });
      });

      const origin = getRequestSiteOrigin(request);
      const resetUrl = new URL("/admin/reset-password", origin);
      resetUrl.searchParams.set("token", token);
      try {
        await sendAdminPasswordResetEmail(user.email, resetUrl.toString());
      } catch (error) {
        await prisma.adminPasswordReset.deleteMany({ where: { tokenHash } });
        console.error("[AUTH password-reset email]", error instanceof Error ? error.name : "UnknownError");
      }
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
