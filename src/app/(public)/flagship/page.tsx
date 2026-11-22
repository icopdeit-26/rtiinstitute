import { CatalogDownloadLink } from "@/components/shared/CatalogDownloadLink";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { getServerLocale } from "@/lib/i18n/locale";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { GatedPriceValue } from "@/components/shared/GatedPriceValue";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { projectPrice } from "@/lib/pricing/visibility";

export const metadata: Metadata = {
  alternates: { canonical: "/flagship" },
  title: "15 Program Flagship 2027 — RTI Institute",
  description:
    "15 program unggulan dengan learning journey 4 tahap (Diagnose, Learn, Apply, Review) dan pilihan opsi investasi A/B/C.",
};

export default async function FlagshipListPage() {
  const [flagships, settings, locale] = await Promise.all([
    prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      include: { academy: { select: { code: true, shortName: true, colorHex: true } } },
    }),
    getSiteSettings(),
    getServerLocale(),
  ]);
  const isEn = locale === "en";
  const mode = await getPublicPriceMode(settings.pricing);

  return (
    <div>
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: isEn ? "Flagship Programs" : "Program Flagship" }]} />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/35 bg-[var(--gold)]/12 px-3.5 py-1 text-xs font-bold text-amber-900 dark:text-[var(--gold)]">
            <Sparkles className="h-3.5 w-3.5" /> {isEn ? "15 Flagship Programs 2027" : "15 Program Flagship 2027"}
          </span>
          <h1 className="mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
            {isEn ? "Flagship Programs with 4-Stage Learning Journeys" : "Program Unggulan dengan Learning Journey 4 Tahap"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isEn
              ? "Each Flagship combines Diagnose → Learn → Apply → Review to drive measurable operational outcomes across critical banking functions."
              : "Setiap Flagship menggabungkan Diagnose → Learn → Apply → Review untuk mendorong hasil kerja nyata lintas fungsi kritis jasa keuangan."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <CatalogDownloadLink label="Brosur Flagship 2027"
              href="/downloads/08_Flagship_Training_Brochure_2027.pdf"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A8843E]/50 bg-[#A8843E]/10 px-4 py-2 text-xs font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh Brosur 15 Flagship 2027 (PDF)
            </CatalogDownloadLink>
            <Link
              href="/tna?tab=rfq"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
            >
              Ajukan Proposal Flagship (RFQ)
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {flagships.map((flg) => (
            <article key={flg.id} className="rti-card rti-card-hover flex flex-col overflow-hidden">
              <div
                className="flex items-center justify-between px-5 py-3 text-white"
                style={{ backgroundColor: flg.academy?.colorHex ?? "#10243D" }}
              >
                <span className="font-mono text-xs font-extrabold tracking-widest">{flg.code}</span>
                <span className="text-[11px] font-semibold">{flg.durationLabel}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <LevelBadge level={flg.level} />
                  {flg.academy && (
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {flg.academy.shortName}
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-sans text-lg font-bold text-[var(--text-primary)]">
                  <Link href={`/flagship/${flg.slug}`} className="hover:text-[var(--royal)]">
                    {flg.titleId}
                  </Link>
                </h2>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {flg.taglineId}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5">
                  <div>
                    <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
                      Investasi · Opsi A/B/C
                    </span>
                    <div className="mt-1">
                      <GatedPriceValue
                        price={projectPrice(Number(flg.basePrice), mode, settings.pricing)}
                        compact
                        contextLabel={`${flg.code} — ${flg.titleId}`}
                        className="text-base font-extrabold text-[var(--text-primary)]"
                      />
                    </div>
                  </div>
                  <Link
                    href={`/flagship/${flg.slug}`}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-[var(--navy)] px-4 text-xs font-bold text-white"
                  >
                    Detail &amp; Opsi A/B/C
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-xs text-[var(--text-secondary)]">{settings.pricing.disclaimerText}</p>
      </section>
    </div>
  );
}
