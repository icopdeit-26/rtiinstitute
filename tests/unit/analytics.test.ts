import { describe, expect, it, vi } from "vitest";
import { readBrowserPreferences } from "@/lib/analytics/browser-preferences";
import {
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
