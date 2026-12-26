import { getSitemapEntries, getSitemapOrigin, isSitemapSection, renderUrlSet, xmlResponse } from "@/lib/seo/sitemap";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ section: string }> }) {
  const section = (await params).section.match(/^([a-z]+)\.xml$/)?.[1] ?? "";
  if (!isSitemapSection(section)) return new Response("Sitemap tidak ditemukan.", { status: 404 });
  const origin = await getSitemapOrigin();
  return xmlResponse(renderUrlSet(origin ?? "", origin ? await getSitemapEntries(section) : []));
}
