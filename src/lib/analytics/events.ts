export type AnalyticsEventName =
  | "view_program"
  | "view_academy"
  | "search_program"
  | "click_consultation"
  | "start_inquiry"
  | "submit_inquiry"
  | "start_rfq"
  | "submit_rfq"
  | "generate_lead"
  | "select_training_category"
  | "download_catalog"
  | "download_syllabus"
  | "start_training_planner"
  | "complete_training_planner"
  | "start_request_proposal"
  | "submit_request_proposal"
  | "click_whatsapp"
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

// Normalize public routes to avoid leaking arbitrary URL segments or query strings to analytics.
export function analyticsPagePath(path: string): string | null {
  const publicPaths = new Set(["/", "/program", "/flagship", "/hrd-planner", "/harga", "/tna", "/regulasi", "/kalender", "/insight", "/kontak", "/trust-center", "/tentang", "/trainer", "/dokumen", "/pathway", "/training-perbankan", "/in-house-training-perbankan", "/solusi-hrd-bank", "/request-tema", "/privasi", "/terms"]);
  if (publicPaths.has(path)) return path;
  const match = /^\/(program|flagship|academy|pathway|insight|solusi|topik|pelatihan|layanan)\/[^/?#]+\/?$/.exec(path);
  return match ? "/" + match[1] + "/detail" : null;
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
export function analyticsLinkEvent(href: string, origin: string): "click_whatsapp" | "click_consultation" | null {
  try {
    const url = new URL(href, origin);
    if (url.hostname === "wa.me") return "click_whatsapp";
    return url.origin === origin && url.hash === "#quick-inquiry" ? "click_consultation" : null;
  } catch {
    return null;
  }
}
