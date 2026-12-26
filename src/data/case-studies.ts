import type { PublicationConsent } from "@/data/experts";

/**
 * Studi kasus klien yang boleh tampil. Setiap angka hasil harus berasal dari dokumen yang disetujui klien.
 * Contoh rekaan untuk latihan kelas tidak ditulis di sini.
 */
export interface CaseStudy {
  slug: string;
  title: string;
  /** Nama klien bila diizinkan, atau gambaran umum seperti "BPD di Pulau Jawa" bila anonim. */
  client: string;
  anonymous: boolean;
  period: string;
  situation: string;
  work: string;
  results: string[];
  programCodes: string[];
  consent: PublicationConsent;
}

export const CASE_STUDIES: CaseStudy[] = [];

export function caseStudiesForProgram(code: string): CaseStudy[] {
  return CASE_STUDIES.filter(({ programCodes }) => programCodes.includes(code));
}
