import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MessageCircle } from "lucide-react";
import { PillLink } from "@/components/home/FluidHome";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { QuickInquiry } from "@/components/shared/QuickInquiry";
import { INSIGHT_ARTICLES_2027 } from "@/data/insights-2027";
import { getStrategicPage, getStrategicPageBySlug, strategicPath, type StrategicPage } from "@/data/strategic-pages";
import { getSiteSettings } from "@/lib/cms/settings";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildItemListJsonLd, buildServiceJsonLd } from "@/lib/seo/structured-data";
import { buildInterestMessage, buildWhatsAppUrl } from "@/lib/utils";

const CONTAINER = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const SECTION = `${CONTAINER} py-12 sm:py-16`;
const BODY = "text-base leading-relaxed text-[var(--text-secondary)]";
const TEXT_LINK = "font-semibold text-[#1B4B8A] underline-offset-4 hover:underline dark:text-[#E2C78E]";
const LEVEL_LABELS: Record<string, string> = { BASIC: "Basic", INTERMEDIATE: "Intermediate", ADVANCED: "Advanced", EXECUTIVE: "Executive" };
const PUBLISHED = { status: "PUBLISHED", deletedAt: null } as const;

export function strategicMetadata(section: StrategicPage["section"], slug: string): Metadata {
  const page = getStrategicPage(section, slug);
  if (!page) return { title: "Halaman tidak ditemukan", robots: { index: false, follow: false } };
  return buildPageMetadata({
    title: page.seoTitle,
    description: page.seoDescription,
    canonicalPath: strategicPath(page),
    keywords: page.keywords,
  });
}

/** Program, flagship, dan paket selalu dibaca dari katalog; kode yang tidak terbit otomatis hilang. */
async function loadCatalog(page: StrategicPage) {
  const [programs, flagship, offers] = await Promise.all([
    page.programCodes.length
      ? prisma.program.findMany({
          where: { ...PUBLISHED, code: { in: page.programCodes } },
          select: { code: true, slug: true, titleId: true, days: true, level: true, target: true, deliverables: true },
        })
      : [],
    page.flagshipCode
      ? prisma.flagship.findFirst({
          where: { ...PUBLISHED, code: page.flagshipCode },
          select: { slug: true, titleId: true, taglineId: true, durationLabel: true, format: true },
        })
      : null,
    page.slug === "consulting-advisory"
      ? prisma.consultBundle.findMany({ where: PUBLISHED, orderBy: { sortOrder: "asc" }, select: { slug: true, name: true, scope: true } })
          .then((rows) => rows.map((row) => ({ id: row.slug, name: row.name.replace(/^Training \+ /, ""), text: row.scope })))
      : page.slug === "annual-learning-partnership"
        ? prisma.partnershipPackage.findMany({ where: PUBLISHED, orderBy: { sortOrder: "asc" }, select: { slug: true, name: true, credits: true, inclusions: true } })
            .then((rows) => rows.map((row) => ({
              id: row.slug,
              name: row.name,
              text: row.credits > 0 ? `${row.credits} learning credits per tahun. ${row.inclusions[1] ?? ""}` : row.inclusions[0] ?? "",
            })))
        : [],
  ]);
  programs.sort((a, b) => page.programCodes.indexOf(a.code) - page.programCodes.indexOf(b.code));
  return { programs, flagship, offers };
}

function Points({ items, numbered = false }: { items: Array<{ title: string; text: string }>; numbered?: boolean }) {
  const List = numbered ? "ol" : "ul";
  return (
    <List>
      {items.map((item, index) => (
        <li key={item.title} className="fx-row grid gap-x-6 gap-y-1 py-5 sm:grid-cols-[2.5rem_1fr]">
          <span aria-hidden="true" className="hidden font-editorial text-2xl font-semibold leading-none text-[var(--gold-ink)] sm:block">
            {numbered ? index + 1 : <span className="fx-hex mt-1 block w-4 bg-[var(--gold)]" />}
          </span>
          <div>
            <h3 className="font-sans text-lg font-bold leading-snug text-[var(--text-primary)]">{item.title}</h3>
            <p className={`mt-1 max-w-2xl ${BODY}`}>{item.text}</p>
          </div>
        </li>
      ))}
    </List>
  );
}

export async function StrategicLandingPage({ section, slug }: { section: StrategicPage["section"]; slug: string }) {
  const page = getStrategicPage(section, slug);
  if (!page) notFound();
  const [{ programs, flagship, offers }, settings, requestHeaders] = await Promise.all([loadCatalog(page), getSiteSettings(), headers()]);

  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const path = strategicPath(page);
  const parent = section === "pelatihan"
    ? { label: "Training Perbankan", href: "/training-perbankan" }
    : { label: "Solusi Institusi", href: "/solusi-hrd-bank" };
  const insights = INSIGHT_ARTICLES_2027.filter((article) => article.status === "PUBLISHED" && page.insightSlugs.includes(article.slug));
  const related = page.related.flatMap((item) => getStrategicPageBySlug(item) ?? []);
  const whatsappUrl = buildWhatsAppUrl(settings.contact.whatsappNumber, buildInterestMessage(settings.brand.name, page.inquiryTopic));

  const schemas = [
    buildBreadcrumbJsonLd(siteUrl, [{ name: "Beranda", path: "/" }, { name: parent.label, path: parent.href }, { name: page.label, path }]),
    buildServiceJsonLd({
      siteUrl, path, name: page.h1, description: page.seoDescription, providerName: settings.brand.name,
      serviceType: section === "pelatihan" ? "Pelatihan perbankan dan jasa keuangan" : page.label,
      catalogItems: programs.map((program) => program.titleId),
    }),
    ...(programs.length ? [buildItemListJsonLd({
      siteUrl, path, name: `Program terkait ${page.label}`, description: page.seoDescription,
      items: programs.map((program) => ({ name: program.titleId, url: `/program/${program.slug}` })),
    })] : []),
    buildFaqJsonLd(page.faqs),
  ];

  return (
    <div>
      <JsonLd data={schemas} nonce={nonce} />

      <section className="rti-page-aura pb-14 pt-10 sm:pb-20 sm:pt-14">
        <div className={CONTAINER}>
          <Breadcrumbs items={[parent, { label: page.label }]} />
          <h1 className="font-semibold text-[var(--text-primary)]">{page.h1}</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">{page.lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <PillLink href="#quick-inquiry" tone="navy">{page.ctaLabel}</PillLink>
            <PillLink href={whatsappUrl} tone="outline" external>
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Tanya via WhatsApp
            </PillLink>
          </div>
        </div>
      </section>

      <section className={`${SECTION} grid gap-8 lg:grid-cols-12 lg:gap-16`}>
        <h2 className="fx-heading lg:col-span-4">{page.problemsTitle}</h2>
        <div className="lg:col-span-8"><Points items={page.problems} /></div>
      </section>

      <section className="bg-[var(--paper)]">
        <div className={`${SECTION} grid gap-8 lg:grid-cols-12 lg:gap-16`}>
          <div className="lg:col-span-4">
            <h2 className="fx-heading">{page.approachTitle}</h2>
            <p className="mt-5 font-semibold text-[var(--text-primary)]">Untuk siapa</p>
            <p className={`mt-1 ${BODY}`}>{page.audience}</p>
          </div>
          <div className="lg:col-span-8"><Points items={page.approach} numbered /></div>
        </div>
      </section>

      {programs.length > 0 && (
        <section className={SECTION}>
          <h2 className="fx-heading">Program dalam katalog</h2>
          <p className={`mt-3 max-w-2xl ${BODY}`}>Anda dapat memilih satu program atau menggabungkannya dalam satu rencana pelatihan.</p>
          <ul className="mt-6">
            {programs.map((program) => (
              <li key={program.code} className="fx-row">
                <Link href={`/program/${program.slug}`} className="group grid gap-x-8 gap-y-1.5 py-5 md:grid-cols-[1.3fr_1fr_auto] md:items-baseline">
                  <span className="text-lg font-bold leading-snug text-[var(--text-primary)] group-hover:underline">{program.titleId}</span>
                  <span className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {program.deliverables[0] ? `Hasil belajar: ${program.deliverables[0]}` : `Peserta: ${program.target}`}
                  </span>
                  <span className="text-sm font-semibold text-[var(--gold-ink)] md:text-right">
                    {Number(program.days).toLocaleString("id-ID")} hari, {LEVEL_LABELS[program.level] ?? program.level}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {flagship && (
            <div className="fx-panel mt-10 bg-[var(--surface-muted)] p-6 sm:p-10">
              <h3 className="max-w-2xl font-editorial text-2xl font-semibold leading-tight text-[var(--text-primary)]">{flagship.titleId}</h3>
              <p className={`mt-2 max-w-2xl ${BODY}`}>{flagship.taglineId}. {flagship.durationLabel}, {flagship.format.toLowerCase()}.</p>
              <Link href={`/flagship/${flagship.slug}`} className={`mt-4 inline-flex min-h-11 items-center gap-2 ${TEXT_LINK}`}>
                Lihat program unggulan <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      )}

      {offers.length > 0 && (
        <section className={SECTION}>
          <h2 className="fx-heading">{page.slug === "consulting-advisory" ? "Bentuk pendampingan" : "Pilihan paket"}</h2>
          <ul className="mt-6 grid gap-x-12 md:grid-cols-2">
            {offers.map((offer) => (
              <li key={offer.id} className="fx-row py-5">
                <h3 className="font-sans text-lg font-bold leading-snug text-[var(--text-primary)]">{offer.name}</h3>
                <p className={`mt-1 ${BODY}`}>{offer.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-[var(--paper)]">
        <div className={`${SECTION} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <h2 className="fx-heading">{page.references.some(({ url }) => url?.startsWith("/")) && section === "layanan" ? "Informasi sebelum konsultasi" : "Regulasi dan standar rujukan"}</h2>
            <ul className="mt-5">
              {page.references.map((reference) => (
                <li key={reference.name} className="fx-row py-4">
                  {reference.url ? (
                    reference.url.startsWith("/")
                      ? <Link href={reference.url} className={`inline-flex min-h-6 items-center ${TEXT_LINK}`}>{reference.name}</Link>
                      : <a href={reference.url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-6 items-center ${TEXT_LINK}`}>{reference.name}</a>
                  ) : <p className="font-semibold text-[var(--text-primary)]">{reference.name}</p>}
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{reference.note}</p>
                </li>
              ))}
            </ul>
            {(section === "pelatihan" || page.references.some(({ url }) => url?.startsWith("http"))) && (
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Pastikan versi terbaru ketentuan pada situs regulator sebelum mengambil keputusan kepatuhan.
              </p>
            )}
          </div>
          <div>
            <h2 className="fx-heading">Pertanyaan umum</h2>
            <div className="mt-5">
              {page.faqs.map((faq) => (
                <details key={faq.question} className="fx-row group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold text-[var(--text-primary)] [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span aria-hidden="true" className="text-2xl font-normal leading-none text-[var(--gold-ink)] group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-5 text-sm leading-relaxed text-[var(--text-secondary)]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <QuickInquiry source={`landing_${page.slug}`} defaultTopic={page.inquiryTopic} defaultNeed={page.need} heading={page.ctaLabel} />

      <section className={`${SECTION} grid gap-8 md:grid-cols-2 lg:gap-16`}>
        <div>
          <h2 className="fx-heading">Topik yang berkaitan</h2>
          <ul className="mt-4">
            {related.map((item) => (
              <li key={item.slug} className="fx-row">
                <Link href={strategicPath(item)} className="group block py-4">
                  <span className="font-semibold text-[var(--text-primary)] group-hover:underline">{item.label}</span>
                  <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">{item.teaser}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="fx-heading">Baca dan periksa lebih lanjut</h2>
          <ul className="mt-4">
            {insights.map((article) => (
              <li key={article.slug} className="fx-row">
                <Link href={`/insight/${article.slug}`} className="block py-4 font-semibold text-[var(--text-primary)] hover:underline">{article.title}</Link>
              </li>
            ))}
            <li className="fx-row"><Link href="/trainer" className="block py-4 font-semibold text-[var(--text-primary)] hover:underline">Standar kualifikasi trainer</Link></li>
            <li className="fx-row"><Link href="/trust-center" className="block py-4 font-semibold text-[var(--text-primary)] hover:underline">Trust Center untuk due diligence</Link></li>
          </ul>
        </div>
      </section>
    </div>
  );
}
