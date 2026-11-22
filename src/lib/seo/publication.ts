import type { SiteSettings } from "@/lib/cms/settings";

export function getPublicSiteOrigin(): URL | null {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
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
  return process.env.RTI_PUBLIC_INDEXING === "1" && Boolean(getPublicSiteOrigin())
    && !settings.system.maintenanceMode;
}
