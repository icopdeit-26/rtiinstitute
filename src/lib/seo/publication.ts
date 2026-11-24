import type { SiteSettings } from "@/lib/cms/settings";

const PRODUCTION_ORIGIN = "https://rtiinstitute.id";

export function getPublicSiteOrigin(): URL | null {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.pathname !== "/" || url.username || url.password || url.search || url.hash) return null;
    return url;
  } catch {
    return null;
  }
}

export function canIndexPublicSite(settings: Pick<SiteSettings, "system">): boolean {
  const origin = getPublicSiteOrigin();
  if (!origin || settings.system.maintenanceMode) return false;

  const indexing = process.env.RTI_PUBLIC_INDEXING?.trim();
  // Preserve the explicit opt-out and fail closed for invalid configuration.
  if (indexing !== undefined && indexing !== "") return indexing === "1";

  // A missing toggle must not silently hide the configured production site.
  // All other domains remain opt-in, including staging and preview.
  return process.env.NODE_ENV === "production" && origin.origin === PRODUCTION_ORIGIN;
}
