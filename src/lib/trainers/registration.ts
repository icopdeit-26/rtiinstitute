import { z } from "zod";

/** Isian mengikuti Formulir B: profil trainer. Dipakai bersama oleh formulir publik, API, dan panel admin. */
export const MAX_CV_BYTES = 3 * 1024 * 1024;
export const MIN_EXPERIENCE = 2;
export const MAX_EXPERIENCE = 4;
export const MAX_CREDENTIALS = 8;

export const DELIVERY_MODES = {
  INHOUSE: "Tatap muka",
  ONLINE: "Online",
  HYBRID: "Hybrid",
} as const;

export const TRAINER_STATUS_LABELS = {
  SUBMITTED: "Menunggu seleksi",
  APPROVED: "Aktif",
  REJECTED: "Ditolak",
  INACTIVE: "Nonaktif",
  ERASED: "Data dihapus",
} as const;

const line = (label: string, min: number, max: number) =>
  z.string().trim().min(min, `${label} minimal ${min} karakter`).max(max, `${label} maksimal ${max} karakter`);

export const TrainerProfileSchema = z.object({
  name: line("Nama dan gelar", 3, 120),
  headline: line("Peran dan pengalaman", 10, 140),
  academyCodes: z.array(z.string().regex(/^[A-Z]{3}$/)).min(1, "Pilih minimal satu bidang academy").max(12),
  experience: z.array(line("Pengalaman", 10, 240))
    .min(MIN_EXPERIENCE, `Isi minimal ${MIN_EXPERIENCE} pengalaman yang relevan`).max(MAX_EXPERIENCE),
  credentials: z.array(line("Sertifikasi", 3, 160)).max(MAX_CREDENTIALS, `Sertifikasi maksimal ${MAX_CREDENTIALS} baris`),
  email: z.string().trim().toLowerCase().max(254).email("Format email tidak valid"),
  whatsapp: z.string().trim().regex(/^\+?[\d\s()-]{9,20}$/, "Nomor WhatsApp tidak valid"),
  city: line("Kota domisili", 2, 80),
  deliveryModes: z.array(z.enum(["INHOUSE", "ONLINE", "HYBRID"])).min(1, "Pilih minimal satu cara mengajar"),
  linkedinUrl: z.string().trim().max(200)
    .refine((value) => !value || /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/?#]+\/?$/i.test(value), "Gunakan alamat profil LinkedIn, misalnya https://www.linkedin.com/in/nama")
    .default(""),
});

export const TrainerRegistrationSchema = TrainerProfileSchema.extend({
  note: z.string().trim().max(1000).default(""),
  statementConsent: z.literal(true, { error: "Centang pernyataan kebenaran data" }),
  dataConsent: z.literal(true, { error: "Centang persetujuan pemrosesan data pribadi" }),
  publicationConsent: z.boolean().default(false),
});

export type TrainerProfile = z.infer<typeof TrainerProfileSchema>;

/** Memecah isian satu baris per butir, membuang baris kosong. */
export const splitLines = (text: string) => text.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
