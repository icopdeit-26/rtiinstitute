import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { isSecureRequest } from "@/lib/auth/session-cookie";
import { formError, preferencePolicyHash, publicConsentFingerprint, readPublicForm } from "@/lib/leads/public-submissions";

const ConsentSchema = z.object({
  sessionId: z.string().min(6).max(128).optional(),
  categories: z.object({
    essential: z.literal(true),
    analytics: z.boolean(),
    marketing: z.boolean(),
    whatsapp: z.boolean().default(false),
    aiChat: z.boolean().default(false),
  }),
});

export async function POST(request: Request) {
  try {
    const { body, clientIp } = await readPublicForm(request, 4096, "public-consent");
    const parsed = ConsentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload consent tidak valid" }, { status: 400 });
    }

    const settings = await getSiteSettings();
    const jar = await cookies();
    const previous = jar.get("rti_consent_session")?.value;
    const sessionId = previous && /^sid_[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(previous)
      ? previous : `sid_${randomUUID()}`;
    const saved = await prisma.$transaction(async tx => {
      await tx.consentRecord.updateMany({
        where: { sessionId, revokedAt: null, contactId: null, publicSubmission: null },
        data: { revokedAt: new Date() },
      });
      return tx.consentRecord.create({
        data: {
          sessionId,
          categoriesJson: parsed.data.categories,
          policyVersion: settings.pdp.policyVersion,
          ipHash: publicConsentFingerprint(clientIp),
          userAgent: request.headers.get("user-agent")?.slice(0, 200) ?? null,
        },
      });
    }, { isolationLevel: "Serializable" });
    const cookieOptions = {
      httpOnly: true, secure: isSecureRequest(request), sameSite: "lax" as const, path: "/", maxAge: 180 * 86_400,
    };
    jar.set("rti_consent_session", sessionId, cookieOptions);
    jar.set("rti_analytics_allowed", parsed.data.categories.analytics ? preferencePolicyHash(settings.pdp.policyVersion) : "", {
      ...cookieOptions, maxAge: parsed.data.categories.analytics ? cookieOptions.maxAge : 0,
    });
    if (!parsed.data.categories.analytics) jar.set("rti_utm", "", { ...cookieOptions, maxAge: 0 });

    return NextResponse.json({
      id: saved.id,
      policyVersion: saved.policyVersion,
      consentedAt: saved.consentedAt,
    });
  } catch (error) {
    return formError(error, "Gagal menyimpan preferensi privasi", "consent");
  }
}
