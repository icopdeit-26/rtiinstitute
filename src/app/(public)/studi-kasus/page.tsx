import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { INDUSTRY_CASES, INDUSTRY_CASES_PATH, INDUSTRY_CASE_THEMES } from "@/data/industry-cases";
import { getSiteSettings } from "@/lib/cms/settings";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Studi Kasus Industri Perbankan",
  description:
    "Kasus nyata perbankan dari sumber publik: fraud, kredit, risiko, teknologi, dan strategi, lengkap dengan pelajaran, bahan diskusi, dan program pelatihan terkait.",
  canonicalPath: INDUSTRY_CASES_PATH,
});

const LABEL = "font-sans text-sm font-bold text-[var(--text-primary)]";
const TEXT = "text-sm leading-relaxed text-[var(--text-secondary)]";
const LINK = "font-semibold text-[var(--royal)] underline underline-offset-2";

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));

function Points({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className={LABEL}>{title}</h4>
      <ul className={`mt-1.5 list-disc space-y-1.5 pl-5 ${TEXT}`}>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

export default async function IndustryCasesPage() {
  const [programs, settings, requestHeaders] = await Promise.all([
    prisma.program.findMany({
      where: {
        status: "PUBLISHED", deletedAt: null, academy: { status: "PUBLISHED", deletedAt: null },
        code: { in: [...new Set(INDUSTRY_CASES.flatMap(({ programCodes }) => programCodes))] },
      },
      select: { code: true, slug: true, titleId: true },
    }),
    getSiteSettings(),
    headers(),
  ]);
  const byCode = new Map(programs.map((program) => [program.code, program]));

  return (
    <div>
      <JsonLd
        data={buildBreadcrumbJsonLd(resolveSiteUrl(settings), [{ name: "Beranda", path: "/" }, { name: "Studi Kasus Industri", path: INDUSTRY_CASES_PATH }])}
        nonce={requestHeaders.get("x-nonce") ?? undefined}
      />
      <section className="rti-page-aura py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Studi Kasus Industri" }]} />
          <h1 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">Studi kasus industri perbankan</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            {INDUSTRY_CASES.length} kejadian nyata sebagai bahan diskusi kelas. Faktanya berasal dari sumber publik yang ditautkan di setiap kasus, sedangkan pelajaran dan pertanyaannya disusun oleh {settings.brand.name}. Kasus ini bukan pekerjaan kami dan pihak yang disebut bukan berarti klien kami.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <nav aria-label="Daftar kasus" className="grid gap-6 sm:grid-cols-2">
          {INDUSTRY_CASE_THEMES.map((theme) => (
            <div key={theme.key}>
              <p className={LABEL}>{theme.title}</p>
              <ul className="mt-1.5 space-y-1 text-sm">
                {INDUSTRY_CASES.filter((item) => item.theme === theme.key).map((item) => (
                  <li key={item.slug}>
                    <a href={`#${item.slug}`} className="inline-flex min-h-6 items-center text-[var(--royal)] underline-offset-4 hover:underline">{item.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {INDUSTRY_CASE_THEMES.map((theme) => (
          <section key={theme.key} aria-labelledby={`tema-${theme.key}`}>
            <h2 id={`tema-${theme.key}`} className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">{theme.title}</h2>
            <div className="mt-5 space-y-5">
              {INDUSTRY_CASES.filter((item) => item.theme === theme.key).map((item) => (
                <article key={item.slug} id={item.slug} className="rti-card scroll-mt-24 space-y-4 p-6">
                  <div>
                    <h3 className="font-sans text-lg font-extrabold text-[var(--text-primary)]">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{item.place} · {item.period}</p>
                  </div>
                  <Points title="Yang terjadi" items={item.facts} />
                  <Points title="Yang dapat dipelajari" items={item.lessons} />
                  <Points title="Bahan diskusi" items={item.questions} />
                  <div>
                    <h4 className={LABEL}>Program terkait</h4>
                    <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      {item.programCodes.flatMap((code) => byCode.get(code) ?? []).map((program) => (
                        <li key={program.code}>
                          <Link href={`/program/${program.slug}`} className="inline-flex min-h-6 items-center text-[var(--royal)] underline-offset-4 hover:underline">{program.titleId} ({program.code})</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Sumber:{" "}
                    {item.sources.map((source, index) => (
                      <span key={source.url}>
                        {index > 0 && "; "}
                        <a href={source.url} target="_blank" rel="noopener noreferrer" className={LINK}>{source.label}</a>
                      </span>
                    ))}
                    . Diperiksa {formatDate(item.checkedOn)}.
                  </p>
                </article>
              ))}
            </div>
          </section>
        ))}

        <p className={TEXT}>
          Menemukan fakta yang keliru atau sudah berubah? Kirim sumber pembandingnya sesuai{" "}
          <Link href="/kebijakan-editorial#koreksi" className={LINK}>kebijakan koreksi</Link>.
        </p>

        <ContextualLeadCta
          eyebrow="KELAS BERBASIS KASUS"
          title="Bahas kasus yang relevan bagi tim Anda"
          description="Ceritakan kasus yang ingin dibahas dan unit kerja yang akan ikut. Kami membantu menyiapkan usulan program dan latihan."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami tertarik mengadakan pelatihan berbasis studi kasus industri.`}
          primaryHref="/tna?tab=rfq"
          primaryLabel="Ajukan Kebutuhan Pelatihan"
          secondaryHref="/program"
          secondaryLabel="Lihat Katalog Program"
        />
      </div>
    </div>
  );
}
