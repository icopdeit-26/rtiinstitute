import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, Flame, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { checkSlugRedirectOrNotFound } from "@/lib/seo/redirect";
import { TOPIC_SEARCH_TITLES } from "@/data/search-titles";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { mapProgramToCardDTO, publishProgramCard } from "@/lib/catalog/queries";
import { getSiteSettings } from "@/lib/cms/settings";
import { getPublicPriceMode } from "@/lib/auth/price-access";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProgramCard } from "@/components/catalog/ProgramCard";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { HOT_TOPICS_PRIORITY_2027 } from "@/data/catalog-reference-2027";
import type { CompetencyLevel } from "@prisma/client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ht = await prisma.hotTopic.findFirst({ where: { slug, status: "PUBLISHED", deletedAt: null } });
  if (!ht) {
    return {
      title: "Topik tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata({
    title: TOPIC_SEARCH_TITLES[ht.slug] ?? ht.titleId,
    description: `${ht.whyNowId} Lihat program pelatihan prioritas, regulasi OJK/BI terkait, dan deliverable praktis untuk bank Anda.`,
    canonicalPath: `/topik/${ht.slug}`,
    keywords: [
      ht.titleId,
      `pelatihan ${ht.titleId}`,
      "hot topic perbankan 2027",
      "kepatuhan OJK BI",
    ],
  });
}

export default async function HotTopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [topic, allTopics] = await Promise.all([
    prisma.hotTopic.findUnique({
      where: { slug, status: "PUBLISHED", deletedAt: null },
      include: {
        regulations: { include: { regulation: true } },
        programs: {
          include: {
            program: {
              include: {
                academy: { select: { code: true, slug: true, nameId: true, shortName: true, colorHex: true } },
                cluster: { select: { key: true, nameId: true } },
                  priceTier: { select: { key: true, tierName: true, days: true, inhousePrice: true, publicPrice: true, rangeLow: true, rangeHigh: true } },
                segments: { include: { segment: { select: { slug: true, nameId: true } } } },
                regulations: { include: { regulation: { select: { code: true, title: true } } } },
              },
            },
          },
        },
      },
    }),
    prisma.hotTopic.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { no: "asc" },
      select: { no: true, slug: true, titleId: true },
    }),
  ]);

  if (!topic) {
    return await checkSlugRedirectOrNotFound(`/topik/${slug}`);
  }

  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const { pricing } = settings;
  const mode = await getPublicPriceMode(pricing);
  const cards = topic.programs
    .filter(({ program }) => program.status === "PUBLISHED" && !program.deletedAt)
    .map(({ program }) => publishProgramCard(mapProgramToCardDTO(program), mode, pricing));
  const priorityGroup = HOT_TOPICS_PRIORITY_2027.find((g) => g.no === topic.no);
  const coreSlugByCode = new Map(topic.programs.map((tp) => [tp.program.code, tp.program.slug]));
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Regulasi & Topik 2027", path: "/regulasi" },
    { name: topic.titleId, path: `/topik/${topic.slug}` },
  ]);
  const itemListJsonLd = buildItemListJsonLd({
    siteUrl,
    name: `Hot Topic 2027: ${topic.titleId}`,
    description: topic.whyNowId,
    path: `/topik/${topic.slug}`,
    items: cards.map((p) => ({
      name: `${p.code} — ${p.titleId}`,
      url: `/program/${p.slug}`,
      description: p.taglineId,
    })),
  });

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, itemListJsonLd]} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Regulasi & Topik 2027", href: "/regulasi" },
              { label: `Prioritas #0${topic.no}` },
            ]}
          />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-3.5 py-1 text-xs font-bold text-[#E5C88A]">
            <Flame className="h-3.5 w-3.5" /> Future-Ready Banking 2027 · Prioritas #0{topic.no}
          </span>
          <h1 className="mt-3 max-w-4xl text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
            {topic.titleId}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {topic.whyNowId}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rti-card p-5">
                <h2 className="font-sans text-sm font-bold text-[var(--royal)]">
                  Why It Matters bagi Bank
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {topic.whyClientId}
                </p>
              </div>
              <div className="rti-card p-5">
                <h2 className="font-sans text-sm font-bold text-[var(--teal)]">Deliverable Utama</h2>
                <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                  {topic.deliverables.map((d, i) => (
                    <li key={i}>✓ {d}</li>
                  ))}
                </ul>
              </div>
              {topic.competencies.length > 0 && (
                <div className="rti-card p-5">
                  <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">
                    Kompetensi Prioritas
                  </h2>
                  <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                    {topic.competencies.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              )}
              {topic.impact.length > 0 && (
                <div className="rti-card p-5">
                  <h2 className="font-sans text-sm font-bold text-[var(--gold-ink)]">
                    Indikator Dampak Bisnis
                  </h2>
                  <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                    {topic.impact.map((imp, i) => (
                      <li key={i}>• {imp}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Official FRB Priority Sub-Programs Table */}
            {priorityGroup && priorityGroup.priorityPrograms.length > 0 && (
              <div className="rti-card overflow-hidden">
                <div className="border-b border-[var(--border-subtle)] bg-[#0B1F3A] px-5 py-3.5 text-white">
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#E2C78E]">
                    PROGRAM PRIORITAS 2027 ({priorityGroup.priorityPrograms.length} TOPIK)
                  </p>
                  <h2 className="mt-0.5 font-sans text-base font-bold text-white">
                    Daftar Modul Future-Ready Banking — Topik 0{topic.no}
                  </h2>
                </div>
                <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                    <thead className="bg-[var(--surface-muted)] text-[var(--text-secondary)]">
                      <tr>
                        <th className="px-4 py-2.5 font-bold">Kode FRB</th>
                        <th className="px-4 py-2.5 font-bold">Program Prioritas</th>
                        <th className="px-4 py-2.5 font-bold">Level</th>
                        <th className="px-4 py-2.5 text-center font-bold">Hari</th>
                        <th className="px-4 py-2.5 font-bold">Program Inti</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {priorityGroup.priorityPrograms.map((fp) => {
                        const coreSlug = coreSlugByCode.get(fp.coreProgramCode);
                        return (
                          <tr key={fp.code} className="hover:bg-[var(--surface)]/60">
                            <td className="px-4 py-2.5 font-mono font-bold text-[var(--gold-ink)]">
                              {fp.code}
                            </td>
                            <td className="px-4 py-2.5 font-semibold text-[var(--text-primary)]">
                              {fp.title}
                            </td>
                            <td className="px-4 py-2.5">
                              <LevelBadge level={fp.level as CompetencyLevel} />
                            </td>
                            <td className="px-4 py-2.5 text-center font-mono">{fp.days}</td>
                            <td className="px-4 py-2.5">
                              {coreSlug ? (
                                <Link
                                  href={`/program/${coreSlug}`}
                                  className="inline-flex items-center gap-1 font-mono font-bold text-[var(--royal)] hover:underline"
                                >
                                  {fp.coreProgramCode}
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              ) : (
                                <span className="font-mono text-[var(--text-secondary)]">
                                  {fp.coreProgramCode}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {topic.regulations.length > 0 && (
              <div className="rti-card p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="inline-flex items-center gap-1.5 font-sans text-sm font-bold text-[var(--text-primary)]">
                    <ShieldCheck className="h-4 w-4 text-[var(--teal)]" /> Rujukan Regulasi &amp; Standar
                  </h2>
                  <Link href="/regulasi" className="text-xs font-bold text-[var(--royal)] hover:underline">
                    Lihat Peta 30 Regulasi →
                  </Link>
                </div>
                <div className="mt-3 space-y-2.5">
                  {topic.regulations.map(({ regulation }) => (
                    <div key={regulation.id} className="rounded-xl bg-[var(--surface-muted)] p-3 text-xs">
                      <p className="font-bold text-[var(--text-primary)]">
                        {regulation.title}
                      </p>
                      <p className="mt-1 text-[var(--text-secondary)]">
                        Status: {regulation.regStatus}
                        {regulation.notes ? ` · ${regulation.notes}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                Program Inti Terkait di Katalog 2027 ({cards.length})
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {cards.map((p) => (
                  <ProgramCard key={p.id} program={p} />
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rti-card h-fit p-5">
              <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">
                8 Prioritas Strategis 2027
              </h2>
              <ul className="mt-3 space-y-1.5 text-xs">
                {allTopics.map((ht) => (
                  <li key={ht.slug}>
                    <Link
                      href={`/topik/${ht.slug}`}
                      className={`block rounded-lg px-3 py-2 font-medium ${
                        ht.slug === topic.slug
                          ? "bg-[var(--royal)]/12 font-bold text-[var(--royal)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                      }`}
                    >
                      0{ht.no} · {ht.titleId}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rti-card bg-[#0B1F3A] p-5 text-white">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#E2C78E]">
                DOKUMEN PENDAMPING
              </p>
              <h3 className="mt-1 font-sans text-sm font-bold">
                Referensi Regulasi &amp; Dinamika Bisnis 2027
              </h3>
              <p className="mt-1.5 text-xs text-white/75">
                Pelajari Radar Regulasi 2027 dan indikator kinerja perbankan OJK/BI/BPS selengkapnya.
              </p>
              <Link
                href="/regulasi"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#E2C78E] hover:underline"
              >
                Buka Halaman Referensi Regulasi →
              </Link>
            </div>
          </aside>
        </div>

        <ContextualLeadCta
          eyebrow={`PRIORITAS STRATEGIS #0${topic.no}`}
          title={`Siapkan Tim Anda Menghadapi Agenda ${topic.titleId}`}
          description="Dapatkan rancangan program in-house & workshop implementasi yang selaras dengan ketentuan OJK/BI serta target RBB bank Anda."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin mendiskusikan program pelatihan untuk Hot Topic 2027: ${topic.titleId}.`}
        />
      </section>
    </div>
  );
}
