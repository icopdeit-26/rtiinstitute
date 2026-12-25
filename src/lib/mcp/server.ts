import { z } from "zod";
import { MCP_TOOLS, callTool } from "./tools";

/**
 * Server MCP Streamable HTTP tanpa state. Melayani revisi 2026-07-28 (metadata per permintaan)
 * dan klien lama yang membuka koneksi dengan `initialize`.
 * https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
 */
export const MCP_MODERN_VERSION = "2026-07-28";
export const MCP_LEGACY_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];
export const MCP_SUPPORTED_VERSIONS = [MCP_MODERN_VERSION, ...MCP_LEGACY_VERSIONS];
export const MCP_SERVER_INFO = { name: "rti-institute-catalog", title: "Katalog Pelatihan RTI Institute", version: "1.0.0" };
export const MCP_CAPABILITIES = { tools: { listChanged: false } };

const INSTRUCTIONS =
  "Katalog pelatihan perbankan dan lembaga jasa keuangan RTI Institute (Indonesia). Gunakan search_programs untuk mencari, lalu get_program untuk detail. Harga dan penawaran resmi diajukan melalui halaman TNA/RFQ di situs.";
const CACHE = { ttlMs: 300_000, cacheScope: "public" };
const META = "io.modelcontextprotocol/";

const messageSchema = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.union([z.string(), z.number().int()]).optional(),
  method: z.string().max(200),
  params: z.record(z.string(), z.unknown()).optional(),
});
type RequestId = string | number;

export interface McpReply {
  status: number;
  body?: Record<string, unknown>;
}

export function mcpError(status: number, code: number, message: string, id?: RequestId, data?: unknown): McpReply {
  return {
    status,
    body: { jsonrpc: "2.0", ...(id === undefined ? {} : { id }), error: { code, message, ...(data === undefined ? {} : { data }) } },
  };
}

function decodeHeader(value: string | null): string | null {
  const encoded = value?.match(/^=\?base64\?(.*)\?=$/)?.[1];
  return encoded === undefined ? value : Buffer.from(encoded, "base64").toString("utf8");
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Memeriksa metadata wajib revisi 2026-07-28. Mengembalikan galat, atau null bila sah. */
function checkModernRequest(headers: Headers, id: RequestId, method: string, params: Record<string, unknown>): McpReply | null {
  const meta = isRecord(params._meta) ? params._meta : {};
  const version = meta[`${META}protocolVersion`];
  if (typeof version !== "string" || !isRecord(meta[`${META}clientCapabilities`])) {
    return mcpError(400, -32602, "Invalid params: required _meta fields are missing", id);
  }
  if (headers.get("mcp-protocol-version") !== version) {
    return mcpError(400, -32020, "Header mismatch: MCP-Protocol-Version does not match the request body", id);
  }
  if (version !== MCP_MODERN_VERSION) return unsupportedVersion(id, version);
  if (headers.get("mcp-method") !== method) {
    return mcpError(400, -32020, "Header mismatch: Mcp-Method does not match the request body", id);
  }
  if (method === "tools/call" && decodeHeader(headers.get("mcp-name")) !== params.name) {
    return mcpError(400, -32020, "Header mismatch: Mcp-Name does not match the request body", id);
  }
  return null;
}

const unsupportedVersion = (id: RequestId, requested: string) =>
  mcpError(400, -32022, "Unsupported protocol version", id, { supported: MCP_SUPPORTED_VERSIONS, requested });

export async function handleMcpMessage(input: unknown, headers: Headers, siteUrl: string): Promise<McpReply> {
  const parsed = messageSchema.safeParse(input);
  if (!parsed.success) return mcpError(400, -32600, "Invalid Request");
  const { id, method, params = {} } = parsed.data;
  if (id === undefined) return { status: 202 };

  const headerVersion = headers.get("mcp-protocol-version");
  const hasModernMeta = isRecord(params._meta) && `${META}protocolVersion` in params._meta;
  const modern = headerVersion === MCP_MODERN_VERSION || hasModernMeta;
  if (modern) {
    const rejected = checkModernRequest(headers, id, method, params);
    if (rejected) return rejected;
  } else if (method !== "initialize" && headerVersion !== null && !MCP_LEGACY_VERSIONS.includes(headerVersion)) {
    return unsupportedVersion(id, headerVersion);
  }

  const reply = (result: object): McpReply => ({
    status: 200,
    body: {
      jsonrpc: "2.0",
      id,
      result: modern ? { resultType: "complete", ...result, _meta: { [`${META}serverInfo`]: MCP_SERVER_INFO } } : result,
    },
  });

  if (method === "tools/list") return reply({ tools: MCP_TOOLS, ...(modern ? CACHE : {}) });
  if (method === "tools/call") {
    const result = typeof params.name === "string" ? await callTool(params.name, params.arguments, siteUrl) : null;
    return result ? reply(result) : mcpError(modern ? 400 : 200, -32602, "Unknown tool", id);
  }
  if (modern && method === "server/discover") {
    return reply({ supportedVersions: MCP_SUPPORTED_VERSIONS, capabilities: MCP_CAPABILITIES, instructions: INSTRUCTIONS, ...CACHE });
  }
  if (!modern && method === "initialize") {
    const requested = params.protocolVersion;
    return reply({
      protocolVersion: typeof requested === "string" && MCP_LEGACY_VERSIONS.includes(requested) ? requested : MCP_LEGACY_VERSIONS[0],
      capabilities: MCP_CAPABILITIES,
      serverInfo: MCP_SERVER_INFO,
      instructions: INSTRUCTIONS,
    });
  }
  if (!modern && method === "ping") return reply({});
  return mcpError(modern ? 404 : 200, -32601, "Method not found", id);
}
