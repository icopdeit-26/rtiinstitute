import type { Metadata } from "next";
import { ClipboardCheck, Clock, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TnaRfqClient } from "@/components/catalog/TnaRfqClient";

export const metadata: Metadata = {
  alternates: { canonical: "/tna" },
  title: "TNA Form 2027 & Permintaan Penawaran (RFQ) — RTI Institute",
  description:
    "Isi Formulir Training Needs Analysis (TNA) 2027 per unit kerja atau ajukan Permintaan Penawaran Training (RFQ) resmi secara online maupun unduh template Word.",
};

export default async function TnaRfqPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const initialTab = sp.tab === "rfq" ? "rfq" : "tna";

  const [programs, flagships] = await Promise.all([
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
  ]);

  const catalogOptions = [
    ...flagships.map((f) => ({ code: f.code, title: f.titleId, level: f.level })),
    ...programs.map((p) => ({ code: p.code, title: p.titleId, level: p.level })),
  ];

  return (
    <div>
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
              <Clock className="h-4 w-4 text-[#A8843E]" /> Target Penawaran Resmi: 3 Hari Kerja
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#0F766E]" /> Terlindungi Kepatuhan UU PDP 27/2022
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <TnaRfqClient catalogOptions={catalogOptions} initialTab={initialTab} />
      </section>
    </div>
  );
}
