/**
 * Peninjau artikel dan trainer yang boleh tampil di situs.
 * Isi hanya dengan orang yang sudah menandatangani persetujuan publikasi. Repositori ini publik:
 * jangan menulis nomor telepon, email, alamat, atau salinan surat di sini.
 */
export interface PublicationConsent {
  /** Tanggal persetujuan ditandatangani, YYYY-MM-DD. */
  signedOn: string;
  /** Nomor arsip surat persetujuan di penyimpanan internal RTI. */
  reference: string;
}

export interface Expert {
  slug: string;
  /** Nama beserta gelar, sama dengan yang tertulis di surat persetujuan. */
  name: string;
  /** Satu baris peran dan pengalaman, misalnya "Praktisi audit intern bank, 18 tahun". */
  headline: string;
  roles: Array<"REVIEWER" | "TRAINER">;
  /** Kode academy yang dikuasai. Peninjau hanya boleh meninjau artikel pada academy ini. */
  academyCodes: string[];
  /** Sertifikasi yang buktinya sudah diperiksa RTI. */
  credentials: string[];
  experience: string[];
  consent: PublicationConsent;
}

export const EXPERTS: Expert[] = [];

export const TRAINERS = EXPERTS.filter(({ roles }) => roles.includes("TRAINER"));

export function findReviewer(slug: string | undefined): Expert | undefined {
  return EXPERTS.find((expert) => expert.slug === slug && expert.roles.includes("REVIEWER"));
}
