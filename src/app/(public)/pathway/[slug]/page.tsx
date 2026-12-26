import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { sentence } from "@/lib/seo/program-copy";
import { checkSlugRedirectOrNotFound } from "@/lib/seo/redirect";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { GatedPriceValue } from "@/components/shared/GatedPriceValue";
import { getSiteSettings } from "@/lib/cms/settings";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { projectPrice } from "@/lib/pricing/visibility";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pw = await prisma.pathway.findFirst({ where: { slug, status: "PUBLISHED", deletedAt: null } });
  if (!pw) {
    return {
      title: "Learning Pathway tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata({
    title: `Learning Pathway: ${pw.nameId}`,
    description: `${sentence(pw.descriptionId)} Susun jalur pengembangan kompetensi bertahap untuk unit kerja bank Anda.`,
    canonicalPath: `/pathway/${pw.slug}`,
    keywords: [
      `learning pathway ${pw.nameId}`,
      `pelatihan ${pw.nameId}`,
      "jalur karier perbankan",
    ],
  });
}

export default async function PathwayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [pathway, allPathways, settings, requestHeaders] = await Promise.all([
    prisma.pathway.findUnique({
      where: { slug, status: "PUBLISHED", deletedAt: null },
      include: {
        steps: {
          where: { program: { status: "PUBLISHED", deletedAt: null } },
          orderBy: { stepOrder: "asc" },
          include: {
            program: {
              include: { priceTier: true, academy: true },
            },
          },
        },
      },
    }),
    prisma.pathway.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, nameId: true, colorHex: true },
    }),
    getSiteSettings(),
    headers(),
  ]);

  if (!pathway) {
    return await checkSlugRedirectOrNotFound(`/pathway/${slug}`);
  }
  const { pricing } = settings;
  const mode = await getPublicPriceMode(pricing);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Pathway & Matriks", path: "/pathway" },
    { name: pathway.nameId, path: `/pathway/${pathway.slug}` },
  ]);
  const itemListJsonLd = buildItemListJsonLd({
    siteUrl,
    name: `Learning Pathway: ${pathway.nameId}`,
    description: pathway.descriptionId,
    path: `/pathway/${pathway.slug}`,
    items: pathway.steps.map((st) => ({
      name: `Tahap ${st.stepOrder}: ${st.program.code} — ${st.program.titleId}`,
      url: `/program/${st.program.slug}`,
      description: st.program.taglineId,
    })),
  });

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, itemListJsonLd]} nonce={nonce} />
      <section
        className="rti-fluid-hero py-12 text-white sm:py-16"
        style={{ background: `linear-gradient(135deg, #10243D 0%, ${pathway.colorHex} 100%)` }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="[&_a]:text-white/75 [&_span]:text-white">
            <Breadcrumbs items={[{ label: "Learning Pathway & Matriks", href: "/pathway" }, { label: pathway.nameId }]} />
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
            Learning Pathway · {pathway.certification || "Jalur Karier"}
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{pathway.nameId}</h1>
          <p className="mt-3 max-w-2xl text-sm text-white/90">{pathway.descriptionId}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Urutan Program Bertahap
            </h2>
            {pathway.steps.map((step) => (
              <div key={step.id} className="rti-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--navy)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--gold)]">
                      Tahap {step.stepOrder}{step.stageName ? ` · ${step.stageName}` : ""}
                    </span>
                    <LevelBadge level={step.program.level} />
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {step.program.code}
                    </span>
                  </div>
                  <h3 className="mt-2 font-sans text-base font-bold text-[var(--text-primary)]">
                    <Link href={`/program/${step.program.slug}`} className="hover:text-[var(--royal)]">
                      {step.program.titleId}
                    </Link>
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {step.program.taglineId}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <div>
                    <GatedPriceValue
                      price={projectPrice(Number(step.program.priceOverrideInhouse ?? step.program.priceTier.inhousePrice), mode, pricing)}
                      compact
                      contextLabel={`${step.program.code} — ${step.program.titleId}`}
                      className="block text-sm font-extrabold text-[var(--text-primary)]"
                    />
                  </div>
                  <Link
                    href={`/program/${step.program.slug}`}
                    className="mt-1.5 inline-block text-xs font-bold text-[var(--royal)] hover:underline"
                  >
                    Detail Program →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <aside className="rti-card h-fit p-5 lg:col-span-4">
            <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">
              Seluruh 15 Learning Pathway
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs">
              {allPathways.map((pw) => (
                <li key={pw.slug}>
                  <Link
                    href={`/pathway/${pw.slug}`}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium transition ${
                      pw.slug === pathway.slug
                        ? "bg-[var(--royal)]/12 font-bold text-[var(--royal)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: pw.colorHex }} />
                    <span>{pw.nameId}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <ContextualLeadCta
          eyebrow={`JALUR KARIER · ${pathway.steps.length} TAHAP`}
          title={`Jalankan Seluruh ${pathway.steps.length} Tahap ${pathway.nameId} sebagai Program Tahunan`}
          description="Anda dapat menggabungkan tahapan belajar dalam paket Multi-Batch atau Annual Learning Partnership, dengan estimasi penghematan 6–21% dan evaluasi kompetensi di setiap tingkat."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami tertarik menjalankan Learning Pathway: ${pathway.nameId} untuk tim kami.`}
        />
      </section>
    </div>
  );
}
