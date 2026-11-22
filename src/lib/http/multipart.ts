import { RequestSecurityError } from "@/lib/auth/request-security";

export async function readMultipartForm(request: Request, maxBytes: number) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data;")) {
    throw new RequestSecurityError(415, "Gunakan format unggah multipart/form-data.");
  }
  if (Number(request.headers.get("content-length")) > maxBytes) {
    void request.body?.cancel().catch(() => undefined);
    throw new RequestSecurityError(413, "Ukuran unggahan melebihi batas.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new RequestSecurityError(400, "Tidak ada data unggahan.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      size += next.value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => undefined);
        throw new RequestSecurityError(413, "Ukuran unggahan melebihi batas.");
      }
      chunks.push(next.value);
    }
    return await new Response(new Uint8Array(Buffer.concat(chunks, size)), {
      headers: { "Content-Type": contentType },
    }).formData();
  } catch (error) {
    if (error instanceof RequestSecurityError) throw error;
    throw new RequestSecurityError(400, "Format unggahan tidak valid.");
  } finally {
    reader.releaseLock();
  }
}
