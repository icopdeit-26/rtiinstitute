import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog } from "@/lib/audit/logger";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import {
  getRateLimitClient,
  readJsonBody,
  requestSecurityResponse,
  requireSameOrigin,
} from "@/lib/auth/request-security";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";

const ResetSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i),
  password: z.string().min(12).max(72).refine((password) => !bcrypt.truncates(password)),
});

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const source = getRateLimitClient(request);
    const parsed = ResetSchema.safeParse(await readJsonBody(request, 4096));
    if (!parsed.success) {
      return NextResponse.json({ error: "Tautan reset tidak valid atau sudah kedaluwarsa." }, { status: 400 });
    }

    const { token, password } = parsed.data;
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await checkRateLimit("admin-password-reset-complete-source", [source], { limit: 10, windowSeconds: 3600 });
    await checkRateLimit("admin-password-reset-complete-token", [tokenHash, source], { limit: 5, windowSeconds: 3600 });

    const passwordHash = await bcrypt.hash(password, 12);
    const now = new Date();
    const changed = await prisma.$transaction(async (tx) => {
      const reset = await tx.adminPasswordReset.findUnique({
        where: { tokenHash },
        select: { userId: true, expiresAt: true, usedAt: true },
      });
      if (!reset || reset.usedAt || reset.expiresAt <= now) return false;

      const consumed = await tx.adminPasswordReset.updateMany({
        where: { tokenHash, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (consumed.count !== 1) return false;

      const updated = await tx.user.updateMany({
        where: { id: reset.userId, isActive: true, deletedAt: null },
        data: { passwordHash },
      });
      if (updated.count !== 1) return false;

      await tx.adminPasswordReset.deleteMany({ where: { userId: reset.userId } });
      await tx.adminSession.deleteMany({ where: { userId: reset.userId } });
      return true;
    });

    if (!changed) {
      return NextResponse.json({ error: "Tautan reset tidak valid atau sudah kedaluwarsa." }, { status: 400 });
    }

    await recordAuditLog({ action: "AUTH_PASSWORD_RESET", entityType: "USER" });
    return NextResponse.json(
      { message: "Kata sandi berhasil diperbarui. Silakan masuk kembali dan verifikasi TOTP." },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    const rejected = requestSecurityResponse(error);
    if (rejected) return rejected;
    console.error("[API auth/password-reset/complete]", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "Gagal memproses reset password." }, { status: 503 });
  }
}
