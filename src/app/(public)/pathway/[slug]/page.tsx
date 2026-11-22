import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { checkSlugRedirectOrNotFound } from "@/lib/seo/redirect";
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
  if (!pw) return { title: "Learning Pathway tidak ditemukan" };
  return { title: `Pathway: ${pw.nameId}`, description: pw.descriptionId, alternates: { canonical: `/pathway/${pw.slug}` } };
}

export default async function PathwayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [pathway, allPathways, { pricing }] = await Promise.all([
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
  ]);

  if (!pathway) {
    return await checkSlugRedirectOrNotFound(`/pathway/${slug}`);
  }
  const mode = await getPublicPriceMode(pricing);

  return (
    <div>
      <section
        className="py-12 text-white"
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
      </section>
    </div>
  );
}
