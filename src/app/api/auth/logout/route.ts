import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit/logger";
import { requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { clearAdminSessionCookie, getAdminSession } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const session = await getAdminSession();
    await clearAdminSessionCookie(request);
    if (session) {
      await recordAuditLog({
        actorId: session.userId,
        actorEmail: session.email,
        action: "AUTH_LOGOUT",
        entityType: "USER",
        entityId: session.userId,
        userAgent: request.headers.get("user-agent"),
      });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    const rejected = requestSecurityResponse(error);
    if (rejected) return rejected;
    return NextResponse.json({ error: "Gagal mengakhiri sesi" }, { status: 503 });
  }
}
