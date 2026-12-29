// Read-only checks of the actual production deployment. User-agent strings
// simulate crawler requests, but do not prove access from verified crawler IPs.
const origin = "https://rtiinstitute.id";
const agents = ["RTI-SEOSmoke/1.0", "Googlebot", "bingbot", "OAI-SearchBot"];
const failures = [];
async function check(label, fn) {
  try { await fn(); console.log("PASS", label); }
  catch (error) {
    failures.push(label);
    console.error("FAIL", label, error.message, error.cause?.code ?? error.cause?.message ?? "");
  }
}
// Gangguan koneksi sesaat dari runner bukan masalah SEO; status HTTP yang salah tetap langsung gagal.
async function request(url, options = {}) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fetch(url, { ...options, signal: AbortSignal.timeout(20000) });
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
    }
  }
}
function requireCondition(value, message) {
  if (!value) throw new Error(message);
}
async function get(path, agent) {
  const response = await request(origin + path, { headers: { "User-Agent": agent }, redirect: "follow" });
  requireCondition(response.status === 200, "HTTP " + response.status);
  requireCondition(new URL(response.url).origin === origin, "Unexpected final origin");
  return { response, body: await response.text() };
}
function checkIndexable(response, html) {
  requireCondition(!/\b(noindex|none)\b/i.test(response.headers.get("x-robots-tag") ?? ""), "X-Robots-Tag blocks indexing");
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    if (/name\s*=\s*["'](?:robots|googlebot|bingbot)["']/i.test(tag)) {
      requireCondition(!/\b(noindex|none)\b/i.test(tag), "Meta robots blocks indexing");
    }
  }
}
// CDN menolak permintaan yang mengaku Googlebot tetapi tidak berasal dari alamat Google. Itu perlindungan yang
// benar dan bukan bukti bahwa Googlebot asli terblokir; pastikan lewat Live Test di Search Console.
async function rejectsImpostor(agent) {
  if (agent !== "Googlebot") return false;
  const response = await request(origin + "/robots.txt", { headers: { "User-Agent": agent } }).catch(() => null);
  await response?.body?.cancel();
  return response?.status === 403;
}
for (const agent of agents) {
  if (await rejectsImpostor(agent)) {
    console.log("SKIP", agent, "CDN menolak identitas tiruan (HTTP 403)");
    continue;
  }
  await check(agent + " /robots.txt", async () => {
    const { body } = await get("/robots.txt", agent);
    requireCondition(!/^disallow:\s*\/\s*$/im.test(body), "Entire site disallowed");
    requireCondition(body.includes(origin + "/sitemap.xml"), "Canonical sitemap missing");
  });
  await check(agent + " sitemaps", async () => {
    const { body } = await get("/sitemap.xml", agent);
    const children = [...body.matchAll(/<sitemap><loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]));
    requireCondition(/<sitemapindex\b/i.test(body) && children.length > 0, "Not a sitemap index");
    const urls = [];
    for (const child of children) {
      requireCondition(child.origin === origin, "Noncanonical child sitemap");
      const { body: section } = await get(child.pathname, agent);
      const locations = [...section.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
      requireCondition(locations.length > 0, child.pathname + " is empty");
      urls.push(...locations);
    }
    requireCondition(urls.includes(origin + "/program"), "Catalogue missing");
    for (const path of ["/training-perbankan", "/training-lembaga-jasa-keuangan", "/in-house-training-perbankan"]) {
      requireCondition(urls.includes(origin + path), path + " missing from sitemap");
    }
    requireCondition(urls.every((url) => new URL(url).origin === origin), "Noncanonical sitemap URL");
    requireCondition(new Set(urls).size === urls.length, "Duplicate sitemap URL");
  });
  for (const path of ["/", "/program", "/tentang", "/kontak", "/training-perbankan", "/training-lembaga-jasa-keuangan", "/in-house-training-perbankan"]) {
    await check(agent + " " + path, async () => {
      const { response, body } = await get(path, agent);
      checkIndexable(response, body);
      const canonical = (body.match(/<link\b[^>]*>/gi) ?? []).find(tag => /rel\s*=\s*["']canonical["']/i.test(tag));
      const href = canonical?.match(/href\s*=\s*["']([^"']+)["']/i)?.[1];
      requireCondition(href && new URL(href).origin === origin && new URL(href).pathname === path, "Missing or incorrect canonical");
      requireCondition(/RTI Institute/i.test(body), "Brand missing in public HTML");
    });
  }
}
await check("www redirects to the canonical origin", async () => {
  const response = await request("https://www.rtiinstitute.id/program?utm_source=smoke", { redirect: "manual" });
  await response.body?.cancel();
  requireCondition([301, 308].includes(response.status), "HTTP " + response.status);
  requireCondition(response.headers.get("location") === origin + "/program?utm_source=smoke", "Unexpected target " + response.headers.get("location"));
});
await check("Content-Signal in robots.txt", async () => {
  const { body } = await get("/robots.txt", agents[0]);
  requireCondition(/^content-signal:.*\bai-train=no\b/im.test(body), "Content-Signal missing");
});
await check("/llms.txt", async () => {
  const { body } = await get("/llms.txt", agents[0]);
  requireCondition(body.startsWith("# ") && body.includes("](" + origin + "/"), "llms.txt is empty or has no absolute links");
  requireCondition(body.includes(origin + "/training-lembaga-jasa-keuangan"), "LJK landing page missing from llms.txt");
});
await check("Markdown homepage", async () => {
  const response = await request(origin + "/", { headers: { Accept: "text/markdown" } });
  requireCondition((response.headers.get("content-type") ?? "").startsWith("text/markdown"), "Homepage did not return Markdown");
  const html = await request(origin + "/", { headers: { Accept: "text/html" } });
  requireCondition((html.headers.get("content-type") ?? "").startsWith("text/html"), "Browsers no longer receive HTML");
});
await check("MCP server card and endpoint", async () => {
  const { body } = await get("/.well-known/mcp/server-card.json", agents[0]);
  const response = await request(JSON.parse(body).remotes[0].url, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  requireCondition((await response.json()).result?.tools?.length > 0, "MCP endpoint returned no tools");
});
if (failures.length) {
  console.error(failures.length + " production SEO checks failed.");
  process.exitCode = 1;
}
