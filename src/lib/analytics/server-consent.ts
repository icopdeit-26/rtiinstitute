import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { getAuthSecret } from "@/lib/auth/secrets";

export const CONSENT_SESSION_COOKIE = "rti_consent_session";
export const ATTRIBUTION_COOKIE = "rti_utm";
const SIGNATURE_PATTERN = /^[a-f\d]{64}$/;
const SESSION_PATTERN = /^sid_[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/;

type Consent = { sessionId: string; expiresAt: number; analytics: boolean; policyHash: string };

function hashPolicy(policyVersion: string) {
  return createHash("sha256").update(policyVersion).digest("hex");
}

function sign(payload: string) {
  return createHmac("sha256", getAuthSecret("AUTH_RATE_LIMIT_SECRET")).update(`rti:browser-consent:${payload}`).digest("hex");
}

export function issueBrowserConsent(sessionId: string, policyVersion: string, expiresAt: number, analytics: boolean) {
  const payload = ["v1", sessionId, expiresAt, analytics ? "1" : "0", hashPolicy(policyVersion)].join(".");
  return `${payload}.${sign(payload)}`;
}

export function verifyBrowserConsent(token: string | undefined, policyVersion?: string): Consent | null {
  if (!token || token.length > 200) return null;
  const parts = token.split(".");
  if (parts.length !== 6) return null;
  const [version, sessionId, expiry, analytics, policyHash, signature] = parts;
  if (version !== "v1" || !SESSION_PATTERN.test(sessionId) || !/^\d{1,15}$/.test(expiry) ||
      (analytics !== "0" && analytics !== "1") || !SIGNATURE_PATTERN.test(policyHash) || !SIGNATURE_PATTERN.test(signature)) return null;
  const expiresAt = Number(expiry);
  if (expiresAt <= Date.now() || (policyVersion !== undefined && hashPolicy(policyVersion) !== policyHash)) return null;
  if (!timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(sign(parts.slice(0, -1).join(".")), "hex"))) return null;
  return { sessionId, expiresAt, analytics: analytics === "1", policyHash };
}

export async function getActiveAnalyticsConsent(token: string | undefined, currentPolicy?: string): Promise<Consent | null> {
  const consent = verifyBrowserConsent(token, currentPolicy);
  if (!consent?.analytics) return null;
  const { prisma } = await import("@/lib/db/prisma");
  const [record, policy] = await Promise.all([
    prisma.consentRecord.findFirst({
      where: { sessionId: consent.sessionId, revokedAt: null, contactId: null, publicSubmission: null },
      select: { policyVersion: true, categoriesJson: true },
      orderBy: { consentedAt: "desc" },
    }),
    currentPolicy ?? readCurrentPolicy(),
  ]);
  const categories = record?.categoriesJson;
  if (!record || record.policyVersion !== policy || consent.policyHash !== hashPolicy(policy) ||
      !categories || typeof categories !== "object" || Array.isArray(categories) || categories.analytics !== true) return null;
  return consent;
}

async function readCurrentPolicy(): Promise<string> {
  const [{ prisma }, { DEFAULT_SITE_SETTINGS }, { readStoredSiteSetting }] = await Promise.all([
    import("@/lib/db/prisma"), import("@/lib/cms/settings"), import("@/lib/cms/site-settings-schema"),
  ]);
  const pdp = await prisma.setting.findUnique({ where: { key: "pdp" }, select: { valueJson: true } });
  return readStoredSiteSetting("pdp", pdp?.valueJson).policyVersion ?? DEFAULT_SITE_SETTINGS.pdp.policyVersion;
}

const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

export function sanitizeAttribution(get: (key: string) => unknown) {
  const entries = ATTRIBUTION_KEYS.flatMap((key) => {
    const value = get(key);
    if (typeof value !== "string") return [];
    const slug = value.trim();
    if (!/^[a-z\d][a-z\d_.-]{0,79}$/i.test(slug) || /\d[\d_.-]{6,}\d/.test(slug)) return [];
    return [[key, slug]];
  });
  return entries.length ? Object.fromEntries(entries) as Record<string, string> : undefined;
}
