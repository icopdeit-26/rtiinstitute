/** Turns the stored public-form JSON into labelled sections for the admin lead page. */

export const LEAD_STAGE_LABELS = {
  NEW: "Baru",
  CONTACTED: "Dihubungi",
  QUALIFIED: "Memenuhi kriteria",
  QUOTE_SENT: "Penawaran dikirim",
  NEGOTIATION: "Negosiasi",
  WON: "Disepakati",
  LOST: "Ditutup",
  DELIVERED: "Selesai",
  RENEWAL_UPSELL: "Perpanjangan",
} as const;

export const LEAD_KIND_LABELS: Record<string, string> = {
  TNA: "Analisis kebutuhan (TNA)",
  RFQ: "Permintaan penawaran (RFQ)",
  TOPIC: "Permintaan tema",
  PRICE_UNLOCK: "Akses harga",
};

export type Field = { label: string; value: string };
export type FieldGroup = { title: string; fields: Field[] };
export type ProgramItem = { title: string; code: string; facts: Field[] };
export type GapItem = { competency: string; facts: Field[] };

export type LeadFormView = {
  highlights: Field[];
  deadline: string;
  programs: ProgramItem[];
  gaps: GapItem[];
  groups: FieldGroup[];
  emptyLabels: string[];
};

type Json = Record<string, unknown>;

const asObject = (value: unknown): Json =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? (value as Json) : {};

const asObjects = (value: unknown): Json[] => (Array.isArray(value) ? value.map(asObject) : []);

function asText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join(", ");
  return Object.keys(value).length ? JSON.stringify(value) : "";
}

const PRIORITY: Record<string, string> = { T: "Tinggi", S: "Sedang", R: "Rendah" };

// [path inside gapsJson, label]
const GROUPS: [string, [string, string][]][] = [
  ["Kebutuhan pelatihan", [
    ["adultConfirmed", "Pernyataan usia 18+"], ["participantProfile", "Profil peserta"], ["city", "Domisili"], ["topicTitle", "Topik"], ["needType", "Jenis kebutuhan"], ["message", "Pesan"], ["support.customizationNeeds", "Penyesuaian materi"], ["newRegulations", "Regulasi baru"],
    ["auditFindings", "Temuan audit"], ["plannedChanges", "Rencana perubahan"], ["support.evaluationNeeds", "Evaluasi"],
    ["support.certificationNeeds", "Sertifikasi"], ["support.postClassSupport", "Pendampingan setelah kelas"],
  ]],
  ["Pelaksanaan", [
    ["duration", "Durasi"], ["targetTimeline", "Target waktu"], ["support.scheduleConstraints", "Kendala jadwal"],
    ["logistics.facilitiesByBank", "Fasilitas dari institusi"], ["logistics.trainerTravelNeed", "Perjalanan / catatan tambahan"],
    ["trainerPreference", "Preferensi trainer"],
  ]],
  ["Komersial & administrasi", [
    ["commercialSchemes", "Skema pembayaran"], ["support.indicativeBudget", "Perkiraan anggaran"],
    ["referenceNumber", "Nomor referensi pemohon"],
    ["support.attachmentsChecklist", "Lampiran"], ["institutionType", "Jenis institusi"], ["branchCount", "Jumlah cabang"],
    ["unitHeadcount", "Jumlah pegawai unit"], ["participants", "Jumlah peserta"], ["level", "Level"],
    ["academyCode", "Kode academy"], ["segment", "Segmen"], ["formSource", "Halaman asal formulir"],
  ]],
];

// Shown elsewhere on the page, so they are not repeated under "Informasi lain".
const HANDLED = new Set([
  // shown in the header or summary tiles
  "logistics.location", "location", "logistics.formatPreference", "format", "expectedDeadline",
  "docCode", "requestCode", "requestType", "submissionType", "requestOrigin", "gaps",
  ...GROUPS.flatMap(([, fields]) => fields.map(([path]) => path)),
]);

export function formatDateOnly(value: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : null;
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(date)
    : value;
}

/** Whole days from today (WIB) to a YYYY-MM-DD deadline; negative means it has passed. */
export function daysUntil(deadline: string, now = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return null;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(now);
  const days = (Date.parse(deadline) - Date.parse(today)) / 86_400_000;
  return Number.isFinite(days) ? days : null;
}

export function whatsappLink(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) digits = `62${digits}`;
  return digits.length >= 9 && digits.length <= 15 ? `https://wa.me/${digits}` : null;
}

export function buildLeadFormView(gapsJson: unknown, requestedPrograms: unknown): LeadFormView {
  const data = asObject(gapsJson);
  const read = (path: string) => path.split(".").reduce<unknown>((value, key) => asObject(value)[key], data);
  const emptyLabels: string[] = [];
  const filled = new Set<string>();

  const groups = GROUPS.map(([title, definitions]) => ({
    title,
    fields: definitions.flatMap(([path, label]) => {
      const raw = read(path);
      if (raw === undefined) return [];
      const value = asText(raw);
      if (!value || (path === "unitHeadcount" && value === "0")) {
        emptyLabels.push(label);
        return [];
      }
      filled.add(label);
      return [{ label, value }];
    }),
  }));

  const other: Field[] = [];
  const collectOther = (object: Json, prefix = "") => {
    for (const [key, raw] of Object.entries(object)) {
      const path = prefix + key;
      if (!prefix && (key === "support" || key === "logistics")) collectOther(asObject(raw), `${key}.`);
      else if (!HANDLED.has(path) && asText(raw)) other.push({ label: path, value: asText(raw) });
    }
  };
  collectOther(data);
  groups.push({ title: "Informasi lain", fields: other });

  const programRows = asObjects(requestedPrograms);
  const programs = programRows.map((row) => ({
    title: asText(row.title) || "Tanpa judul",
    code: asText(row.code),
    facts: ([
      ["Peserta per batch", asText(row.participants)], ["Jumlah batch", asText(row.batches)],
      ["Jabatan peserta", asText(row.targetRole)], ["Periode", asText(row.period)], ["Format", asText(row.format)],
      ["Prioritas", PRIORITY[asText(row.priority)] ?? asText(row.priority)],
    ] as [string, string][]).filter(([, value]) => value).map(([label, value]) => ({ label, value })),
  }));

  const gaps = asObjects(data.gaps).map((gap) => ({
    competency: asText(gap.competency) || "Kompetensi",
    facts: ([
      ["Jabatan", asText(gap.targetRole)], ["Level saat ini", asText(gap.currentLevel)],
      ["Level target", asText(gap.targetLevel)], ["Selisih", asText(gap.gap)],
      ["Prioritas", PRIORITY[asText(gap.priority)] ?? asText(gap.priority)], ["Bukti", asText(gap.evidence)],
    ] as [string, string][]).filter(([, value]) => value).map(([label, value]) => ({ label, value })),
  }));

  const batches = programRows.reduce((sum, row) => sum + (Number(row.batches) || 0), 0);
  const seats = programRows.reduce((sum, row) => sum + (Number(row.participants) || 0) * (Number(row.batches) || 1), 0);
  const deadline = asText(data.expectedDeadline);
  const highlights = ([
    ["Lokasi", asText(read("logistics.location")) || asText(data.location)],
    ["Format", asText(read("logistics.formatPreference")) || asText(data.format)],
    ["Program", programs.length ? String(programs.length) : ""],
    ["Total batch", batches ? String(batches) : ""],
    ["Total peserta", seats ? String(seats) : asText(data.participants)],
    ["Batas waktu", formatDateOnly(deadline)],
  ] as [string, string][]).filter(([, value]) => value).map(([label, value]) => ({ label, value }));

  return {
    highlights, deadline, programs, gaps,
    groups: groups.filter((group) => group.fields.length),
    emptyLabels: [...new Set(emptyLabels)].filter((label) => !filled.has(label)),
  };
}
