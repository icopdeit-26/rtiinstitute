import { CatalogDownloadLink } from "@/components/shared/CatalogDownloadLink";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, FileSpreadsheet } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AnnualCalendarClient } from "@/components/catalog/AnnualCalendarClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import {
  ANNUAL_CALENDAR_BY_SEGMENT,
  ANNUAL_CALENDAR_MONTHLY,
} from "@/data/catalog-reference-2027";
import { ANNUAL_REGULATORY_CALENDAR_12M } from "@/lib/catalog/mandatory-training";

export const metadata: Metadata = buildPageMetadata({
  title: "Annual Training Calendar Perbankan 2027 (Jadwal 12 Bulan & RBB)",
  description:
    "Kalender pelatihan perbankan 12 bulan (Jan–Des 2027) per level kompetensi Basic–Executive dan kalender triwulanan 7 segmen unit kerja, selaras batas RBB 2028.",
  canonicalPath: "/kalender",
  keywords: [
    "kalender pelatihan perbankan 2027",
    "jadwal training bank 2027",
    "perencanaan training RBB",
    "annual training calendar bank",
  ],
});

export default async function AnnualCalendarPage() {
  const [programs, flagships, settings, requestHeaders] = await Promise.all([
    prisma.program.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true, titleId: true },
    }),
    prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true },
    }),
    getSiteSettings(),
    headers(),
  ]);

  const codeHrefMap: Record<string, string> = {};
  const codeTitleMap: Record<string, string> = {};
  for (const p of programs) {
    codeHrefMap[p.code] = `/program/${p.slug}`;
    codeTitleMap[p.code] = p.titleId;
  }
  for (const f of flagships) codeHrefMap[f.code] = `/flagship/${f.slug}`;
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Kalender Pelatihan 2027", path: "/kalender" },
  ]);

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Annual Training Calendar 2027" }]} />
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
                <CalendarCheck2 className="h-3.5 w-3.5" /> Annual Training Roadmap 2027
              </span>
              <h1 className="mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
                Kalender Pembelajaran Perbankan 12 Bulan
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Rencana tema strategis bulanan dari Januari hingga Desember 2027 yang diselaraskan
                dengan momentum bisnis bank, siklus anggaran, pelaporan semester, dan batas
                penyampaian RBB 2028 (30 November 2027).
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <CatalogDownloadLink label="Master Workbook Katalog 2027"
                href="/downloads/04_Master_Program_Pricing_Calendar_2027.xlsx"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#0F766E]" />
                Unduh Workbook Excel
              </CatalogDownloadLink>
              <Link
                href="/harga#kemitraan"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                Annual Learning Partnership
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <AnnualCalendarClient
          monthly={ANNUAL_CALENDAR_MONTHLY}
          bySegment={ANNUAL_CALENDAR_BY_SEGMENT}
          regulatoryCalendar={ANNUAL_REGULATORY_CALENDAR_12M}
          codeHrefMap={codeHrefMap}
          codeTitleMap={codeTitleMap}
        />

        <ContextualLeadCta
          eyebrow="KALENDER IN-HOUSE & KONTRAK TAHUNAN"
          title="Susun Kalender Pelatihan 12 Bulan Khusus Institusi Anda"
          description="Amankan jadwal trainer praktisi dan efisiensi anggaran 6–21% dengan Annual Learning Partnership yang disesuaikan kalender RBB & audit internal bank Anda."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin menyusun kalender pelatihan tahunan 2027 untuk institusi kami.`}
        />
      </section>
    </div>
  );
}
