import {
  getSitemapEntries, getSitemapOrigin, lastModifiedOf, renderSitemapIndex, renderUrlSet, SITEMAP_SECTIONS, xmlResponse,
} from "@/lib/seo/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const origin = await getSitemapOrigin();
  // Situs yang tidak boleh diindeks tetap menjawab dengan sitemap kosong yang valid.
  if (!origin) return xmlResponse(renderUrlSet("", []));
  const sections = await Promise.all(SITEMAP_SECTIONS.map(async (section) => ({
    section,
    lastModified: lastModifiedOf(await getSitemapEntries(section)),
  })));
  return xmlResponse(renderSitemapIndex(origin, sections));
}
