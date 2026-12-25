import type { PublicLeadKind } from "@prisma/client";

/** Formulir yang memicu pesan WhatsApp ke tim RTI. */
export const WHATSAPP_LEAD_KINDS = ["TNA", "RFQ"] as const satisfies readonly PublicLeadKind[];

export interface WhatsAppConfig {
  endpoint: string;
  token: string;
  template: string;
  language: string;
}

export interface DeliveryResult {
  failure: string | null;
  retryable: boolean;
}

// Kode Meta untuk pembatasan laju dan gangguan sementara; dapat dikirim ulang dengan aman.
const RETRYABLE_CODES = new Set([1, 2, 4, 80007, 130429, 131000, 131016, 131056]);

/** Null selama kredensial belum lengkap, sehingga pengajuan tetap tersimpan dan menunggu di antrean. */
export function getWhatsAppConfig(environment: Record<string, string | undefined> = process.env): WhatsAppConfig | null {
  const token = environment.RTI_WHATSAPP_ACCESS_TOKEN?.trim() ?? "";
  const phoneNumberId = environment.RTI_WHATSAPP_PHONE_NUMBER_ID?.trim() ?? "";
  const template = environment.RTI_WHATSAPP_TEMPLATE?.trim() || "rti_formulir_baru";
  const language = environment.RTI_WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "id";
  if (token.length < 32 || /\s/.test(token) || !/^\d{5,25}$/.test(phoneNumberId) ||
      !/^[a-z0-9_]{1,512}$/.test(template) || !/^[a-z]{2}(_[A-Z]{2})?$/.test(language)) return null;
  return { endpoint: `https://graph.facebook.com/v26.0/${phoneNumberId}/messages`, token, template, language };
}

/**
 * Hanya jenis formulir dan nomor referensi yang dikirim. Data pemohon tetap berada di panel admin,
 * sesuai kebijakan privasi yang ditampilkan kepada pengunjung.
 */
export async function sendLeadWhatsApp(
  config: WhatsAppConfig,
  message: { to: string; kind: PublicLeadKind; referenceCode: string },
): Promise<DeliveryResult> {
  try {
    const response = await fetch(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.token}` },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: message.to,
        type: "template",
        template: {
          name: config.template,
          language: { code: config.language },
          components: [{
            type: "body",
            parameters: [message.kind, message.referenceCode].map((text) => ({ type: "text", text })),
          }],
        },
      }),
      redirect: "error",
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (response.ok) {
      await response.body?.cancel().catch(() => {});
      return { failure: null, retryable: false };
    }
    const code = Number(((await response.json().catch(() => null)) as { error?: { code?: unknown } } | null)?.error?.code);
    return {
      failure: `whatsapp_http_${response.status}${Number.isInteger(code) ? `_${code}` : ""}`,
      retryable: response.status === 408 || response.status === 429 || response.status >= 500 || RETRYABLE_CODES.has(code),
    };
  } catch {
    return { failure: "whatsapp_unavailable", retryable: true };
  }
}
