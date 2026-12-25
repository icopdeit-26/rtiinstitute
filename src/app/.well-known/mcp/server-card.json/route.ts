import { getSiteSettings } from "@/lib/cms/settings";
import { MCP_CAPABILITIES, MCP_SERVER_INFO, MCP_SUPPORTED_VERSIONS } from "@/lib/mcp/server";
import { resolveSiteUrl } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

/** Kartu server MCP (SEP-1649/SEP-2127) agar agen menemukan endpoint tanpa konfigurasi manual. */
export async function GET() {
  const siteUrl = resolveSiteUrl(await getSiteSettings());
  return Response.json({
    name: "id.rtiinstitute/catalog",
    title: MCP_SERVER_INFO.title,
    version: MCP_SERVER_INFO.version,
    description: "Pencarian dan detail program pelatihan perbankan RTI Institute, hanya baca.",
    websiteUrl: siteUrl,
    remotes: [{ type: "streamable-http", url: `${siteUrl}/api/mcp`, supportedProtocolVersions: MCP_SUPPORTED_VERSIONS }],
    capabilities: MCP_CAPABILITIES,
  }, {
    headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" },
  });
}
