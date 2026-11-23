import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { getPublicFormRetentionDays } from "@/lib/config/runtime-environment";
import { isSecureRequest } from "@/lib/auth/session-cookie";
import { formError, publicConsentFingerprint, readPublicForm } from "@/lib/leads/public-submissions";
import { ATTRIBUTION_COOKIE, CONSENT_SESSION_COOKIE, issueBrowserConsent, verifyBrowserConsent } from "@/lib/analytics/server-consent";

const ConsentSchema = z.object({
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
    const previous = verifyBrowserConsent(jar.get(CONSENT_SESSION_COOKIE)?.value);
    const sessionId = previous?.sessionId ?? `sid_${randomUUID()}`;
    const savePreferences = () => prisma.$transaction(async tx => {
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
    const saved = await savePreferences().catch((error: unknown) => {
      // Another tab may have just updated these preferences.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") return savePreferences();
      throw error;
    });
    const maxAge = Math.min(180, getPublicFormRetentionDays() ?? 180) * 86_400;
    const expiresAt = new Date(saved.consentedAt.getTime() + maxAge * 1000);
    const cookieOptions = {
      httpOnly: true, secure: isSecureRequest(request), sameSite: "lax" as const, path: "/", maxAge,
    };
    jar.set(CONSENT_SESSION_COOKIE, issueBrowserConsent(sessionId, saved.policyVersion, expiresAt.getTime(),
      parsed.data.categories.analytics), cookieOptions);
    if (jar.has("rti_analytics_allowed")) jar.set("rti_analytics_allowed", "", { ...cookieOptions, maxAge: 0 });
    jar.set(ATTRIBUTION_COOKIE, "", { ...cookieOptions, maxAge: 0 });

    return NextResponse.json({
      policyVersion: saved.policyVersion,
      consentedAt: saved.consentedAt,
      expiresAt,
    });
  } catch (error) {
    return formError(error, "Gagal menyimpan preferensi privasi", "consent");
  }
}
