import { agentTextResponse, buildLlmsTxt, getAgentContent } from "@/lib/seo/agent-content";

export const dynamic = "force-dynamic";

export async function GET() {
  const { content, indexable } = await getAgentContent();
  return agentTextResponse(buildLlmsTxt(content), "text/plain; charset=utf-8", indexable, {
    "Cache-Control": "public, max-age=300",
  });
}
