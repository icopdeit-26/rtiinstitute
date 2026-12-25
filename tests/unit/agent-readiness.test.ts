import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/settings";

const mocks = vi.hoisted(() => ({
  queryPrograms: vi.fn(),
  getProgramDetailBySlugOrCode: vi.fn(),
  checkRateLimit: vi.fn(),
}));
vi.mock("@/lib/catalog/queries", () => ({
  queryPrograms: mocks.queryPrograms,
  getProgramDetailBySlugOrCode: mocks.getProgramDetailBySlugOrCode,
  getHomePageData: vi.fn(),
  getHomeDiscoveryData: vi.fn(),
}));
vi.mock("@/lib/auth/rate-limit", () => ({ checkRateLimit: mocks.checkRateLimit }));
vi.mock("@/lib/analytics/server-consent", () => ({ sanitizeAttribution: () => undefined }));
vi.mock("@/lib/cms/settings", async (load) => ({
  ...await load<typeof import("@/lib/cms/settings")>(),
  getSiteSettings: async () => DEFAULT_SITE_SETTINGS,
}));

import { POST } from "@/app/api/mcp/route";
import robots from "@/app/robots";
import { proxy } from "@/proxy";
import { prefersMarkdown } from "@/lib/seo/accept-markdown";
import { buildHomeMarkdown, buildLlmsTxt, type AgentContent } from "@/lib/seo/agent-content";

const origin = "https://rtiinstitute.id";
const card = {
  id: "internal-id", code: "GRC-01", slug: "grc-01-contoh", titleId: "Contoh Program", taglineId: "Ringkasan", level: "BASIC", days: 2,
  formats: ["INHOUSE"], academy: { nameId: "GRC Academy" }, regulations: [{ code: "POJK-17", title: "POJK 17" }],
  inhousePrice: 98_765_432, publicPrice: 1_234_567,
};

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
  vi.stubEnv("RTI_PUBLIC_INDEXING", "1");
  vi.stubEnv("RTI_INGRESS_MODE", "managed");
  mocks.queryPrograms.mockResolvedValue({ total: 1, page: 1, pageSize: 10, totalPages: 1, items: [card] });
  mocks.getProgramDetailBySlugOrCode.mockResolvedValue(null);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("crawler and Markdown discovery", () => {
  it("declares the approved Content-Signal terms next to the sitemap", async () => {
    const result = await robots();
    expect(result.rules).toMatchObject([{ allow: "/", other: { "Content-Signal": "search=yes, ai-input=yes, ai-train=no" } }]);
    expect(result.sitemap).toBe(`${origin}/sitemap.xml`);
  });

  it("serves Markdown only to clients that ask for it", async () => {
    expect(prefersMarkdown("text/markdown, text/plain;q=0.5")).toBe(true);
    expect(prefersMarkdown("text/html,application/xhtml+xml,*/*;q=0.8")).toBe(false);
    expect(prefersMarkdown("text/html, text/markdown;q=0.5")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=0")).toBe(false);
    expect(prefersMarkdown("*/*")).toBe(false);
    expect(prefersMarkdown(null)).toBe(false);

    const get = (path: string, accept: string) => proxy(new NextRequest(origin + path, { headers: { Accept: accept } }));
    expect((await get("/", "text/markdown")).headers.get("x-middleware-rewrite")).toBe(`${origin}/index.md`);
    expect((await get("/program", "text/markdown")).headers.get("x-middleware-rewrite")).toBeNull();
    const html = await get("/", "text/html");
    expect(html.headers.get("x-middleware-rewrite")).toBeNull();
    expect(html.headers.get("link")).toContain("</llms.txt>");
  });

  it("builds llms.txt and the Markdown homepage from published content", () => {
    const content: AgentContent = {
      siteUrl: origin, brand: DEFAULT_SITE_SETTINGS.brand, contact: DEFAULT_SITE_SETTINGS.contact,
      stats: { academies: 1, programs: 318, flagships: 0, pathways: 0 },
      academies: [{ name: "GRC: Tata [Kelola]", path: "/academy/grc", note: "Baris satu\nbaris dua" }],
      flagships: [], segments: [], topics: [], pathways: [],
    };
    const llms = buildLlmsTxt(content);
    expect(llms).toMatch(/^# RTI Institute\n\n> .*318 program/);
    expect(llms).toContain(`- [GRC: Tata \\[Kelola\\]](${origin}/academy/grc): Baris satu baris dua`);
    expect(llms).toContain("0878 8333 6017");
    expect(llms).not.toContain("## Program Flagship");
    expect(buildHomeMarkdown(content)).toContain("## Pertanyaan umum");
  });
});

describe("public MCP endpoint", () => {
  const meta = { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {} };
  const send = async (body: unknown, headers: Record<string, string> = {}) => {
    const response = await POST(new Request(`${origin}/api/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Real-IP": "192.0.2.1", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }));
    const text = await response.text();
    return { status: response.status, json: text ? JSON.parse(text) : null, text };
  };
  const modern = (method: string, params: object = {}, headers: Record<string, string> = {}) =>
    send({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: meta } }, {
      "MCP-Protocol-Version": "2026-07-28", "Mcp-Method": method, ...headers,
    });

  it("serves clients that open with initialize", async () => {
    const opened = await send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } });
    expect(opened.json.result).toMatchObject({ protocolVersion: "2025-06-18", capabilities: { tools: {} } });
    expect((await send({ jsonrpc: "2.0", method: "notifications/initialized" })).status).toBe(202);
    const tools = await send({ jsonrpc: "2.0", id: 2, method: "tools/list" }, { "MCP-Protocol-Version": "2025-06-18" });
    expect(tools.json.result.tools.map(({ name }: { name: string }) => name)).toEqual(["search_programs", "get_program"]);
  });

  it("serves and validates stateless 2026-07-28 requests", async () => {
    expect((await modern("server/discover")).json.result).toMatchObject({ resultType: "complete", cacheScope: "public" });
    const args = { name: "search_programs", arguments: { query: "risiko" } };
    expect((await modern("tools/call", args, { "Mcp-Name": "search_programs" })).json.result.structuredContent.total).toBe(1);
    expect(await modern("tools/call", args, { "Mcp-Name": "get_program" })).toMatchObject({ status: 400, json: { error: { code: -32020 } } });
    expect(await modern("prompts/list")).toMatchObject({ status: 404, json: { error: { code: -32601 } } });
    expect(await send({ jsonrpc: "2.0", id: 1, method: "tools/list" }, { "MCP-Protocol-Version": "1900-01-01" }))
      .toMatchObject({ status: 400, json: { error: { code: -32022 } } });
  });

  it("never returns prices or internal identifiers", async () => {
    const { text } = await send({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "search_programs", arguments: {} } });
    expect(text).toContain(`${origin}/program/grc-01-contoh`);
    expect(text).not.toMatch(/98765432|1234567|internal-id|price/i);
  });

  it("rejects foreign origins, malformed input, and unknown arguments", async () => {
    const list = { jsonrpc: "2.0", id: 1, method: "tools/list" };
    expect((await send(list, { Origin: "https://evil.example" })).status).toBe(403);
    expect((await send(list, { Origin: origin })).status).toBe(200);
    expect(await send("{")).toMatchObject({ status: 400, json: { error: { code: -32700 } } });
    expect(await send([list])).toMatchObject({ status: 400, json: { error: { code: -32600 } } });
    const invalid = await send({ ...list, method: "tools/call", params: { name: "search_programs", arguments: { priceMax: 1 } } });
    expect(invalid.json.result.isError).toBe(true);
    expect(mocks.queryPrograms).not.toHaveBeenCalled();
  });
});
