import { CatalogDownloadLink } from "@/components/shared/CatalogDownloadLink";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Check, Download, FileText, MapPin, Sparkles, X as XIcon } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getPricingRulesConfig, getSiteSettings } from "@/lib/cms/settings";
import { getServerLocale } from "@/lib/i18n/locale";
import { calculatePartnershipSavings } from "@/lib/pricing/engine";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { BreakevenCalculator } from "@/components/pricing/BreakevenCalculator";
import { PricingComparisonInfographic } from "@/components/home/VisualInfographics";
import { ProgramDetailActions } from "@/components/catalog/ProgramDetailActions";
import { GatedPriceValue } from "@/components/shared/GatedPriceValue";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta, SeoFaqSection } from "@/components/seo/SeoLeadSection";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { projectPrice } from "@/lib/pricing/visibility";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
  type FaqSchemaItem,
} from "@/lib/seo/structured-data";
import { formatIDR } from "@/lib/utils";
import {
  ANNUAL_PARTNERSHIP_CYCLE_5,
  COOPERATION_SCHEMES_2027,
  CREDIT_CONVERSION_OFFICIAL,
  DIRECTORATE_BUDGET_SIMULATION,
  MARKET_SURVEY_BENCHMARKS_2027,
  PRICING_FACTORS_2027,
  PROPOSAL_ALLOCATION_36_CREDITS,
} from "@/data/catalog-reference-2027";

const PRICING_FAQS: FaqSchemaItem[] = [
  {
    question: "Berapa kapasitas peserta standar untuk pelatihan In-House di RTI Institute?",
    answer:
      "Kapasitas standar setiap kelas In-House adalah 25–30 peserta per batch. Apabila jumlah peserta melebihi 30 orang, peserta tambahan dikenakan biaya 60% dari tarif kelas publik per peserta.",
  },
  {
    question: "Kapan pelatihan In-House lebih hemat dibanding mengirim pegawai ke Kelas Publik?",
    answer:
      "Secara umum, In-House Training lebih efisien secara biaya ketika institusi mengirimkan 9 peserta atau lebih untuk topik yang sama. Anda dapat mensimulasikan titik impas (breakeven) langsung pada kalkulator di halaman ini.",
  },
  {
    question: "Bagaimana potongan multi-batch dan efisiensi Annual Learning Partnership bekerja?",
    answer:
      "Pemesanan 3–5 batch mendapatkan diskon multi-batch 5%, dan 6–11 batch mendapatkan diskon 8%. Untuk kebutuhan 12 kelas atau lebih per tahun, paket Annual Learning Partnership (12–60+ Learning Credits) memberikan efisiensi anggaran 6–21% dengan satu perjanjian induk.",
  },
  {
    question: "Apakah estimasi tarif sudah termasuk PPN dan pelaksanaan di luar Jakarta?",
    answer:
      "Seluruh tarif pada katalog merupakan estimasi awal wilayah Jakarta & sekitarnya (Jabodetabek) dan belum termasuk PPN. Untuk pelaksanaan di luar Jabodetabek, terdapat penyesuaian biaya transportasi dan akomodasi tim fasilitator sesuai ruang lingkup yang disepakati pada penawaran resmi.",
  },
];

export const metadata: Metadata = buildPageMetadata({
  title: "Harga Training Perbankan 2027 dan Paket Tahunan",
  description:
    "Bandingkan estimasi biaya in-house training bank, kelas publik, online/hybrid, kalkulator titik impas, dan 5 paket Annual Learning Partnership (efisiensi 6–21%) untuk perencanaan anggaran SDM.",
  canonicalPath: "/harga",
  keywords: [
    "biaya training perbankan",
    "harga in-house training bank",
    "rate card pelatihan perbankan 2027",
    "annual learning partnership bank",
    "kalkulator biaya training in-house",
  ],
});

export default async function PricingPage() {
  const [tiers, packages, bundles, rules, settings, locale, requestHeaders] = await Promise.all([
    prisma.priceTier.findMany({
      where: { deletedAt: null },
      orderBy: [{ format: "asc" }, { inhousePrice: "asc" }],
    }),
    prisma.partnershipPackage.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.consultBundle.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
    }),
    getPricingRulesConfig(),
    getSiteSettings(),
    getServerLocale(),
    headers(),
  ]);
  const isEn = locale === "en";
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Harga & Kemitraan 2027", path: "/harga" },
  ]);
  const serviceJsonLd = buildServiceJsonLd({
    siteUrl,
    name: "Skema Investasi Pelatihan Perbankan & Annual Learning Partnership 2027",
    description:
      "Layanan In-House Training, Kelas Publik, Online/Hybrid, 5 paket Annual Learning Partnership (efisiensi 6–21%), dan 9 bundel Training + Consulting.",
    path: "/harga",
    serviceType: "Corporate Banking Training & Advisory Packages",
    providerName: settings.brand.name,
    catalogItems: [
      ...packages.map((p) => p.name),
      ...bundles.slice(0, 5).map((b) => b.name),
    ],
  });
  const faqJsonLd = buildFaqJsonLd(PRICING_FAQS);

  const mode = await getPublicPriceMode(settings.pricing);

  const inhouseTiers = tiers.filter((t) => t.format === "INHOUSE");
  const onlineHybridTiers = tiers.filter((t) => t.format !== "INHOUSE");

  const calculatorTiers = inhouseTiers.map((t) => ({
    key: t.key,
    tierName: t.tierName,
    refType: "tier" as const,
    format: t.format,
    hasPublic: t.publicPrice !== null,
  }));
  const tierRange = (t: { rangeLow: unknown; rangeHigh: unknown }) => ({
    low: t.rangeLow != null ? Number(t.rangeLow) : null,
    high: t.rangeHigh != null ? Number(t.rangeHigh) : null,
  });
  const isRange = settings.pricing.visibilityMode === "RANGE";
  const showPrice = (amount: number, stored?: { low: number | null; high: number | null }) =>
    projectPrice(amount, mode, settings.pricing, stored);

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, serviceJsonLd, faqJsonLd]} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: isEn ? "Pricing & Partnerships" : "Harga & Paket" }]} />
          <span className="inline-flex items-center rounded-full bg-[var(--teal)]/12 px-3 py-1 text-xs font-bold text-[var(--teal)]">
            {isEn ? "Institutional Investment & Partnership Schemes" : "Skema Investasi Institusi & Kemitraan"}
          </span>
          <h1 className="mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
            {isEn ? "2027 Investment Schemes & Annual Partnerships" : "Skema Investasi & Kemitraan Tahunan 2027"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isEn
              ? "Compare program tiers, in-house vs. public breakeven points, and 6–21% Annual Learning Partnership efficiency. All figures represent indicative initial estimates; final pricing is confirmed via official proposal."
              : (
                  <>
                    Bandingkan tier program, titik impas in-house vs publik, dan efisiensi 6–21% paket Annual Learning Partnership.{" "}
                    {settings.pricing.visibilityMode === "RANGE"
                      ? "Seluruh harga ditampilkan dalam bentuk kisaran estimasi awal; nilai final disampaikan melalui penawaran resmi."
                      : "Estimasi nominal rate card tersedia khusus bagi institusi yang telah mengisi profil singkat atau melalui penawaran resmi."}
                  </>
                )}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <CatalogDownloadLink label="Investment & Pricing Matrix 2027"
              href="/downloads/07_Investment_Pricing_Matrix_2027.pdf"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A8843E]/50 bg-[#A8843E]/10 px-3.5 py-2 text-xs font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white dark:text-[#E2C78E]"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh Investment &amp; Pricing Matrix 2027 (PDF)
            </CatalogDownloadLink>
            <Link
              href="/tna?tab=rfq"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
            >
              Ajukan Permintaan Penawaran (RFQ)
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Infografis Panduan Pemilihan Skema & Grafik Efisiensi */}
        <PricingComparisonInfographic />

        {/* Calculator */}
        <div id="kalkulator-breakeven" className="scroll-mt-24">
          <BreakevenCalculator
            tiers={calculatorTiers}
            initialTierKey="I2"
            headingLevel="h2"
            disclaimer={settings.pricing.disclaimerText}
          />
        </div>

        {/* In-House & Public Tier Matrix */}
        <div className="mt-12">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                Tier Harga In-House &amp; Kelas Publik
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Kapasitas standar in-house: 25–30 peserta per kelas (peserta tambahan di atas 30 orang dikenakan 60% harga publik per peserta). Nilai tertera merupakan <strong>estimasi awal</strong> untuk wilayah <strong>Jakarta dan sekitarnya</strong>.
              </p>
            </div>
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--card-bg)] px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#0B1F3A] dark:text-[#E2C78E]">
              <MapPin className="h-3.5 w-3.5 text-[var(--gold-ink)]" />
              Basis Wilayah: Jakarta &amp; Sekitarnya
            </span>
          </div>

          <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-4 overflow-x-auto rti-card">
            <table className="w-full min-w-[620px] border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-[var(--surface-muted)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-3 font-bold">Kunci</th>
                  <th className="px-4 py-3 font-bold">Tier Kompetensi &amp; Durasi</th>
                  <th className="px-4 py-3 font-bold text-right">Estimasi In-House / Kelas</th>
                  <th className="px-4 py-3 font-bold text-right">Estimasi Publik / Peserta</th>
                  <th className="px-4 py-3 font-bold text-right">Learning Credit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {inhouseTiers.map((t) => (
                  <tr key={t.key} className="hover:bg-[var(--surface-muted)]/40">
                    <td className="px-4 py-3 font-mono font-bold text-[var(--royal)]">{t.key}</td>
                    <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">{t.tierName}</td>
                    <td className="px-4 py-3 text-right font-extrabold text-[var(--text-primary)] tabular-nums">
                      <GatedPriceValue
                        price={showPrice(Number(t.inhousePrice), tierRange(t))}
                        compact={isRange}
                        contextLabel={`Tier ${t.key} — ${t.tierName}`}
                        lockedLabel="Buka Rate"
                      />
                    </td>
                    <td className="px-4 py-3 text-right text-[var(--text-secondary)] tabular-nums">
                      {t.publicPrice ? (
                        <GatedPriceValue
                          price={showPrice(Number(t.publicPrice))}
                          compact={isRange}
                          contextLabel={`Kelas Publik ${t.key}`}
                          lockedLabel="Terkunci"
                        />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[var(--teal)] tabular-nums">
                      {rules.creditConversion.tierCredits[t.key] ?? 1} kredit
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Ketentuan Wilayah & Estimasi Awal untuk HRD & Procurement */}
          <div className="relative mt-4 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--card-bg)] p-5 shadow-xs">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#0B1F3A] via-[#A8843E] to-[#0B1F3A]"
            />
            <div className="grid gap-4 pl-2 md:grid-cols-2 md:gap-6 md:divide-x md:divide-[var(--border-subtle)]">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A] text-[#E2C78E] dark:bg-[#D4B474]/15">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="text-xs leading-relaxed">
                  <p className="font-bold text-[var(--text-primary)]">
                    Ketentuan Wilayah Jakarta &amp; Sekitarnya
                  </p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    Tarif yang tercantum berlaku untuk pelaksanaan pelatihan di wilayah{" "}
                    <strong className="text-[var(--text-primary)]">Jakarta dan sekitarnya (Jabodetabek)</strong>.
                    Untuk pelaksanaan di luar wilayah tersebut, akan dikenakan penyesuaian harga terkait aspek{" "}
                    <strong className="text-[var(--text-primary)]">transportasi dan akomodasi</strong> tim fasilitator.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 md:pl-6">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A] text-[#E2C78E] dark:bg-[#D4B474]/15">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="text-xs leading-relaxed">
                  <p className="font-bold text-[var(--text-primary)]">
                    Sifat Estimasi Awal &amp; Finalisasi Penawaran
                  </p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    Seluruh nilai harga di atas merupakan{" "}
                    <strong className="text-[var(--text-primary)]">estimasi awal</strong> (belum termasuk PPN{" "}
                    {settings.pricing.vatPercent}%) dan dapat mengalami perubahan pasca pembahasan detail{" "}
                    <strong className="text-[var(--text-primary)]">
                      scope pelatihan, opsi trainer/fasilitator, serta deliverables
                    </strong>{" "}
                    yang dibutuhkan institusi Anda.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Online & Hybrid */}
          <h3 className="mt-8 font-sans text-lg font-bold text-[var(--text-primary)]">
            Format Online, Webinar &amp; Hybrid
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {onlineHybridTiers.map((t) => (
              <div key={t.key} className="rti-card p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[var(--royal)]">{t.key}</span>
                  <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-bold">
                    {t.format}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">{t.tierName}</p>
                <div className="mt-2">
                  <GatedPriceValue
                    price={showPrice(Number(t.inhousePrice), tierRange(t))}
                    compact={isRange}
                    contextLabel={`Format ${t.tierName}`}
                    lockedLabel="Buka Estimasi"
                    className="text-lg font-extrabold text-[var(--text-primary)]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5 Annual Learning Partnership Packages + Custom */}
        <div id="kemitraan" className="mt-14 scroll-mt-24">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold)]/20 px-3 py-1 text-xs font-bold text-[var(--navy)] dark:text-[var(--gold)]">
            <Sparkles className="h-3.5 w-3.5" /> Annual Learning Partnership
          </span>
          <h2 className="mt-2 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Paket Kemitraan Tahunan (Efisiensi 6–21%)
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs text-[var(--text-secondary)] sm:text-sm">
            Penghematan dihitung otomatis terhadap rata-rata tarif standar kelas 1 hari Basic/Intermediate. 1 Learning Credit setara 1 kelas in-house 1 hari Basic/Intermediate.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => {
              const priceNum = pkg.price ? Number(pkg.price) : 0;
              const stats =
                mode === "exact" && !pkg.isCustom && priceNum > 0
                  ? calculatePartnershipSavings(
                      pkg.credits,
                      priceNum,
                      rules.creditConversion.baselineClassPrice
                    )
                  : null;

              return (
                <article
                  key={pkg.id}
                  className={`rti-card flex flex-col p-6 ${
                    pkg.highlight ? "border-2 border-[var(--gold)] shadow-lg" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--royal)]">
                      {pkg.isCustom ? "> 60 Kelas / Tahun" : `${pkg.credits} Learning Credits`}
                    </span>
                    {stats && stats.savingsPercent > 0 && (
                      <span className="rounded-full bg-[var(--teal)] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                        Hemat {stats.savingsPercent}%
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-sans text-lg font-bold text-[var(--text-primary)]">
                    {pkg.name}
                  </h3>

                  <div className="mt-3 border-b border-[var(--border-subtle)] pb-4">
                    {pkg.isCustom ? (
                      <p className="text-xl font-extrabold text-[var(--text-primary)]">
                        Berdasarkan Proposal
                      </p>
                    ) : (
                      <>
                        <div className="mt-1">
                          <GatedPriceValue
                            price={showPrice(priceNum, tierRange(pkg))}
                            compact
                            contextLabel={pkg.name}
                            lockedLabel="Buka Estimasi Paket"
                            className="text-2xl font-extrabold text-[var(--text-primary)]"
                          />
                        </div>
                        {stats && (
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            Setara <strong>{formatIDR(stats.pricePerCredit, { compact: true })}</strong> / kredit
                            (hemat {formatIDR(stats.savingsAmount, { compact: true })})
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <ul className="mt-4 flex-1 space-y-2 text-xs text-[var(--text-secondary)]">
                    {pkg.inclusions.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--teal)]" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6">
                    {!pkg.isCustom && priceNum > 0 ? (
                      <ProgramDetailActions
                        id={pkg.id}
                        code={pkg.slug.toUpperCase()}
                        title={pkg.name}
                        inhousePrice={showPrice(priceNum, tierRange(pkg))}
                        refType="package"
                      />
                    ) : (
                      <Link
                        href="/kontak"
                        className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[var(--navy)] px-4 text-sm font-bold text-white"
                      >
                        Diskusikan Proposal Custom
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Konversi Learning Credit & Siklus Kemitraan Tahunan */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="rti-card p-6 lg:col-span-6">
            <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">
              Tabel Konversi Learning Credit
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              1 kredit = 1 kelas in-house 1 hari Basic/Intermediate (maks. 30 peserta). Program multi-hari dikonversi secara transparan:
            </p>
            <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead className="bg-[var(--surface-muted)]">
                  <tr>
                    <th className="px-3 py-2 text-left font-bold">Format Program</th>
                    <th className="px-3 py-2 text-right font-bold">Kredit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {CREDIT_CONVERSION_OFFICIAL.map((c) => (
                    <tr key={c.format}>
                      <td className="px-3 py-2 text-[var(--text-primary)]">{c.format}</td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-[var(--teal)]">
                        {c.credits} kredit
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rti-card flex flex-col justify-between p-6 lg:col-span-6">
            <div>
              <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">
                Siklus Kemitraan Tahunan (5 Tahap)
              </h3>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {ANNUAL_PARTNERSHIP_CYCLE_5.map((cy) => (
                  <div
                    key={cy.step}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2.5 text-center"
                  >
                    <span className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1F3A] font-mono text-[11px] font-bold text-[#E2C78E]">
                      {cy.step}
                    </span>
                    <p className="mt-2 text-[11px] font-bold text-[var(--text-primary)]">{cy.title}</p>
                    <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">{cy.period}</p>
                  </div>
                ))}
              </div>
            </div>

            {mode === "exact" && <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-xs">
              <p className="font-bold text-[var(--text-primary)]">
                {DIRECTORATE_BUDGET_SIMULATION.title}
              </p>
              <ul className="mt-2 space-y-1 text-[var(--text-secondary)]">
                {DIRECTORATE_BUDGET_SIMULATION.rows.map((r) => (
                  <li key={r.component} className="flex justify-between gap-2">
                    <span>{r.classes}× {r.component}</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      Rp {r.subtotalJt} jt
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2.5 flex justify-between border-t border-[var(--border-subtle)] pt-2 font-bold text-[var(--text-primary)]">
                <span>Total Pay per Class ({DIRECTORATE_BUDGET_SIMULATION.totalClasses} kelas / {DIRECTORATE_BUDGET_SIMULATION.equivalentCredits} kredit)</span>
                <span className="font-mono">Rp {DIRECTORATE_BUDGET_SIMULATION.totalPayPerClassJt} jt</span>
              </div>
              <p className="mt-1.5 text-[11px] text-[#0F766E] font-semibold">
                {DIRECTORATE_BUDGET_SIMULATION.alternativeLabel}: Rp {DIRECTORATE_BUDGET_SIMULATION.alternativePriceJt} jt
              </p>
            </div>}
          </div>
        </div>

        {/* Simulasi Alokasi Proposal Business Accelerator (36 Kredit) */}
        {mode === "exact" && <div className="mt-10 rti-card p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
                CONTOH ALOKASI 1 TAHUN ANGGARAN
              </span>
              <h3 className="mt-1 font-sans text-lg font-bold text-[var(--text-primary)]">
                Simulasi Alokasi Proposal: Business Accelerator Partnership (36 Kredit)
              </h3>
            </div>
            <span className="rounded-full bg-[#0F766E]/12 px-3 py-1 font-mono text-xs font-bold text-[#0F766E]">
              Nilai Pay per Class Rp 649 jt → Paket Rp 565 jt (Hemat Rp 84 jt / ±13%)
            </span>
          </div>
          <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead className="bg-[var(--surface-muted)]">
                <tr>
                  <th className="px-3 py-2 font-bold">Periode</th>
                  <th className="px-3 py-2 font-bold">Kode</th>
                  <th className="px-3 py-2 font-bold">Program</th>
                  <th className="px-3 py-2 text-right font-bold">Kredit</th>
                  <th className="px-3 py-2 text-right font-bold">Nilai Pay per Class</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {PROPOSAL_ALLOCATION_36_CREDITS.map((row) => (
                  <tr key={`${row.quarter}-${row.code}`}>
                    <td className="px-3 py-2 font-mono font-bold text-[var(--royal)]">{row.quarter}</td>
                    <td className="px-3 py-2 font-mono font-semibold">{row.code}</td>
                    <td className="px-3 py-2 text-[var(--text-primary)]">{row.program}</td>
                    <td className="px-3 py-2 text-right font-mono">{row.credits}</td>
                    <td className="px-3 py-2 text-right font-mono">Rp {row.payPerClassJt} jt</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>}

        {/* Bundel Training + Consulting (9 official bundles) */}
        <div className="mt-14">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            9 Bundel Training + Consulting &amp; Implementasi
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Rangkaian pelatihan bersama pendampingan implementasi, penyusunan SOP, dashboard KPI, hingga asesmen kompetensi.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {bundles.map((b) => (
              <div key={b.id} className="rti-card flex flex-col justify-between p-5">
                <div>
                  <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">{b.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{b.scope}</p>
                </div>
                <p className="mt-3 border-t border-[var(--border-subtle)] pt-3 text-sm font-extrabold text-[var(--royal)]">
                  {mode === "exact" ? b.priceLabel : "Berdasarkan proposal & ruang lingkup pendampingan"}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 8 Skema Kerja Sama & Termasuk / Tidak Termasuk */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="rti-card p-6 lg:col-span-6">
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              8 Skema Kerja Sama Fleksibel
            </h2>
            <div className="mt-3 space-y-2.5 text-xs">
              {COOPERATION_SCHEMES_2027.map((sc, i) => (
                <div
                  key={sc.name}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                >
                  <p className="font-bold text-[var(--text-primary)]">
                    {i + 1}. {sc.name}
                  </p>
                  <p className="mt-0.5 text-[var(--text-secondary)]">{sc.mechanism}</p>
                  <p className="mt-1 text-[11px] font-semibold text-[#0F766E]">
                    Paling sesuai untuk: {sc.bestFor}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-6 lg:col-span-6">
            <div className="rti-card p-6">
              <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                Cakupan Investasi Standar &amp; Faktor Penentu Harga
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs">
                <div>
                  <p className="font-bold text-[var(--teal)]">Termasuk dalam Biaya Kelas</p>
                  <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                    <li className="flex gap-1.5"><Check className="h-4 w-4 text-[var(--teal)] shrink-0" /> Trainer/fasilitator dan co-facilitator sesuai level</li>
                    <li className="flex gap-1.5"><Check className="h-4 w-4 text-[var(--teal)] shrink-0" /> Desain &amp; kustomisasi materi serta studi kasus bank</li>
                    <li className="flex gap-1.5"><Check className="h-4 w-4 text-[var(--teal)] shrink-0" /> Modul digital, workbook, template, dan tools</li>
                    <li className="flex gap-1.5"><Check className="h-4 w-4 text-[var(--teal)] shrink-0" /> Pre-test, post-test &amp; evaluasi reaksi (Level 1–2)</li>
                    <li className="flex gap-1.5"><Check className="h-4 w-4 text-[var(--teal)] shrink-0" /> Sertifikat keikutsertaan resmi</li>
                    <li className="flex gap-1.5"><Check className="h-4 w-4 text-[var(--teal)] shrink-0" /> Laporan pelaksanaan &amp; rekomendasi tindak lanjut</li>
                  </ul>
                </div>
                <div>
                  <p className="font-bold text-[var(--text-secondary)]">Belum Termasuk</p>
                  <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                    <li className="flex gap-1.5"><XIcon className="h-4 w-4 text-slate-400 shrink-0" /> PPN ({settings.pricing.vatPercent}%) &amp; pajak lain sesuai ketentuan</li>
                    <li className="flex gap-1.5"><XIcon className="h-4 w-4 text-slate-400 shrink-0" /> Venue, konsumsi &amp; akomodasi peserta (in-house)</li>
                    <li className="flex gap-1.5"><XIcon className="h-4 w-4 text-slate-400 shrink-0" /> Transportasi &amp; akomodasi trainer di luar Jabodetabek</li>
                    <li className="flex gap-1.5"><XIcon className="h-4 w-4 text-slate-400 shrink-0" /> Biaya ujian sertifikasi eksternal (LSP/asosiasi)</li>
                    <li className="flex gap-1.5"><XIcon className="h-4 w-4 text-slate-400 shrink-0" /> Lisensi teknologi / LMS pihak ketiga</li>
                    <li className="flex gap-1.5"><XIcon className="h-4 w-4 text-slate-400 shrink-0" /> Penambahan peserta &gt; 30 orang (60% harga publik/peserta)</li>
                  </ul>
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                <p className="text-xs font-bold text-[var(--text-primary)]">8 Faktor Penentu Harga:</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PRICING_FACTORS_2027.map((f) => (
                    <span
                      key={f}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-5 border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Catatan:</strong> {settings.pricing.disclaimerText} Masa berlaku penawaran resmi standar adalah {settings.pricing.quoteValidDays} hari kalender sejak diterbitkan.
              </p>
            </div>

            {/* Market Survey Benchmark (Nov 2026) */}
            <div className="rti-card p-6">
              <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                Kalibrasi Survei Harga Pasar Pelatihan (20–21 Nov 2026)
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Harga katalog RTI Institute berada di sekitar titik tengah rentang pasar — di atas pelatihan umum namun jauh di bawah program eksekutif internasional, dengan kustomisasi studi kasus setiap bank.
              </p>
              <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="mt-3 max-h-72 overflow-y-auto overflow-x-auto">
                <table className="w-full border-collapse text-left text-[11.5px]">
                  <thead className="sticky top-0 bg-[var(--surface-muted)]">
                    <tr>
                      <th className="px-2.5 py-2 font-bold">Benchmark</th>
                      <th className="px-2.5 py-2 font-bold">Harga Pasar</th>
                      <th className="px-2.5 py-2 font-bold">Sumber</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {MARKET_SURVEY_BENCHMARKS_2027.map((m) => (
                      <tr key={m.benchmark}>
                        <td className="px-2.5 py-1.5 font-semibold text-[var(--text-primary)]">{m.benchmark}</td>
                        <td className="px-2.5 py-1.5 font-mono text-[var(--royal)]">{m.marketPrice}</td>
                        <td className="px-2.5 py-1.5 text-[var(--text-secondary)]">{m.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <ContextualLeadCta
          eyebrow="SIMULASI ANGGARAN & PENAWARAN RESMI"
          title="Butuh Simulasi Anggaran RBB atau Penawaran Resmi untuk Procurement?"
          description="Sampaikan target jumlah kelas, divisi peserta, dan jadwal pelaksanaan. Tim konsultan RTI Institute menyiapkan simulasi penghematan Annual Learning Partnership dan penawaran resmi."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin meminta simulasi anggaran & penawaran resmi pelatihan 2027 / Annual Learning Partnership.`}
        />
      </section>

      <SeoFaqSection
        eyebrow="FAQ BIAYA & PENGADAAN PELATIHAN"
        title="Pertanyaan Umum tentang Tarif In-House, PPN & Kemitraan Tahunan"
        items={PRICING_FAQS}
        ctaHref="/tna?tab=rfq"
        ctaLabel="Ajukan Permintaan Penawaran (RFQ)"
      />
    </div>
  );
}
