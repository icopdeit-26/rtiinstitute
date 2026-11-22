import { extname } from "node:path";

export const MAX_TRAINING_ASSET_BYTES = 25 * 1024 * 1024;

const formats = {
  ".pdf": ["application/pdf", "255044462d"],
  ".pptx": ["application/vnd.openxmlformats-officedocument.presentationml.presentation", "504b0304"],
  ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "504b0304"],
  ".xlsx": ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "504b0304"],
  ".ppt": ["application/vnd.ms-powerpoint", "d0cf11e0a1b11ae1"],
  ".doc": ["application/msword", "d0cf11e0a1b11ae1"],
  ".xls": ["application/vnd.ms-excel", "d0cf11e0a1b11ae1"],
  ".zip": ["application/zip", "504b0304"],
  ".png": ["image/png", "89504e470d0a1a0a"],
  ".jpg": ["image/jpeg", "ffd8ff"],
  ".jpeg": ["image/jpeg", "ffd8ff"],
  ".csv": ["text/csv", ""],
} as const;

export function inspectTrainingFile(name: string, bytes: Uint8Array): string | null {
  if (!bytes.length || bytes.length > MAX_TRAINING_ASSET_BYTES) return null;
  const ext = extname(name.replaceAll("\\", "/")).toLowerCase();
  if (!Object.hasOwn(formats, ext)) return null;
  const [type, magic] = formats[ext as keyof typeof formats];
  if (magic) {
    return Buffer.from(bytes.subarray(0, magic.length / 2)).toString("hex") === magic ? type : null;
  }
  if (bytes.includes(0)) return null;
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return type;
  } catch {
    return null;
  }
}

export function trainingDownloadUrl(assetId: string) {
  return `/api/training-kits/assets/${assetId}`;
}

export function trainingAttachment(content: Uint8Array, name: string) {
  const fallback = name.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 150) || "file";
  return new Response(new Uint8Array(content), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${fallback}"`,
      "Content-Length": String(content.byteLength),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function trainingExternalUrl(value: string) {
  const url = URL.parse(value);
  return url?.protocol === "https:" && !url.username && !url.password && value.length <= 2048
    ? url.toString()
    : null;
}
