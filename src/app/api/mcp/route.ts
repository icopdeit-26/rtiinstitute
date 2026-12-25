import { checkRateLimit } from "@/lib/auth/rate-limit";
import { RequestSecurityError, getRateLimitClient, getRequestSiteOrigin, readJsonBody } from "@/lib/auth/request-security";
import { handleMcpMessage, mcpError, type McpReply } from "@/lib/mcp/server";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;

function respond({ status, body }: McpReply, headers?: HeadersInit): Response {
  return body ? Response.json(body, { status, headers }) : new Response(null, { status, headers });
}

/** Endpoint MCP publik hanya baca. Permintaan browser dari situs lain ditolak lewat pemeriksaan Origin. */
export async function POST(request: Request) {
  try {
    const siteOrigin = getRequestSiteOrigin(request);
    const origin = request.headers.get("origin");
    if (origin !== null && origin !== siteOrigin) return respond(mcpError(403, -32600, "Origin not allowed"));
    await checkRateLimit("mcp", [getRateLimitClient(request)], { limit: 300, windowSeconds: 600 });
    return respond(await handleMcpMessage(await readJsonBody(request, MAX_BODY_BYTES), request.headers, siteOrigin));
  } catch (error) {
    if (error instanceof RequestSecurityError) {
      return respond(
        mcpError(error.status, error.status === 400 ? -32700 : -32600, error.message),
        error.retryAfter === undefined ? undefined : { "Retry-After": String(error.retryAfter) },
      );
    }
    console.error("[API mcp]", error instanceof Error ? error.name : "Unknown");
    return respond(mcpError(500, -32603, "Internal error"));
  }
}
