import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/cms/settings";
import { canIndexPublicSite, getPublicSiteOrigin } from "@/lib/seo/publication";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const origin = getPublicSiteOrigin();
  if (!origin || !canIndexPublicSite(settings)) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      {
        userAgent: ["*", "Googlebot", "Bingbot", "OAI-SearchBot"],
        allow: "/",
        disallow: ["/admin", "/api", "/downloads", "/portal", "/katalog/"],
        // Kebijakan RTI: boleh diindeks dan dikutip dalam jawaban AI, tidak untuk melatih model.
        other: { "Content-Signal": "search=yes, ai-input=yes, ai-train=no" },
      },
    ],
    sitemap: new URL("/sitemap.xml", origin).href,
    host: origin.origin,
  };
}
