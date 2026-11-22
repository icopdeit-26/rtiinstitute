import { CatalogDownloadLink } from "@/components/shared/CatalogDownloadLink";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, FileSpreadsheet } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AnnualCalendarClient } from "@/components/catalog/AnnualCalendarClient";
import {
  ANNUAL_CALENDAR_BY_SEGMENT,
  ANNUAL_CALENDAR_MONTHLY,
} from "@/data/catalog-reference-2027";

export const metadata: Metadata = {
  alternates: { canonical: "/kalender" },
  title: "Annual Training Calendar 2027 — RTI Institute",
  description:
    "Kalender pembelajaran perbankan 12 bulan (Jan–Des 2027) per level kompetensi Basic–Executive dan kalender triwulanan untuk 7 segmen unit kerja bank.",
};

export default async function AnnualCalendarPage() {
  const [programs, flagships] = await Promise.all([
    prisma.program.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true },
    }),
    prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { code: true, slug: true },
    }),
  ]);

  const codeHrefMap: Record<string, string> = {};
  for (const p of programs) codeHrefMap[p.code] = `/program/${p.slug}`;
  for (const f of flagships) codeHrefMap[f.code] = `/flagship/${f.slug}`;

  return (
    <div>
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
          codeHrefMap={codeHrefMap}
        />
      </section>
    </div>
  );
}
