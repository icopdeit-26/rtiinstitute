import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpenCheck, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { findReviewer } from "@/data/experts";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { getPublishedInsightBySlug } from "@/data/insights-2027";
import { strategicPath } from "@/data/strategic-pages";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { programCodesForArticle, relatedArticles, strategicPagesForArticle } from "@/lib/seo/related";
import { buildArticleJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getPublishedInsightBySlug(slug);
  if (!article) {
    return {
      title: "Artikel tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata({
    title: article.seoTitle,
    description: article.seoDescription,
    canonicalPath: `/insight/${article.slug}`,
    type: "article",
    keywords: article.keywords,
  });
}

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getPublishedInsightBySlug(slug);
  if (!article) notFound();
  const reviewer = findReviewer(article.reviewedBy);

  const linkedCodes = programCodesForArticle(article.slug);
  const [relatedPrograms, settings, requestHeaders] = await Promise.all([
    prisma.program.findMany({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        ...(linkedCodes.length ? { code: { in: linkedCodes } } : { academy: { code: { in: article.relatedAcademyCodes } } }),
      },
      orderBy: [{ isFlagship: "desc" }, { popularityScore: "desc" }],
      take: 6,
      select: {
        code: true,
        slug: true,
        titleId: true,
        level: true,
        days: true,
        academy: { select: { shortName: true, code: true } },
      },
    }),
    getSiteSettings(),
    headers(),
  ]);

  const nextArticles = relatedArticles(article);
  const topicPages = strategicPagesForArticle(article.slug);

  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const schemas = [
    buildBreadcrumbJsonLd(siteUrl, [
      { name: "Beranda", path: "/" },
      { name: "Insight & Resource Center", path: "/insight" },
      { name: article.title, path: `/insight/${article.slug}` },
    ]),
    buildArticleJsonLd({
      siteUrl,
      slug: article.slug,
      title: article.title,
      description: article.seoDescription,
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt,
      section: article.pillarLabel,
      authorName: article.reviewer,
      reviewer: reviewer && { name: reviewer.name, description: reviewer.headline },
      publisherName: settings.brand.name,
      keywords: article.keywords,
    }),
  ];

  return (
    <div>
      <JsonLd data={schemas} nonce={nonce} />

      <section className="border-b border-[var(--border-subtle)] py-11 rti-page-aura">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Insight & Resource Center", href: "/insight" },
              { label: article.pillarLabel },
            ]}
          />
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-[#0B1F3A] px-3 py-1 font-bold text-[#E2C78E]">
              {article.pillarLabel}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5" /> {article.readingMinutes} menit baca
            </span>
            <span className="text-[var(--text-secondary)]">
              Diperbarui {article.updatedAt} · {article.reviewer}
              {reviewer && <> · Ditinjau oleh <strong className="font-semibold text-[var(--text-primary)]">{reviewer.name}</strong>, {reviewer.headline}</>}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {article.summary}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <article className="space-y-7 lg:col-span-8">
            {/* Key Takeaways Box */}
            <div className="rti-card border-[#A8843E]/40 bg-[var(--surface)] p-5">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
                POIN KUNCI UNTUK TIM HRD &amp; L&amp;D
              </p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--text-primary)]">
                {article.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Article Sections */}
            <div className="space-y-6">
              {article.sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="font-sans text-xl font-bold text-[var(--text-primary)]">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-sm leading-relaxed text-[var(--text-secondary)]"
                    >
                      {p}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-4 text-xs leading-relaxed text-[var(--text-primary)]">
                      {section.bullets.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8843E]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {/* Verified References */}
            <div className="rti-card p-5 text-xs">
              <p className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                <BookOpenCheck className="h-4 w-4 text-[#0F766E]" /> Rujukan &amp; Catatan Editorial
              </p>
              <ul className="mt-2.5 space-y-1 text-[var(--text-secondary)]">
                {article.references.map((ref, idx) => (
                  <li key={idx}>• {ref}</li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-secondary)]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                Artikel ini disusun sebagai referensi perencanaan SDM dan bukan nasihat hukum;
                ketentuan regulator dapat berubah sesuai pembaruan resmi OJK/BI.
              </p>
              <p className="mt-2 text-[11px] text-[var(--text-secondary)]">
                Menemukan kekeliruan?{" "}
                <Link href="/kebijakan-editorial#koreksi" className="font-semibold text-[var(--royal)] underline underline-offset-2">Baca kebijakan editorial dan cara mengirim koreksi</Link>.
              </p>
            </div>
          </article>

          {/* Right Sidebar: Related Catalog Programs & CTA */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rti-card bg-[#0B1F3A] p-5 text-white">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#E2C78E]">
                LANGKAH PRAKTIS
              </p>
              <h2 className="mt-1.5 font-sans text-base font-bold">
                Terapkan Panduan Ini di Institusi Anda
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-200/85">
                Gunakan HRD Training Planner atau ajukan permintaan proposal untuk mendapatkan silabus
                25 elemen yang sesuai profil risiko bank Anda.
              </p>
              <div className="mt-4 grid gap-2">
                <Link
                  href={article.ctaPath}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#E2C78E] px-4 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-white"
                >
                  {article.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/hrd-planner"
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  Buka HRD Training Planner
                </Link>
              </div>
            </div>

            {topicPages.length > 0 && (
              <div className="rti-card p-5">
                <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">Pelatihan dan Pendampingan Terkait</h2>
                <ul className="mt-3 space-y-3 text-xs">
                  {topicPages.map((page) => (
                    <li key={page.slug}>
                      <Link href={strategicPath(page)} className="font-semibold text-[var(--royal)] hover:underline">{page.label}</Link>
                      <p className="mt-0.5 text-[var(--text-secondary)]">{page.teaser}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedPrograms.length > 0 && (
              <div className="rti-card p-5">
                <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">
                  Program Katalog 2027 Terkait
                </h2>
                <ul className="mt-3 space-y-2 text-xs">
                  {relatedPrograms.map((p) => (
                    <li key={p.code}>
                      <Link
                        href={`/program/${p.slug}`}
                        className="block rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2.5 transition hover:border-[var(--royal)]"
                      >
                        <span className="font-mono text-[10.5px] font-bold text-[var(--royal)]">
                          {p.code} · {p.level}
                        </span>
                        <p className="mt-0.5 font-semibold text-[var(--text-primary)]">
                          {p.titleId}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rti-card p-5">
              <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">
                Artikel Terkait
              </h2>
              <ul className="mt-3 space-y-2 text-xs">
                {nextArticles.map((ra) => (
                  <li key={ra.slug}>
                    <Link
                      href={`/insight/${ra.slug}`}
                      className="block font-semibold text-[var(--text-secondary)] hover:text-[var(--royal)] hover:underline"
                    >
                      {ra.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <ContextualLeadCta
          eyebrow="KONSULTASI PROGRAM PERBANKAN"
          title="Diskusikan Kebutuhan Pelatihan & Proposal untuk Bank Anda"
          description="Tim konsultan RTI Institute menyiapkan rekomendasi program, kualifikasi trainer praktisi, dan estimasi investasi dengan target 3 hari kerja."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, saya membaca artikel "${article.title}" dan ingin berkonsultasi mengenai pelatihan terkait.`}
          primaryHref="/tna?tab=rfq"
          primaryLabel="Ajukan Proposal Resmi (RFQ)"
          secondaryHref="/hrd-planner"
          secondaryLabel="HRD Training Planner"
        />
      </section>
    </div>
  );
}
