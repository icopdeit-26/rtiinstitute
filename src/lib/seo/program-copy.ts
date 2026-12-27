import { pickTitle } from "@/lib/seo/metadata";

const LEVELS: Record<string, string> = { BASIC: "dasar", INTERMEDIATE: "menengah", ADVANCED: "lanjutan", EXECUTIVE: "eksekutif" };
const FORMATS: Record<string, string> = { INHOUSE: "in-house", ONLINE: "online", HYBRID: "hybrid", PUBLIC: "kelas publik" };

export const sentence = (text: string) => {
  const clean = text.replace(/\s+/g, " ").trim();
  return !clean || /[.!?…]$/.test(clean) ? clean : `${clean}.`;
};

export function joinId(items: string[], conjunction = "dan"): string {
  if (items.length < 2) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;
  // Butir yang sudah memuat koma dipisahkan titik koma agar batasnya tetap jelas.
  const separator = items.some((item) => item.includes(",")) ? "; " : ", ";
  return `${items.slice(0, -1).join(separator)}${separator}${conjunction} ${items.at(-1)}`;
}

export function durationText(days: number): string {
  return days < 1 ? `${Math.max(1, Math.round(days * 8))} jam` : `${days.toLocaleString("id-ID")} hari`;
}

export const formatNames = (formats: string[]) => formats.flatMap((format) => FORMATS[format] ?? []);

/** Kode program dipertahankan selama muat karena menjadi pembeda bila dua program berjudul sama. */
export function programSeoTitle(titleId: string, code: string): string {
  return pickTitle([`Pelatihan ${titleId} (${code})`, `${titleId} (${code})`, `Pelatihan ${titleId}`, titleId]);
}

/** Deskripsi disusun dari isi katalog program itu sendiri agar tidak berulang antarhalaman. */
export function programSeoDescription(program: {
  titleId: string; taglineId: string; level: string; days: number; topics: string[]; formats: string[];
}): string {
  const topics = program.topics.slice(0, 3).join(", ");
  const formats = joinId(formatNames(program.formats), "atau");
  return [
    sentence(program.taglineId),
    `Pelatihan tingkat ${LEVELS[program.level] ?? program.level.toLowerCase()} ${durationText(program.days)}${topics ? `: ${topics}` : ""}.`,
    formats ? `Tersedia ${formats}.` : "",
  ].filter(Boolean).join(" ");
}

/** Pertanyaan umum disusun dari isi program sehingga jawabannya berbeda di setiap halaman. */
export function programFaqs(program: {
  titleId: string; days: number; target: string; prerequisite: string; topics: string[]; caseStudy: string;
  deliverables: string[]; evaluation: string; regulatoryRelevance: string; formats: string[];
  nextProgram?: { code: string; titleId: string } | null;
}): Array<{ question: string; answer: string }> {
  const { titleId: title } = program;
  const deliverables = joinId(program.deliverables.slice(0, 4));
  return [
    {
      question: `Untuk siapa pelatihan ${title} ini?`,
      answer: [`Peserta yang dituju: ${sentence(program.target)}`, sentence(program.prerequisite)].filter(Boolean).join(" "),
    },
    {
      question: `Apa saja yang dibahas dalam pelatihan ${title}?`,
      answer: `Selama ${durationText(program.days)}, peserta membahas ${joinId(program.topics.map(lowerFirst))}.${program.caseStudy ? ` Studi kasusnya: ${sentence(lowerFirst(program.caseStudy))}` : ""}`,
    },
    ...(deliverables ? [{
      question: `Apa hasil belajar dari pelatihan ${title}?`,
      answer: [`Peserta menyusun ${deliverables}.`, program.evaluation.trim() ? `Cara penilaian: ${sentence(program.evaluation)}` : ""].filter(Boolean).join(" "),
    }] : []),
    ...(program.regulatoryRelevance.trim() ? [{
      question: `Regulasi atau standar apa yang menjadi acuan ${title}?`,
      answer: `Acuan program ini adalah ${sentence(program.regulatoryRelevance)} Materi mengacu pada ketentuan yang berlaku saat kelas berlangsung. Gunakan naskah resmi sebagai rujukan utama.`,
    }] : []),
    ...(program.nextProgram ? [{
      question: `Apa program lanjutan setelah ${title}?`,
      answer: `${program.nextProgram.titleId} (${program.nextProgram.code}). Urutannya dapat disesuaikan dengan jabatan dan pengalaman peserta.`,
    }] : []),
  ];
}

const PROPER_NOUN = /^(Basel|Excel|Permendagri|Perpres|Power|Python|Tableau)\b/;

/** Huruf awal dikecilkan di tengah kalimat, kecuali singkatan, nama produk, dan istilah seperti "Business Impact Analysis". */
export function lowerFirst(text: string): string {
  const clean = text.trim();
  const [first = "", second = ""] = clean.split(/\s+/);
  const keep = /^.[^a-z]/.test(first) || /[A-Z]/.test(first.slice(1)) || /^[A-Z][a-z]/.test(second) || PROPER_NOUN.test(clean);
  return keep ? clean : clean.charAt(0).toLowerCase() + clean.slice(1);
}
