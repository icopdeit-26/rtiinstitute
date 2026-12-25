export type AnalyticsEventName =
  | "view_program"
  | "view_academy"
  | "training_search"
  | "click_consultation"
  | "start_inquiry"
  | "consultation_request"
  | "start_rfq"
  | "rfq_submit"
  | "generate_lead"
  | "submit_topic_request"
  | "select_training_category"
  | "catalog_download"
  | "download_syllabus"
  | "start_training_planner"
  | "complete_training_planner"
  | "start_request_proposal"
  | "submit_request_proposal"
  | "whatsapp_click"
  | "planner_completed"
  | "calculator_completed"
  | "proposal_generated"
  | "plan_exported";

export type AnalyticsPrimitive = string | number | boolean;

const BLOCKED_PII_KEY_PATTERN =
  /(email|mail|phone|telp|whatsapp|wa_?num|name|pic|address|alamat|npwp|password|token|secret|ip)/i;
const EMAIL_VALUE_PATTERN = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE_VALUE_PATTERN = /(?:\+?\d[\d\s-]{7,}\d)/;

export function isValidGaMeasurementId(value: string | undefined | null): value is string {
  return typeof value === "string" && /^G-[A-Z0-9]{6,16}$/.test(value.trim());
}

export function sanitizeAnalyticsParams(
  raw?: Record<string, unknown>
): Record<string, AnalyticsPrimitive> {
  if (!raw) return {};
  const clean: Record<string, AnalyticsPrimitive> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!/^[a-z][a-z0-9_]{0,39}$/i.test(key)) continue;
    if (BLOCKED_PII_KEY_PATTERN.test(key)) continue;

    if (typeof value === "number" && Number.isFinite(value)) {
      clean[key] = value;
    } else if (typeof value === "boolean") {
      clean[key] = value;
    } else if (typeof value === "string") {
      const trimmed = value.trim().slice(0, 100);
      if (!trimmed) continue;
      if (EMAIL_VALUE_PATTERN.test(trimmed) || PHONE_VALUE_PATTERN.test(trimmed)) continue;
      clean[key] = trimmed;
    }
  }
  return clean;
}

export function dispatchAnalyticsEvent(
  name: AnalyticsEventName,
  params?: Record<string, unknown>
): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("rti:analytics", {
      detail: { name, params: sanitizeAnalyticsParams(params) },
    })
  );
}

const PUBLIC_PATHS = new Set(["/", "/program", "/flagship", "/hrd-planner", "/harga", "/tna", "/regulasi", "/kalender", "/insight", "/kontak", "/trust-center", "/tentang", "/trainer", "/dokumen", "/pathway", "/training-perbankan", "/in-house-training-perbankan", "/solusi-hrd-bank", "/request-tema", "/privasi", "/terms", "/kebijakan-editorial"]);

/**
 * Path yang boleh dikirim ke analitik. Slug halaman publik diteruskan agar konversi terbaca per landing page;
 * segmen yang tidak berbentuk slug, misalnya berisi email atau nomor telepon, disamarkan menjadi "detail".
 */
export function analyticsPagePath(path: string): string | null {
  if (PUBLIC_PATHS.has(path)) return path;
  const match = /^\/(program|flagship|academy|pathway|insight|solusi|topik|pelatihan|layanan)\/([^/?#]+)\/?$/.exec(path);
  if (!match) return null;
  const slug = match[2];
  const isSlug = slug.length <= 110 && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug) && !/\d{7}/.test(slug.replaceAll("-", ""));
  return `/${match[1]}/${isSlug ? slug : "detail"}`;
}

/**
 * Peristiwa tampilan katalog. Hanya kode program publik (mis. GRC-R05, FLG-08) atau slug academy yang
 * diteruskan, tidak pernah segmen URL mentah.
 */
export function analyticsContentView(path: string): { name: "view_program" | "view_academy"; params: Record<string, string> } | null {
  const program = /^\/(program|flagship)\/([a-z]{3}-[a-z]?\d{2})(?:-[a-z0-9-]*)?\/?$/i.exec(path);
  if (program) return { name: "view_program", params: { program_code: program[2].toUpperCase(), content_type: program[1].toLowerCase() } };
  const academy = /^\/academy\/([a-z]+(?:-[a-z]+)*)\/?$/.exec(path);
  return academy ? { name: "view_academy", params: { academy: academy[1].slice(0, 80) } } : null;
}

/** Niat klik pada tautan kontak. Klik bukan lead: lead baru tercatat sebagai `generate_lead` setelah server menerima formulir. */
export function analyticsLinkEvent(href: string, origin: string): "whatsapp_click" | "click_consultation" | null {
  try {
    const url = new URL(href, origin);
    if (url.hostname === "wa.me") return "whatsapp_click";
    return url.origin === origin && url.hash === "#quick-inquiry" ? "click_consultation" : null;
  } catch {
    return null;
  }
}
