import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, Download, FileSpreadsheet, FileText, FolderDown, ShieldCheck } from "lucide-react";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CATALOG_DOWNLOADS_2027, type CatalogDownloadItem } from "@/data/catalog-reference-2027";
import { CatalogDownloadLink } from "@/components/shared/CatalogDownloadLink";
import { CatalogDownloadGateBadge } from "@/components/shared/CatalogDownloadGateBadge";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Pusat Unduhan Katalog Pelatihan Perbankan & Dokumen Resmi 2027",
  description:
    "Unduh dokumen resmi Banking Learning & Development Catalog 2027: Katalog Lengkap PDF/Word, Executive Summary, Master Workbook Excel, Competency Matrix, Kalender, Pricing Matrix, TNA Form & Template RFQ.",
  canonicalPath: "/dokumen",
  keywords: [
    "download katalog pelatihan perbankan 2027",
    "brosur training perbankan PDF",
    "template TNA training bank",
    "template RFQ pelatihan bank",
  ],
});

const FORMAT_BADGE: Record<CatalogDownloadItem["format"], string> = {
  PDF: "bg-rose-700/12 text-rose-800 dark:text-rose-300 border-rose-700/25",
  DOCX: "bg-[#1B4B8A]/12 text-[#1B4B8A] dark:text-[#93C5FD] border-[#1B4B8A]/25",
  XLSX: "bg-[#0F766E]/12 text-[#0F766E] dark:text-teal-300 border-[#0F766E]/25",
};

const CATEGORY_GROUPS: Array<{
  key: CatalogDownloadItem["category"];
  title: string;
  subtitle: string;
}> = [
  {
    key: "CATALOG",
    title: "Katalog Utama, Executive Summary & Brosur Flagship",
    subtitle: "Dokumen presentasi dan katalog edisi cetak. Jumlah program terkini tersedia di katalog daring.",
  },
  {
    key: "PLANNING",
    title: "Perencanaan Kurikulum, Matriks Kompetensi & Kalender 2027",
    subtitle: "Workbook Excel master 10 sheet, peta 15 Learning Pathway, dan kalender 12 bulan.",
  },
  {
    key: "PRICING",
    title: "Investasi & Pricing Matrix 2027",
    subtitle: "Struktur tier harga, titik impas, paket Annual Learning Partnership, dan benchmark pasar.",
  },
  {
    key: "REGULATION",
    title: "Referensi Regulasi & Dinamika Bisnis 2027",
    subtitle: "Indikator OJK/BI/BPS, Radar Regulasi 2027, dan 30 acuan ketentuan/standar perbankan.",
  },
  {
    key: "TEMPLATE",
    title: "Formulir Resmi TNA 2027 & Permintaan Penawaran (RFQ)",
    subtitle: "Dokumen Microsoft Word siap isi untuk koordinasi Divisi SDM dan pengajuan penawaran resmi.",
  },
];

export default async function DocumentCenterPage() {
  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Pusat Unduhan Katalog 2027", path: "/dokumen" },
  ]);

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Pusat Unduhan Dokumen 2027" }]} />
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
                <FolderDown className="h-3.5 w-3.5" /> Official 2027 Catalog Package
              </span>
              <h1 className="mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
                Pusat Unduhan Katalog &amp; Dokumen Resmi 2027
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Seluruh paket dokumen resmi Banking Learning &amp; Development Catalog 2027 RTI
                Institute — siap diunduh untuk keperluan rapat Direksi, perencanaan anggaran SDM,
                penyusunan TNA unit kerja, dan pengajuan penawaran.
              </p>
            </div>
            <Link
              href="/tna"
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
            >
              Isi TNA / RFQ Secara Online
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {CATEGORY_GROUPS.map((group) => {
          const items = CATALOG_DOWNLOADS_2027.filter((d) => d.category === group.key);
          if (items.length === 0) return null;

          return (
            <div key={group.key}>
              <div className="border-b border-[var(--border-subtle)] pb-3">
                <h2 className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                  {group.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{group.subtitle}</p>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((doc) => (
                  <article
                    key={doc.id}
                    className="rti-card flex flex-col justify-between p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[var(--text-secondary)]">
                          {doc.code}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <CatalogDownloadGateBadge href={doc.fileUrl} />
                          <span
                            className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10.5px] font-bold ${FORMAT_BADGE[doc.format]}`}
                          >
                            {doc.format === "XLSX" ? (
                              <FileSpreadsheet className="h-3 w-3" />
                            ) : (
                              <FileText className="h-3 w-3" />
                            )}
                            {doc.format}
                          </span>
                          <span className="font-mono text-[10.5px] text-[var(--text-secondary)]">
                            {doc.sizeLabel}
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-3 font-sans text-base font-bold leading-snug text-[var(--text-primary)]">
                        {doc.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {doc.description}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
                      <CatalogDownloadLink
                        href={doc.fileUrl}
                        label={doc.title}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Unduh {doc.format}
                      </CatalogDownloadLink>
                      <Link
                        href={doc.relatedWebHref}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
                      >
                        {doc.relatedWebLabel}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}

        <div className="rti-card flex items-start gap-3.5 bg-[var(--surface)] p-5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
          <div>
            <p className="font-bold text-[var(--text-primary)]">
              Catatan Tata Kelola Dokumen &amp; Perangkat Training Internal
            </p>
            <p className="mt-1">
              Seluruh dokumen katalog di atas berstatus data per <strong>21 November 2026</strong>.
              Perangkat materi kelas khusus klien (seperti slide deck masterclass ter-kustomisasi)
              dikelola secara aman di dalam portal internal Training Kit RTI Institute dan hanya
              dibagikan kepada peserta program yang bersangkutan sesuai kepatuhan kerahasiaan
              institusi.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
