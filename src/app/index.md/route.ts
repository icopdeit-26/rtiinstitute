import { agentTextResponse, buildHomeMarkdown, getAgentContent } from "@/lib/seo/agent-content";

export const dynamic = "force-dynamic";

/** Beranda dalam Markdown. Proxy mengarahkan `GET /` ke sini bila klien meminta text/markdown. */
export async function GET() {
  const { content, indexable } = await getAgentContent();
  return agentTextResponse(buildHomeMarkdown(content), "text/markdown; charset=utf-8", indexable, {
    // Tidak disimpan di cache bersama: URL "/" yang sama juga menyajikan HTML.
    "Cache-Control": "private, no-store",
    Vary: "Accept",
    Link: `<${content.siteUrl}/>; rel="canonical", </llms.txt>; rel="describedby"; type="text/plain"`,
  });
}
