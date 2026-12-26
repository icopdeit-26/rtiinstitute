import type { PublicLeadKind } from "@prisma/client";
import { assertSmtpConfigured, createSmtpTransport } from "@/lib/auth/password-reset-email";
import { getPublicSiteOrigin } from "@/lib/seo/publication";
import type { DeliveryResult } from "./whatsapp";

/** Formulir yang diberitahukan lewat email selama WhatsApp belum aktif atau gagal permanen. */
export const EMAIL_LEAD_KINDS = ["TNA", "RFQ", "TOPIC"] as const satisfies readonly PublicLeadKind[];

const LABELS: Partial<Record<PublicLeadKind, string>> = {
  TNA: "Analisis kebutuhan (TNA)",
  RFQ: "Permintaan penawaran (RFQ)",
  TOPIC: "Konsultasi atau tema khusus",
};

export function isSmtpReady(): boolean {
  try {
    assertSmtpConfigured();
    return true;
  } catch {
    return false;
  }
}

/** Isi email dibatasi pada jenis formulir, nomor referensi, dan tautan panel. Data pemohon tetap di panel admin. */
export async function sendLeadEmail(
  to: string,
  message: { leadId: string; kind: PublicLeadKind; referenceCode: string },
): Promise<DeliveryResult> {
  const { transporter, from } = createSmtpTransport();
  const label = LABELS[message.kind] ?? message.kind;
  const link = new URL(`/admin/prospek/${message.leadId}`, getPublicSiteOrigin() ?? "https://rtiinstitute.id").href;
  try {
    await transporter.sendMail({
      from: { name: "RTI Institute", address: from },
      to: { name: "", address: to },
      envelope: { from, to: [to] },
      subject: `Prospek baru: ${label} ${message.referenceCode}`,
      text: [
        `${label} baru masuk di situs RTI Institute.`,
        "",
        `Nomor referensi: ${message.referenceCode}`,
        `Buka detail: ${link}`,
        "",
        "Janji layanan di situs: respons awal maksimal 1 hari kerja, penawaran 3 hari kerja.",
      ].join("\n"),
    });
    return { failure: null, retryable: false };
  } catch {
    return { failure: "email_unavailable", retryable: true };
  } finally {
    transporter.close();
  }
}
