import { NextResponse } from "next/server";
import { verifiedIngressClientIp } from "./ingress";

export class RequestSecurityError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly retryAfter?: number,
  ) {
    super(message);
  }
}

export function requestSecurityResponse(error: unknown): NextResponse | null {
  if (!(error instanceof RequestSecurityError)) return null;
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (error.retryAfter !== undefined) headers.set("Retry-After", String(error.retryAfter));
  return NextResponse.json({ error: error.message }, { status: error.status, headers });
}

export function getRequestSiteOrigin(request: Request): string {
  const environment = process.env;
  if (process.env.NODE_ENV === "production") {
    const expected = environment.NEXT_PUBLIC_SITE_URL && URL.parse(environment.NEXT_PUBLIC_SITE_URL)?.origin;
    if (!expected) throw new RequestSecurityError(503, "Layanan belum tersedia.");
    return expected;
  }
  const parsed = URL.parse(request.url);
  if (!parsed) throw new RequestSecurityError(503, "Layanan belum tersedia.");
  const host = request.headers.get("host")?.trim();
  if (host && !/[\s/?#@\\]/.test(host)) {
    const fromHost = URL.parse(`${parsed.protocol}//${host}`);
    if (fromHost && fromHost.origin !== "null") return fromHost.origin;
  }
  return parsed.origin;
}

export function requireSameOrigin(request: Request): void {
  const expected = getRequestSiteOrigin(request);
  const origin = request.headers.get("origin");
  const referrer = request.headers.get("referer");
  const fetchSite = request.headers.get("sec-fetch-site");
  // Subdomains and requests without evidence of their source are outside the browser trust boundary.
  const sourceMatches = origin !== null
    ? origin === expected
    : referrer !== null
      ? URL.parse(referrer)?.origin === expected
      : fetchSite === "same-origin";
  if (!sourceMatches || fetchSite === "same-site" || fetchSite === "cross-site") {
    throw new RequestSecurityError(403, "Asal permintaan tidak diizinkan.");
  }
}

export function getRateLimitClient(request: Request): string {
  const client = verifiedIngressClientIp(request.headers);
  if (client) return client;
  if (process.env.NODE_ENV !== "production") return "local-development";
  throw new RequestSecurityError(503, "Layanan belum tersedia. Coba lagi sebentar.");
}

export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (contentType !== "application/json") throw new RequestSecurityError(415, "Gunakan format application/json.");
  if (Number(request.headers.get("content-length")) > maxBytes) {
    void request.body?.cancel().catch(() => undefined);
    throw new RequestSecurityError(413, "Ukuran permintaan melebihi batas.");
  }
  if (!request.body) throw new RequestSecurityError(400, "Isi permintaan JSON tidak valid.");

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => undefined);
        throw new RequestSecurityError(413, "Ukuran permintaan melebihi batas.");
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode()) as unknown;
  } catch (error) {
    if (error instanceof RequestSecurityError) throw error;
    void reader.cancel().catch(() => undefined);
    throw new RequestSecurityError(400, "Isi permintaan JSON tidak valid.");
  } finally {
    reader.releaseLock();
  }
}
