import { afterEach, describe, expect, it, vi } from "vitest";
import { canIndexPublicSite, getPublicSiteOrigin } from "../src/lib/seo/publication";
import type { SiteSettings } from "../src/lib/cms/settings";

const settings = (maintenanceMode = false) => ({
  system: { maintenanceMode } as SiteSettings["system"],
});

afterEach(() => vi.unstubAllEnvs());

describe("public SEO publication", () => {
  function configure(url: string, indexing: string | undefined, nodeEnv = "production") {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", url);
    vi.stubEnv("RTI_PUBLIC_INDEXING", indexing);
    vi.stubEnv("NODE_ENV", nodeEnv);
  }

  it("defaults to indexing the canonical production origin", () => {
    configure(" https://rtiinstitute.id ", undefined);
    expect(getPublicSiteOrigin()?.origin).toBe("https://rtiinstitute.id");
    expect(canIndexPublicSite(settings())).toBe(true);
  });

  it("honors an explicit opt-out", () => {
    configure("https://rtiinstitute.id", "0");
    expect(canIndexPublicSite(settings())).toBe(false);
  });

  it("rejects malformed flags", () => {
    configure("https://rtiinstitute.id", "yes");
    expect(canIndexPublicSite(settings())).toBe(false);
  });

  it("blocks maintenance mode", () => {
    configure("https://rtiinstitute.id", "1");
    expect(canIndexPublicSite(settings(true))).toBe(false);
  });

  it("keeps staging opt-in", () => {
    configure("https://staging.rtiinstitute.id", undefined);
    expect(canIndexPublicSite(settings())).toBe(false);
  });

  it("does not index local development by default", () => {
    configure("https://rtiinstitute.id", undefined, "development");
    expect(canIndexPublicSite(settings())).toBe(false);
  });

  it("rejects a non-HTTPS local origin even with an enabled flag", () => {
    configure("http://localhost:3000", "1");
    expect(canIndexPublicSite(settings())).toBe(false);
  });

  it("accepts an explicit indexing opt-in with a valid origin", () => {
    configure("https://rtiinstitute.id", " 1 ");
    expect(canIndexPublicSite(settings())).toBe(true);
  });
});
