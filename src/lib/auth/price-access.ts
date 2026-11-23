import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import { prisma } from "@/lib/db/prisma";
import { isSecureRequest } from "./session";
import { getAuthSecret } from "./secrets";
import type { PriceVisibilityMode } from "@/lib/cms/settings";
import type { PricingVisibility, PublicPriceMode } from "@/lib/pricing/visibility";

export const PRICE_ACCESS_COOKIE = "rti_price_access";
const PRICE_ACCESS_TTL = 60 * 60 * 24; // 24 hours

function getKey(): Uint8Array {
  return new Uint8Array(getAuthSecret("PRICE_ACCESS_SECRET"));
}

export async function issuePriceAccessCookie(
  leadCode: string,
  request?: Request
): Promise<void> {
  const token = await new SignJWT({ leadCode })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("rti:price-access")
    .setIssuedAt()
    .setExpirationTime(`${PRICE_ACCESS_TTL}s`)
    .sign(getKey());

  const store = await cookies();
  store.set(PRICE_ACCESS_COOKIE, token, {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: "lax",
    path: "/",
    maxAge: PRICE_ACCESS_TTL,
  });
}

export const getPriceAccessSession = cache(async (): Promise<{ leadCode: string } | null> => {
  const store = await cookies();
  const token = store.get(PRICE_ACCESS_COOKIE)?.value;
  if (!token) return null;
  let leadCode: string;
  try {
    const { payload } = await jwtVerify(token, getKey(), {
      algorithms: ["HS256"],
      audience: "rti:price-access",
    });
    if (typeof payload.leadCode !== "string") return null;
    leadCode = payload.leadCode;
  } catch {
    return null;
  }

  const active = await prisma.publicLeadSubmission.findUnique({
    where: {
      referenceCode: leadCode,
      kind: "PRICE_UNLOCK",
      lead: { deletedAt: null },
      consent: { revokedAt: null },
    },
    select: { referenceCode: true },
  });
  return active ? { leadCode } : null;
});

export async function canSessionViewPrices(
  visibilityMode: PriceVisibilityMode
): Promise<boolean> {
  return (await getPublicPriceMode({ visibilityMode })) === "exact";
}

export async function getPublicPriceMode(
  { visibilityMode }: Pick<PricingVisibility, "visibilityMode">,
): Promise<PublicPriceMode> {
  if (visibilityMode === "PUBLIC") return "exact";
  if (visibilityMode === "RANGE") return "range";
  if (visibilityMode === "GATED" && await getPriceAccessSession()) return "exact";
  return "locked";
}
