import { timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { decodeAuthSecret } from "./secrets";

const INGRESS_KEY_HEADER = "x-rti-ingress-key";
// Hostinger CDN menimpa X-Real-IP dan menambahkan alamat yang terhubung sebagai entri terakhir
// X-Forwarded-For. Header lain diteruskan apa adanya dari klien sehingga tidak boleh dipercaya.
// https://www.hostinger.com/support/hostinger-cdn-visitor-ip-addresses-in-logs-and-analytics/
const MANAGED_IP_HEADERS = ["x-real-ip", "x-forwarded-for"] as const;

export function isManagedIngressMode(environment: NodeJS.ProcessEnv = process.env): boolean {
  return environment.RTI_INGRESS_MODE?.trim().toLowerCase() === "managed";
}

function isValidIpHeaderName(headerName: string | undefined): headerName is string {
  return Boolean(headerName && /^x-[a-z0-9-]{1,61}$/.test(headerName) && headerName !== INGRESS_KEY_HEADER);
}

function ingressSettings(environment: NodeJS.ProcessEnv) {
  const ipHeader = environment.RTI_TRUST_IP_HEADER?.trim();
  const secret = decodeAuthSecret(environment.RTI_INGRESS_SHARED_SECRET);
  if (!isValidIpHeaderName(ipHeader) || !secret) {
    return null;
  }
  return { ipHeader, secret };
}

export function validateIngressEnvironment(environment = process.env): void {
  if (isManagedIngressMode(environment)) {
    const ipHeader = environment.RTI_TRUST_IP_HEADER?.trim();
    if (ipHeader && !isValidIpHeaderName(ipHeader)) {
      throw new Error("RTI_TRUST_IP_HEADER harus berupa nama header huruf kecil diawali x-.");
    }
    const rawSecret = environment.RTI_INGRESS_SHARED_SECRET?.trim();
    if (rawSecret && !decodeAuthSecret(rawSecret)) {
      throw new Error("RTI_INGRESS_SHARED_SECRET memerlukan rahasia 32 byte.");
    }
    return;
  }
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

function lastForwardedIp(rawValue: string | null): string | null {
  return normalizeClientIp(rawValue?.split(",").at(-1) ?? "");
}

export function verifiedIngressClientIp(headers: Headers): string | null {
  const settings = ingressSettings(process.env);
  if (settings) {
    const supplied = decodeAuthSecret(headers.get(INGRESS_KEY_HEADER) ?? undefined);
    if (supplied && timingSafeEqual(supplied, settings.secret)) {
      return normalizeClientIp(headers.get(settings.ipHeader) ?? "");
    }
  }
  if (!isManagedIngressMode(process.env)) return null;

  // Tanpa rahasia ingress, RTI_TRUST_IP_HEADER khusus (mis. x-rti-client-ip) dapat diisi oleh klien.
  for (const headerName of MANAGED_IP_HEADERS) {
    const clientIp = lastForwardedIp(headers.get(headerName));
    if (clientIp) return clientIp;
  }
  return "127.0.0.1";
}
