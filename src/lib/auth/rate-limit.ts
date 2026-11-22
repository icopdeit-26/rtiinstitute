import { createHmac } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { RequestSecurityError } from "./request-security";
import { getAuthSecret } from "./secrets";

let lastCleanup = 0;

export async function checkRateLimit(
  namespace: string,
  identities: readonly string[],
  { limit, windowSeconds }: { limit: number; windowSeconds: number },
): Promise<void> {
  const key = createHmac("sha256", getAuthSecret("AUTH_RATE_LIMIT_SECRET"))
    .update(JSON.stringify([namespace, ...identities]))
    .digest("hex");
  const timestamp = Date.now();
  const now = new Date(timestamp);
  const expiresAt = new Date(timestamp + windowSeconds * 1000);
  const result = await prisma.$queryRaw<{ expiresAt: Date }[]>`
    INSERT INTO "AuthRateLimit" ("key", "counter", "windowStartedAt", "expiresAt")
    VALUES (${key}, 1, ${now}, ${expiresAt})
    ON CONFLICT ("key") DO UPDATE SET
      "counter" = CASE WHEN "AuthRateLimit"."expiresAt" <= ${now} THEN 1 ELSE "AuthRateLimit"."counter" + 1 END,
      "windowStartedAt" = CASE WHEN "AuthRateLimit"."expiresAt" <= ${now} THEN EXCLUDED."windowStartedAt" ELSE "AuthRateLimit"."windowStartedAt" END,
      "expiresAt" = CASE WHEN "AuthRateLimit"."expiresAt" <= ${now} THEN EXCLUDED."expiresAt" ELSE "AuthRateLimit"."expiresAt" END
    WHERE "AuthRateLimit"."expiresAt" <= ${now} OR "AuthRateLimit"."counter" < ${limit}
    RETURNING "expiresAt"
  `;

  if (!result.length) {
    const bucket = await prisma.authRateLimit.findUnique({ where: { key }, select: { expiresAt: true } });
    const retryAfter = bucket ? Math.max(1, Math.ceil((bucket.expiresAt.getTime() - timestamp) / 1000)) : 1;
    throw new RequestSecurityError(429, "Terlalu banyak percobaan. Coba lagi sebentar.", retryAfter);
  }

  if (timestamp - lastCleanup >= 15 * 60 * 1000) {
    lastCleanup = timestamp;
    await prisma.authRateLimit.deleteMany({ where: { expiresAt: { lte: now } } });
  }
}
