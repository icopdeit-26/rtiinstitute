import { timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { decodeAuthSecret } from "./secrets";

const INGRESS_KEY_HEADER = "x-rti-ingress-key";

function ingressSettings(environment: NodeJS.ProcessEnv) {
  const ipHeader = environment.RTI_TRUST_IP_HEADER;
  const secret = decodeAuthSecret(environment.RTI_INGRESS_SHARED_SECRET);
  if (!ipHeader || !/^x-[a-z0-9-]{1,61}$/.test(ipHeader) || ipHeader === INGRESS_KEY_HEADER || !secret) {
    return null;
  }
  return { ipHeader, secret };
}

export function validateIngressEnvironment(environment = process.env): void {
  if (!ingressSettings(environment)) {
    throw new Error("Set RTI_TRUST_IP_HEADER to a dedicated lowercase x- header and RTI_INGRESS_SHARED_SECRET to 32 random bytes.");
  }
}

function normalizeClientIp(value: string): string | null {
  const ip = value.trim();
  if (isIP(ip) === 4) return ip;
  if (isIP(ip) !== 6 || ip.includes("%")) return null;
  const canonical = new URL(`http://[${ip}]`).hostname.slice(1, -1);
  if (!canonical.startsWith("::ffff:")) return canonical;
  const [high, low] = canonical.slice("::ffff:".length).split(":").map((part) => Number.parseInt(part, 16));
  return [high >>> 8, high & 255, low >>> 8, low & 255].join(".");
}

export function verifiedIngressClientIp(headers: Headers): string | null {
  const settings = ingressSettings(process.env);
  const supplied = decodeAuthSecret(headers.get(INGRESS_KEY_HEADER) ?? undefined);
  if (!settings || !supplied || !timingSafeEqual(supplied, settings.secret)) return null;
  return normalizeClientIp(headers.get(settings.ipHeader) ?? "");
}
