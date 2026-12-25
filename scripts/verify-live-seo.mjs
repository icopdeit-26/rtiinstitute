// Read-only checks of the actual production deployment. User-agent strings
// simulate crawler requests, but do not prove access from verified crawler IPs.
const origin = "https://rtiinstitute.id";
const agents = ["RTI-SEOSmoke/1.0", "Googlebot", "bingbot", "OAI-SearchBot"];
const failures = [];
async function check(label, fn) {
  try { await fn(); console.log("PASS", label); }
  catch (error) { failures.push(label); console.error("FAIL", label, error.message); }
}
function requireCondition(value, message) {
  if (!value) throw new Error(message);
}
async function get(path, agent) {
  const response = await fetch(origin + path, {
    headers: { "User-Agent": agent },
    redirect: "follow", signal: AbortSignal.timeout(20000),
  });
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
for (const agent of agents) {
  await check(agent + " /robots.txt", async () => {
    const { body } = await get("/robots.txt", agent);
    requireCondition(!/^disallow:\s*\/\s*$/im.test(body), "Entire site disallowed");
    requireCondition(body.includes(origin + "/sitemap.xml"), "Canonical sitemap missing");
  });
  await check(agent + " /sitemap.xml", async () => {
    const { body } = await get("/sitemap.xml", agent);
    requireCondition(/<urlset\b/i.test(body), "Not a sitemap URL set");
    requireCondition(body.includes("<loc>" + origin + "/program</loc>"), "Catalogue missing");
    requireCondition(!/<loc>https?:\/\/(?!rtiinstitute\.id(?:\/|<))/i.test(body), "Noncanonical sitemap URL");
  });
  for (const path of ["/", "/program", "/tentang", "/kontak"]) {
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
await check("Content-Signal in robots.txt", async () => {
  const { body } = await get("/robots.txt", agents[0]);
  requireCondition(/^content-signal:.*\bai-train=no\b/im.test(body), "Content-Signal missing");
});
await check("/llms.txt", async () => {
  const { body } = await get("/llms.txt", agents[0]);
  requireCondition(body.startsWith("# ") && body.includes("](" + origin + "/"), "llms.txt is empty or has no absolute links");
});
await check("Markdown homepage", async () => {
  const response = await fetch(origin + "/", { headers: { Accept: "text/markdown" }, signal: AbortSignal.timeout(20000) });
  requireCondition((response.headers.get("content-type") ?? "").startsWith("text/markdown"), "Homepage did not return Markdown");
  const html = await fetch(origin + "/", { headers: { Accept: "text/html" }, signal: AbortSignal.timeout(20000) });
  requireCondition((html.headers.get("content-type") ?? "").startsWith("text/html"), "Browsers no longer receive HTML");
});
await check("MCP server card and endpoint", async () => {
  const { body } = await get("/.well-known/mcp/server-card.json", agents[0]);
  const response = await fetch(JSON.parse(body).remotes[0].url, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }), signal: AbortSignal.timeout(20000),
  });
  requireCondition((await response.json()).result?.tools?.length > 0, "MCP endpoint returned no tools");
});
if (failures.length) {
  console.error(failures.length + " production SEO checks failed.");
  process.exitCode = 1;
}
