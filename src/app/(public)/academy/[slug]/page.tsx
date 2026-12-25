import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { checkSlugRedirectOrNotFound } from "@/lib/seo/redirect";
import { ACADEMY_SEARCH_TITLES } from "@/data/search-titles";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { mapProgramToCardDTO, publishProgramCard } from "@/lib/catalog/queries";
import { getSiteSettings } from "@/lib/cms/settings";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProgramCard } from "@/components/catalog/ProgramCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ac = await prisma.academy.findFirst({
    where: { status: "PUBLISHED", deletedAt: null, OR: [{ slug }, { code: { equals: slug, mode: "insensitive" } }] },
    include: { _count: { select: { programs: { where: { status: "PUBLISHED", deletedAt: null } } } } },
  });
  if (!ac) {
    return {
      title: "Academy tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata({
    title: ACADEMY_SEARCH_TITLES[ac.code] ?? `Pelatihan ${ac.nameId.replace(/ Academy$/, "")}`,
    description: `${ac.focusId} Tersedia ${ac._count.programs} program in-house & publik level Basic hingga Executive sesuai regulasi OJK & kebutuhan bank.`,
    canonicalPath: `/academy/${ac.slug}`,
    keywords: [
      `pelatihan ${ac.nameId}`,
      `training ${ac.shortName}`,
      ac.code,
      "pelatihan perbankan in-house",
    ],
  });
}

export default async function AcademyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const academy = await prisma.academy.findFirst({
    where: { OR: [{ slug }, { code: { equals: slug, mode: "insensitive" } }], deletedAt: null, status: "PUBLISHED" },
    include: {
      clusters: { orderBy: { sortOrder: "asc" } },
      programs: {
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: [{ isFlagship: "desc" }, { code: "asc" }],
        include: {
          academy: { select: { code: true, slug: true, nameId: true, shortName: true, colorHex: true } },
          cluster: { select: { key: true, nameId: true } },
          priceTier: { select: { key: true, tierName: true, days: true, inhousePrice: true, publicPrice: true, rangeLow: true, rangeHigh: true } },
          segments: { include: { segment: { select: { slug: true, nameId: true } } } },
          regulations: { include: { regulation: { select: { code: true, title: true } } } },
        },
      },
    },
  });

  if (!academy) {
    return await checkSlugRedirectOrNotFound(`/academy/${slug}`);
  }

  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const { pricing } = settings;
  const mode = await getPublicPriceMode(pricing);
  const cards = academy.programs.map((program) => publishProgramCard(mapProgramToCardDTO(program), mode, pricing));
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Program", path: "/program" },
    { name: academy.nameId, path: `/academy/${academy.slug}` },
  ]);
  const itemListJsonLd = buildItemListJsonLd({
    siteUrl,
    name: `${academy.code} — ${academy.nameId}`,
    description: academy.focusId,
    path: `/academy/${academy.slug}`,
    items: cards.map((p) => ({
      name: `${p.code} — ${p.titleId}`,
      url: `/program/${p.slug}`,
      description: p.taglineId,
    })),
  });

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, itemListJsonLd]} nonce={nonce} />
      <section
        className="rti-fluid-hero py-12 text-white sm:py-16"
        style={{
          background: `linear-gradient(135deg, #10243D 0%, ${academy.colorHex} 100%)`,
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="[&_a]:text-white/75 [&_span]:text-white">
            <Breadcrumbs items={[{ label: "Program", href: "/program" }, { label: academy.code }]} />
          </div>
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold tracking-widest">
            ACADEMY #{academy.no} · {academy.code} · {cards.length} PROGRAM
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{academy.nameId}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/90 sm:text-base">
            {academy.focusId}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rti-card p-5">
            <h2 className="font-sans text-sm font-bold text-[var(--royal)]">Mengapa Academy Ini Penting</h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{academy.whyId}</p>
          </div>
          <div className="rti-card p-5">
            <h2 className="font-sans text-sm font-bold text-[var(--teal)]">Sasaran &amp; KPI Utama</h2>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
              {academy.kpi.map((k, i) => (
                <li key={i}>• {k}</li>
              ))}
            </ul>
          </div>
          <div className="rti-card p-5">
            <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">Standar Trainer &amp; Evaluasi</h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {academy.trainerQual}
            </p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">{academy.evaluation}</p>
          </div>
        </div>

        {/* Clusters quick filter links */}
        {academy.clusters.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[var(--text-secondary)]">Klaster:</span>
            {academy.clusters.map((cl) => (
              <Link
                key={cl.key}
                href={`/program?academy=${academy.code}&cluster=${cl.key}`}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--card-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--royal)] hover:text-[var(--royal)]"
              >
                {cl.nameId}
              </Link>
            ))}
          </div>
        )}

        <h2 className="mt-10 text-2xl font-bold text-[var(--text-primary)]">
          Daftar {cards.length} Program {academy.shortName}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((p) => (
            <ProgramCard key={p.id} program={p} />
          ))}
        </div>

        <ContextualLeadCta
          eyebrow={`ACADEMY #${academy.no} · ${academy.code}`}
          title={`Susun Program In-House ${academy.shortName} untuk Tim Anda`}
          description={`Konsultasikan kebutuhan pelatihan lintas level di ${academy.nameId}. Tim RTI Institute menyiapkan silabus kustom, opsi trainer praktisi, dan estimasi paket multi-batch dalam < 24 jam kerja.`}
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin berkonsultasi mengenai pelatihan pada ${academy.code} — ${academy.nameId}.`}
        />
      </section>
    </div>
  );
}
