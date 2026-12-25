import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ClipboardCheck, Clock, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TnaRfqClient } from "@/components/catalog/TnaRfqClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Formulir TNA 2027 & Permintaan Penawaran Pelatihan (RFQ)",
  description:
    "Isi Training Needs Analysis (TNA) 2027 per unit kerja bank atau ajukan Request for Quotation (RFQ) resmi untuk in-house training & Annual Partnership. Target penawaran 3 hari kerja.",
  canonicalPath: "/tna",
  keywords: [
    "TNA training perbankan",
    "request for quotation pelatihan bank",
    "minta penawaran in-house training",
    "formulir TNA SDM bank",
  ],
});

export default async function TnaRfqPage() {
  const [programs, flagships, settings, requestHeaders] = await Promise.all([
    prisma.program.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { code: "asc" },
      select: { code: true, titleId: true, level: true },
    }),
    prisma.flagship.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { code: "asc" },
      select: { code: true, titleId: true, level: true },
    }),
    getSiteSettings(),
    headers(),
  ]);

  const catalogOptions = [
    ...flagships.map((f) => ({ code: f.code, title: f.titleId, level: f.level })),
    ...programs.map((p) => ({ code: p.code, title: p.titleId, level: p.level })),
  ];
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "TNA & Permintaan Penawaran (RFQ)", path: "/tna" },
  ]);
  const serviceJsonLd = buildServiceJsonLd({
    siteUrl,
    name: "Training Needs Analysis (TNA) & Request for Quotation (RFQ) Perbankan 2027",
    description:
      "Layanan pemetaan kesenjangan kompetensi unit kerja dan penyusunan penawaran resmi pelatihan in-house perbankan.",
    path: "/tna",
    serviceType: "Training Needs Analysis & Corporate Proposal Advisory",
    providerName: settings.brand.name,
  });

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, serviceJsonLd]} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "TNA Form 2027 & Permintaan Penawaran (RFQ)" }]} />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
            <ClipboardCheck className="h-3.5 w-3.5" /> Formulir Resmi Katalog 2027
          </span>
          <h1 className="mt-3 max-w-4xl text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
            Training Needs Analysis (TNA) 2027 &amp; Request for Quotation (RFQ)
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Petakan kesenjangan kompetensi unit kerja berdasarkan sasaran RBB 2027 atau ajukan
            permintaan penawaran resmi. Anda juga dapat mengunduh dokumen Microsoft Word resmi untuk
            persetujuan berjenjang di Divisi SDM.
          </p>
          <div className="mt-5 flex flex-wrap gap-6 text-xs font-semibold text-[var(--text-primary)]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[var(--gold-ink)]" /> Target Penawaran Resmi: 3 Hari Kerja
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#0F766E]" /> Terlindungi Kepatuhan UU PDP 27/2022
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 rounded-lg border border-[var(--border-subtle)] p-4 text-sm text-[var(--text-secondary)]">Baru ingin berdiskusi? <Link className="font-semibold text-[var(--royal)] underline" href="/kontak#quick-inquiry">Gunakan formulir konsultasi singkat</Link> sebelum mengisi RFQ lengkap.</div>
        <TnaRfqClient catalogOptions={catalogOptions} />
      </section>
    </div>
  );
}
