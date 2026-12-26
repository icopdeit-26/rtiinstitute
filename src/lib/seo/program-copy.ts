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
  return `${items.slice(0, -1).join(", ")}, ${conjunction} ${items.at(-1)}`;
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
