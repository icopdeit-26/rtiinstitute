import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { verifiedIngressClientIp } from "@/lib/auth/ingress";
import { getRequestSiteOrigin, requestSecurityResponse, requireSameOrigin } from "@/lib/auth/request-security";
import { SESSION_COOKIE_NAME, isSecureRequest } from "@/lib/auth/session-cookie";
import { ATTRIBUTION_COOKIE, CONSENT_SESSION_COOKIE, getActiveAnalyticsConsent, sanitizeAttribution } from "@/lib/analytics/server-consent";

const LEGACY_TRAINING_KITS = "/uploads/training-kits";
// Rute JSON terbesar menerima 512 KB. Hanya dua rute unggah admin yang memerlukan batas 26 MB.
// Pendaftaran trainer menerima CV PDF 3 MB dari publik, dengan pembatasan percobaan per IP di rutenya.
const MAX_REQUEST_BYTES = 1024 * 1024;
const MAX_UPLOAD_BYTES = 26 * 1024 * 1024;
const MAX_TRAINER_FORM_BYTES = 4 * 1024 * 1024;
const UPLOAD_ROUTE = /^\/api\/admin\/(?:import\/excel|training-kits\/[^/]+\/assets)\/?$/;

/**
 * Situs hanya dilayani dari origin kanonis. Pengunjung www dialihkan karena formulir dari host lain
 * ditolak pemeriksaan asal permintaan, dan isi yang sama tidak boleh terindeks di dua host.
 */
function canonicalHostRedirect(request: NextRequest): NextResponse | null {
  if (process.env.NODE_ENV !== "production" || !["GET", "HEAD"].includes(request.method)) return null;
  const canonical = process.env.NEXT_PUBLIC_SITE_URL && URL.parse(process.env.NEXT_PUBLIC_SITE_URL);
  if (!canonical) return null;
  // Proxy hosting bisa menaruh host pengunjung di salah satu header. Bila ada yang sudah kanonis,
  // jangan alihkan, supaya permintaan tidak berputar.
  const hosts = ["x-forwarded-host", "host"].map((name) => (request.headers.get(name) ?? "").split(",")[0].trim().toLowerCase().replace(/:\d+$/, ""));
  if (!hosts.includes(`www.${canonical.hostname}`) || hosts.includes(canonical.hostname)) return null;
  const { pathname, search } = request.nextUrl;
  // no-store: bila CDN menyimpan respons ini tanpa membedakan host, pengunjung host kanonis ikut berputar.
  return NextResponse.redirect(canonical.origin + pathname + search, { status: 301, headers: { "Cache-Control": "private, no-store" } });
}

export async function proxy(request: NextRequest) {
  const canonicalRedirect = canonicalHostRedirect(request);
  if (canonicalRedirect) return canonicalRedirect;
  const { pathname, search, searchParams } = request.nextUrl;
  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(pathname).toLowerCase();
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (decodedPath === LEGACY_TRAINING_KITS || decodedPath.startsWith(`${LEGACY_TRAINING_KITS}/`)) {
    return new NextResponse(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }
  if (process.env.NODE_ENV === "production" && !verifiedIngressClientIp(request.headers)) {
    return new NextResponse("Layanan sementara tidak tersedia.", {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const hasSessionCookie = /^[a-f0-9]{64}$/.test(request.cookies.get(SESSION_COOKIE_NAME)?.value ?? "");
  // The route still authenticates the session; this only decides which byte ceiling applies.
  const maxBytes = hasSessionCookie && UPLOAD_ROUTE.test(decodedPath) ? MAX_UPLOAD_BYTES
    : decodedPath === "/api/requests/trainer" ? MAX_TRAINER_FORM_BYTES : MAX_REQUEST_BYTES;
  if (Number(request.headers.get("content-length")) > maxBytes) {
    return NextResponse.json({ error: "Ukuran permintaan melebihi batas." }, {
      status: 413, headers: { "Cache-Control": "private, no-store" },
    });
  }

  const isAdmin = decodedPath === "/admin" || decodedPath.startsWith("/admin/");
  const isAdminApi = decodedPath === "/api/admin" || decodedPath.startsWith("/api/admin/");
  if (isAdminApi && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    try {
      requireSameOrigin(request);
    } catch (error) {
      const rejected = requestSecurityResponse(error);
      if (rejected) return rejected;
      throw error;
    }
  }

  const isPublicAdminAuth = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"].includes(decodedPath);
  if (isAdmin && !isPublicAdminAuth && !hasSessionCookie) {
    const loginUrl = new URL("/admin/login", getRequestSiteOrigin(request));
    loginUrl.searchParams.set("next", pathname + search);
    return NextResponse.redirect(loginUrl, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
  }

  if (pathname === "/api" || pathname.startsWith("/api/") || pathname.startsWith("/_next/") ||
      pathname.startsWith("/downloads/") || pathname.startsWith("/sitemaps/") ||
      ["/robots.txt", "/sitemap.xml", "/icon.png", "/manifest.webmanifest", "/llms.txt", "/index.md", "/.well-known/mcp/server-card.json"].includes(pathname) ||
      /\/(?:opengraph|twitter)-image(?:-[a-z0-9]+)?$/i.test(pathname)) {
    return NextResponse.next();
  }

  const nonce = randomBytes(16).toString("base64");
  const isDev = process.env.NODE_ENV === "development";
  const hasGa4 = /^G-[A-Z0-9]{6,16}$/.test(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "");
  const gaScriptSrc = hasGa4 ? " https://www.googletagmanager.com" : "";
  const gaConnectSrc = hasGa4 ? " https://www.google-analytics.com https://region1.google-analytics.com" : "";
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${gaScriptSrc}${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `${isDev ? "connect-src 'self' ws: wss:" : "connect-src 'self'"}${gaConnectSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
  const headers = new Headers(request.headers);
  if (isAdmin) headers.set("x-rti-admin-path", pathname + search);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "private, no-store");

  if (pathname === "/") {
    // Arahkan agen ke indeks situs dan versi Markdown (RFC 8288).
    response.headers.set("Link", '</llms.txt>; rel="describedby"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown"');
  }

  if (isAdmin || pathname.startsWith("/portal") || pathname.startsWith("/katalog/")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  if (request.method === "GET" && !isAdmin) {
    const utm = sanitizeAttribution((key) => searchParams.get(key));
    const consent = utm && await getActiveAnalyticsConsent(request.cookies.get(CONSENT_SESSION_COOKIE)?.value).catch(() => null);
    if (utm && consent) {
      response.cookies.set(ATTRIBUTION_COOKIE, JSON.stringify(utm), {
        httpOnly: true, sameSite: "lax", secure: isSecureRequest(request), path: "/",
        maxAge: Math.ceil((consent.expiresAt - Date.now()) / 1000),
      });
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/).*)"],
};
