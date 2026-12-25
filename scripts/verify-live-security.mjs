// Pemeriksaan GET-only atas permukaan publik produksi. Tidak mengirim kredensial maupun data formulir.
import { resolveTxt } from "node:dns/promises";
import { connect } from "node:tls";

const host = "rtiinstitute.id";
const origin = `https://${host}`;
const failures = [];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function check(label, run) {
  try {
    const detail = await run();
    console.log("PASS", label, detail ?? "");
  } catch (error) {
    failures.push(label);
    console.error("FAIL", label, error instanceof Error ? error.message : "UnknownError");
  }
}

async function get(path, base = origin) {
  const response = await fetch(base + path, {
    headers: { "User-Agent": "RTI-SecuritySmoke/1.0" },
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });
  const body = await response.text();
  return { status: response.status, headers: response.headers, body };
}

function handshake(options = {}) {
  return new Promise((resolve, reject) => {
    const socket = connect({ host, port: 443, servername: host, timeout: 10_000, ...options }, () => {
      const result = { protocol: socket.getProtocol(), expires: new Date(socket.getPeerCertificate().valid_to) };
      socket.destroy();
      resolve(result);
    });
    socket.once("timeout", () => socket.destroy(new Error("TLS timeout")));
    socket.once("error", reject);
  });
}

// Ingress dapat menambahkan header CSP kedua; fetch menggabungkannya dengan koma.
function directives(header) {
  const policy = header?.split(",").find((value) => /\bscript-src\s/.test(value));
  return Object.fromEntries((policy ?? "").split(";").map((part) => part.trim().split(/\s+/)).map(([name, ...values]) => [name, values]));
}

await check("HTML security headers", async () => {
  const { status, headers } = await get("/");
  assert(status === 200, `HTTP ${status}`);
  assert(headers.get("x-frame-options") === "DENY", "X-Frame-Options");
  assert(headers.get("x-content-type-options") === "nosniff", "X-Content-Type-Options");
  assert(headers.get("referrer-policy"), "Referrer-Policy");
  assert(headers.get("permissions-policy"), "Permissions-Policy");
  assert(Number(headers.get("strict-transport-security")?.match(/max-age=(\d+)/)?.[1]) >= 31_536_000, "HSTS");
  assert(!/next/i.test(headers.get("x-powered-by") ?? ""), "X-Powered-By names the framework");
  assert(!headers.get("access-control-allow-origin"), "Unexpected CORS header");
  assert(/no-store/.test(headers.get("cache-control") ?? ""), "Cache-Control");
});

await check("CSP uses a fresh nonce per response", async () => {
  const nonces = [];
  for (let index = 0; index < 2; index += 1) {
    const { headers, body } = await get("/");
    const policy = directives(headers.get("content-security-policy"));
    const nonce = policy["script-src"]?.find((value) => value.startsWith("'nonce-"))?.slice(7, -1);
    assert(nonce, "script-src nonce missing");
    assert(!policy["script-src"].some((value) => ["'unsafe-inline'", "'unsafe-eval'", "*"].includes(value)), "Permissive script-src");
    assert(policy["object-src"]?.[0] === "'none'" && policy["frame-ancestors"]?.[0] === "'none'", "object-src or frame-ancestors");
    assert(policy["form-action"]?.[0] === "'self'" && policy["base-uri"]?.[0] === "'self'", "form-action or base-uri");
    assert(body.includes(nonce), "Nonce not applied to markup");
    nonces.push(nonce);
  }
  assert(nonces[0] !== nonces[1], "Nonce reused");
});

await check("HTTP redirects to HTTPS", async () => {
  const { status, headers } = await get("/", `http://${host}`);
  assert([301, 302, 307, 308].includes(status) && headers.get("location")?.startsWith("https://"), `HTTP ${status}`);
});

await check("TLS negotiates a modern protocol", async () => {
  const { protocol, expires } = await handshake();
  assert(["TLSv1.2", "TLSv1.3"].includes(protocol), protocol);
  const days = Math.floor((expires - Date.now()) / 86_400_000);
  assert(days > 14, `Certificate expires in ${days} days`);
  return `${protocol}, certificate valid ${days} days`;
});

await check("TLS 1.0 and 1.1 are refused", async () => {
  for (const version of ["TLSv1", "TLSv1.1"]) {
    const result = await handshake({ minVersion: version, maxVersion: version, ciphers: "DEFAULT@SECLEVEL=0" }).catch(() => null);
    assert(!result, `${version} accepted`);
  }
});

await check("Admin pages and APIs reject anonymous access", async () => {
  const page = await get("/admin/prospek");
  assert(page.status >= 300 && page.status < 400 && new URL(page.headers.get("location"), origin).pathname === "/admin/login", `Page HTTP ${page.status}`);
  for (const path of ["/api/admin/programs", "/api/admin/settings", "/api/admin/pricing"]) {
    const { status } = await get(path);
    assert([401, 403, 405].includes(status), `${path} HTTP ${status}`);
  }
});

await check("Gated documents reject anonymous access", async () => {
  const { status } = await get("/downloads/07_Investment_Pricing_Matrix_2027.pdf");
  assert(status === 403, `HTTP ${status}`);
});

await check("Build and configuration files are not served", async () => {
  for (const path of ["/.env", "/.git/config", "/package.json", "/.next/BUILD_ID", "/prisma/schema.prisma", "/storage/catalog-price-documents/07_Investment_Pricing_Matrix_2027.pdf"]) {
    const { status } = await get(path);
    assert(status >= 400, `${path} HTTP ${status}`);
  }
});

await check("JavaScript source maps are not published", async () => {
  const { body } = await get("/");
  const script = body.match(/\/_next\/static\/chunks\/[^"'\s?]+\.js/)?.[0];
  assert(script, "No script found");
  const { status } = await get(`${script}.map`);
  assert(status >= 400, `HTTP ${status}`);
});

await check("Email authentication records", async () => {
  const flatten = async (name) => (await resolveTxt(name)).map((parts) => parts.join(""));
  assert((await flatten(host)).some((record) => /^v=spf1 .*[~-]all$/.test(record)), "SPF");
  const dmarc = (await flatten(`_dmarc.${host}`)).find((record) => record.startsWith("v=DMARC1"));
  assert(dmarc, "DMARC");
  return dmarc;
});

if (failures.length) {
  console.error(`${failures.length} production security checks failed.`);
  process.exitCode = 1;
}
