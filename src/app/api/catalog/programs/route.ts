import { NextResponse, type NextRequest } from "next/server";
import { queryPublicPrograms } from "@/lib/catalog/queries";
import { getSiteSettings } from "@/lib/cms/settings";
import { getPublicPriceMode } from "@/lib/auth/price-access";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const priceMaxRaw = sp.get("priceMax");
    const pageRaw = sp.get("page");
    const pageSizeRaw = sp.get("pageSize");

    const { pricing } = await getSiteSettings();
    const mode = await getPublicPriceMode(pricing);
    const data = await queryPublicPrograms({
        q: sp.get("q") || undefined,
        mandatory: sp.get("mandatory") || undefined,
        category: sp.get("category") || undefined,
        academy: sp.get("academy") || undefined,
        cluster: sp.get("cluster") || undefined,
        level: sp.get("level") || undefined,
        days: sp.get("days") || undefined,
        duration: sp.get("duration") || undefined,
        format: sp.get("format") || undefined,
        segment: sp.get("segment") || undefined,
        regulation: sp.get("regulation") || undefined,
        flagship: sp.get("flagship") || undefined,
        lang: sp.get("lang") || undefined,
        priceMax: priceMaxRaw ? Number(priceMaxRaw) : undefined,
        sort: (sp.get("sort") as "relevance" | "popular" | "price_asc" | "price_desc" | "duration_asc" | "newest") || undefined,
        page: pageRaw ? Number(pageRaw) : 1,
        pageSize: pageSizeRaw ? Number(pageSizeRaw) : 18,
    }, mode, pricing);
    return NextResponse.json({ ...data, priceGated: mode === "locked", priceMode: mode }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    console.error("[API catalog/programs]", err instanceof Error ? err.name : "Unknown");
    return NextResponse.json({ error: "Gagal memuat daftar program" }, { status: 500 });
  }
}
