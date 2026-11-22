import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog } from "@/lib/audit/logger";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getRateLimitClient, readJsonBody, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { getPendingAdminSession, verifyAdminSession } from "@/lib/auth/session";
import { decryptTotpSecret, getVerifiedTotpStep } from "@/lib/auth/totp";

const VerifySchema = z.object({ code: z.string().regex(/^\d{6}$/) });

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const source = getRateLimitClient(request);
    await checkRateLimit("admin-totp-source", [source], { limit: 80, windowSeconds: 900 });
    const pending = await getPendingAdminSession();
    if (!pending?.user.totpSecretEncrypted) {
      return NextResponse.json({ error: "Sesi login sudah berakhir. Silakan login ulang." }, { status: 401 });
    }

    const { user } = pending;
    await checkRateLimit("admin-totp-account", [user.id], { limit: 8, windowSeconds: 300 });
    const parsed = VerifySchema.safeParse(await readJsonBody(request, 1024));
    if (!parsed.success) return NextResponse.json({ error: "Kode 2FA harus 6 digit" }, { status: 400 });

    const secret = decryptTotpSecret(pending.user.totpSecretEncrypted);
    const step = getVerifiedTotpStep(parsed.data.code, secret);
    const verified = step !== null && await verifyAdminSession(pending, step, request);

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: verified ? "AUTH_2FA_VERIFIED" : "AUTH_2FA_DENIED",
      entityType: "USER",
      entityId: user.id,
      userAgent: request.headers.get("user-agent"),
    });

    return verified
      ? NextResponse.json({ ok: true, role: user.role.code })
      : NextResponse.json({ error: "Kode 2FA tidak cocok atau sudah kedaluwarsa" }, { status: 401 });
  } catch (error) {
    const rejected = requestSecurityResponse(error);
    if (rejected) return rejected;
    console.error("[API auth/verify-2fa]", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "Verifikasi 2FA gagal" }, { status: 503 });
  }
}
