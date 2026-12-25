import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatIDR(amount: number, opts?: { compact?: boolean }): string {
  if (!Number.isFinite(amount)) return "Berdasarkan proposal";
  if (opts?.compact) {
    if (amount >= 1_000_000) {
      const jt = amount / 1_000_000;
      const formatted = Number.isInteger(jt)
        ? jt.toString()
        : jt.toFixed(2).replace(/\.?0+$/, "").replace(".", ",");
      return `Rp ${formatted} jt`;
    }
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleaned = phoneDigits.replace(/\D/g, "");
  const normalized = cleaned.startsWith("0") ? `62${cleaned.slice(1)}` : cleaned;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

/** Nomor WhatsApp yang dibaca pengunjung, diturunkan dari nomor yang dipakai tautannya. */
export function formatWhatsAppNumber(phoneDigits: string): string {
  const digits = new URL(buildWhatsAppUrl(phoneDigits, "")).pathname.slice(1);
  const local = digits.startsWith("62") ? digits.slice(2) : digits;
  return `+62 ${local.match(/^(\d{3})(\d{4})(\d+)$/)?.slice(1).join(" ") ?? local}`;
}

/** Pesan WhatsApp kontekstual untuk program atau layanan yang sedang dilihat. */
export function buildInterestMessage(brandName: string, subject?: string | null): string {
  const topic = subject?.replace(/\s+/g, " ").trim().slice(0, 160);
  return topic
    ? `Halo ${brandName}, saya tertarik mendapatkan informasi lebih lanjut mengenai ${topic}. Mohon informasi silabus, jadwal dan penawaran pelatihannya.`
    : `Halo ${brandName}, saya ingin berkonsultasi mengenai kebutuhan pelatihan dan pengembangan kompetensi institusi kami.`;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length <= 4) return "****";
  return `${digits.slice(0, 4)}****${digits.slice(-3)}`;
}
