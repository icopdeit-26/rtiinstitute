/** Jenis kebutuhan pada formulir konsultasi singkat. Dipakai formulir, API, dan panel prospek. */
export const INQUIRY_NEEDS = {
  INHOUSE: { id: "In-house training", en: "In-house training" },
  PUBLIC: { id: "Kelas publik", en: "Public training" },
  CONSULTING: { id: "Consulting & advisory", en: "Consulting & advisory" },
  REGULATORY: { id: "Pendampingan regulasi", en: "Regulatory assistance" },
  PARTNERSHIP: { id: "Annual Learning Partnership", en: "Annual Learning Partnership" },
  OTHER: { id: "Kebutuhan lainnya", en: "Other needs" },
} as const;

export type InquiryNeed = keyof typeof INQUIRY_NEEDS;
export const INQUIRY_NEED_KEYS = Object.keys(INQUIRY_NEEDS) as [InquiryNeed, ...InquiryNeed[]];

export type InquiryContact = { email: string; whatsapp: string };

/** Satu kolom untuk email atau nomor WhatsApp. Mengembalikan null bila bukan keduanya. */
export function parseInquiryContact(value: string): InquiryContact | null {
  const text = value.trim();
  if (text.length > 254) return null;
  if (text.includes("@")) {
    return /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z0-9-]{2,}$/i.test(text) ? { email: text.toLowerCase(), whatsapp: "" } : null;
  }
  if (!/^\+?[\d\s().-]+$/.test(text)) return null;
  let digits = text.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8") && !text.startsWith("+")) digits = `62${digits}`;
  return digits.length >= 10 && digits.length <= 15 ? { email: "", whatsapp: `+${digits}` } : null;
}
