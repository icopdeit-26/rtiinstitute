import { describe, expect, it, vi } from "vitest";
import { readBrowserPreferences } from "@/lib/analytics/browser-preferences";
import {
  analyticsContentView,
  analyticsLinkEvent,
  analyticsPagePath,
  isValidGaMeasurementId,
  sanitizeAnalyticsParams,
} from "@/lib/analytics/events";

describe("Consent-Gated PII-Free Analytics Utilities", () => {
  it("validates GA4 measurement IDs strictly", () => {
    expect(isValidGaMeasurementId("G-ABC123DEF4")).toBe(true);
    expect(isValidGaMeasurementId("G-123")).toBe(false);
    expect(isValidGaMeasurementId("UA-123456-1")).toBe(false);
    expect(isValidGaMeasurementId("")).toBe(false);
    expect(isValidGaMeasurementId(undefined)).toBe(false);
  });

  it("strips PII keys and values containing emails or phone numbers", () => {
    const clean = sanitizeAnalyticsParams({
      program_code: "GRC-01",
      delivery_mode: "INHOUSE",
      program_count: 3,
      email: "hrd@bank.co.id",
      picName: "Budi Santoso",
      whatsapp: "081234567890",
      custom_note: "Hubungi budi@bank.co.id",
      phone_fallback: "+62 811 1143 989",
      safe_flag: true,
    });

    expect(clean).toEqual({
      program_code: "GRC-01",
      delivery_mode: "INHOUSE",
      program_count: 3,
      safe_flag: true,
    });
  });

  it("reports catalogue views by public code only", () => {
    expect(analyticsContentView("/program/grc-r05-risk-control-self-assessment-rcsa")).toEqual({ name: "view_program", params: { program_code: "GRC-R05", content_type: "program" } });
    expect(analyticsContentView("/flagship/flg-08-banking-internal-audit-icofr-excellence")?.params.program_code).toBe("FLG-08");
    expect(analyticsContentView("/academy/governance-risk-compliance")).toEqual({ name: "view_academy", params: { academy: "governance-risk-compliance" } });
    for (const path of ["/program", "/program/budi@bank.co.id", "/academy/08123456789", "/kontak"]) expect(analyticsContentView(path)).toBeNull();
  });

  it("keeps public slugs so conversions can be read per landing page, but masks anything else", () => {
    expect(analyticsPagePath("/pelatihan/iso-27001")).toBe("/pelatihan/iso-27001");
    expect(analyticsPagePath("/program/grc-r05-risk-control-self-assessment-rcsa")).toBe("/program/grc-r05-risk-control-self-assessment-rcsa");
    for (const slug of ["budi@bank.co.id", "0812-3456-7890", "a081234567890", "Budi%20Santoso"]) expect(analyticsPagePath(`/pelatihan/${slug}`), slug).toBe("/pelatihan/detail");
    for (const path of ["/admin", "/api/requests/tna", "/pelatihan/icofr/lain"]) expect(analyticsPagePath(path), path).toBeNull();
  });

  it("separates contact intent from accepted leads", () => {
    const origin = "https://rtiinstitute.id";
    expect(analyticsLinkEvent("https://wa.me/628111143989?text=Halo", origin)).toBe("whatsapp_click");
    expect(analyticsLinkEvent("/kontak?topic=ICoFR#quick-inquiry", origin)).toBe("click_consultation");
    expect(analyticsLinkEvent("https://example.com/#quick-inquiry", origin)).toBeNull();
    expect(analyticsLinkEvent("/program", origin)).toBeNull();
    // Nama berkas unduhan tidak boleh terbuang oleh filter kata kunci data pribadi.
    expect(sanitizeAnalyticsParams({ document: "05_Competency_Matrix_Pathway_2027.pdf" })).toHaveProperty("document");
  });

  it("honors optional browser preferences only while their recorded expiry is active", () => {
    const preferences = { policyVersion: "v2", analytics: true, marketing: false, expiresAt: Date.now() + 60_000 };
    const getItem = vi.fn().mockReturnValue(JSON.stringify(preferences));
    vi.stubGlobal("localStorage", { getItem });
    try {
      expect(readBrowserPreferences()).toEqual(preferences);
      getItem.mockReturnValue(JSON.stringify({ ...preferences, expiresAt: 0 }));
      expect(readBrowserPreferences()).toBeNull();
      getItem.mockReturnValue(JSON.stringify({ analytics: true }));
      expect(readBrowserPreferences()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
