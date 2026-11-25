import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, FileCheck2, MessageCircle, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { getServerLocale } from "@/lib/i18n/locale";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CustomTopicRequestForm } from "@/components/catalog/CustomTopicRequestForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/seo/structured-data";
import { buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: "Request Tema Pelatihan Perbankan Kustom (Draft Silabus < 24 Jam)",
  description:
    "Ajukan kebutuhan tema pelatihan in-house khusus untuk bank & LJK Anda. Dapatkan draft silabus 25 elemen, kurasi trainer praktisi perbankan, dan estimasi awal dalam < 24 jam kerja.",
  canonicalPath: "/request-tema",
  keywords: [
    "request tema pelatihan bank",
    "custom in-house training perbankan",
    "kurikulum pelatihan bank khusus",
    "konsultan kurikulum perbankan",
  ],
});

export default async function CustomTopicRequestPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { topic } = await searchParams;
  const initialTopic = typeof topic === "string" ? topic.trim().slice(0, 220) : "";
  const [academies, settings, locale, requestHeaders] = await Promise.all([
    prisma.academy.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: { code: true, nameId: true, shortName: true },
    }),
    getSiteSettings(),
    getServerLocale(),
    headers(),
  ]);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Request Tema Kustom", path: "/request-tema" },
  ]);
  const serviceJsonLd = buildServiceJsonLd({
    siteUrl,
    name: "Desain Kurikulum & In-House Training Kustom Perbankan",
    description:
      "Penyusunan silabus 25 elemen, studi kasus khusus bank, dan opsi trainer praktisi dalam waktu kurang dari 24 jam kerja.",
    path: "/request-tema",
    serviceType: "Custom Banking Curriculum Design",
    providerName: settings.brand.name,
  });

  const isEn = locale === "en";
  const processSteps = isEn
    ? [
        { no: "01", title: "Receive Brief & TNA", desc: "Our curriculum advisors review your topic, target roles, and regulatory context." },
        { no: "02", title: "25-Element Draft Syllabus", desc: "Module structure, case studies, and deliverables delivered within < 24 business hours." },
        { no: "03", title: "Trainer Selection", desc: "Curated senior banking practitioner facilitators matched to your technical needs." },
        { no: "04", title: "Scope & Proposal Finalization", desc: "Official proposal aligned with scope, location, and delivery schedule." },
      ]
    : [
        { no: "01", title: "Terima Brief & TNA", desc: "Tim konsultan menelaah tema, target jabatan, dan konteks regulasi institusi Anda." },
        { no: "02", title: "Draft Silabus 25 Elemen", desc: "Rancangan modul, studi kasus, dan deliverables dikirim dalam < 24 jam kerja." },
        { no: "03", title: "Kurasi Opsi Trainer", desc: "Pemilihan fasilitator praktisi senior sesuai segmen dan kebutuhan teknis bank." },
        { no: "04", title: "Finalisasi Scope & Proposal", desc: "Penawaran resmi sesuai ruang lingkup, lokasi, dan jadwal pelaksanaan." },
      ];

  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    isEn
      ? `Hello ${settings.brand.name} Team, we would like to discuss a custom in-house training topic for our institution.`
      : `Halo Tim ${settings.brand.name}, kami ingin mendiskusikan permintaan tema pelatihan kustom (in-house) untuk institusi kami.`
  );

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, serviceJsonLd]} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-11 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: isEn ? "Request Custom Topic" : "Request Tema Pelatihan" }]} />
          <div className="inline-flex items-center gap-2.5">
            <span className="h-[2px] w-6 bg-[#A8843E]" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1B4B8A] dark:text-[#D4B474]">
              Custom Curriculum &amp; TNA Desk
            </span>
          </div>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl lg:text-[42px]">
            {isEn
              ? "Request a Custom Training Topic for Your Institution"
              : "Request Tema Pelatihan Khusus Institusi Anda"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isEn
              ? "Looking for a tailored syllabus outside our 306-program catalog or combining multiple RBB compliance themes? Share your team's objectives and we will craft a custom curriculum."
              : "Belum menemukan judul yang persis sama di Katalog 306 Program, atau ingin menggabungkan beberapa topik khusus RBB? Sampaikan kebutuhan tim Anda untuk kami rancangkan silabus kustom."}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs font-semibold text-[var(--text-primary)]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#A8843E]" />
              {isEn ? "Draft Syllabus < 24 Business Hours" : "Draft Silabus < 24 Jam Kerja"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="h-3.5 w-3.5 text-[#1B4B8A] dark:text-[#D4B474]" />
              {isEn ? "25-Element Curriculum Standard" : "Standar 25 Elemen Kurikulum"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
              {isEn ? "Tailored to Your Bank's Cases & Regulations" : "Kustomisasi Studi Kasus & Regulasi Bank"}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div id="custom-topic-form" className="scroll-mt-28 lg:col-span-8">
            <CustomTopicRequestForm key={initialTopic} academies={academies} initialTopic={initialTopic} />
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rti-card overflow-hidden">
              <div className="relative aspect-[16/10] w-full bg-[#0B1F3A]">
                <Image
                  src="/brand/banking-advisory.jpg"
                  alt={isEn ? "Custom banking curriculum design and workbooks" : "Penyusunan kurikulum kustom & workbook pelatihan RTI Institute"}
                  fill
                  sizes="(min-width: 1024px) 34vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/90 via-[#0B1F3A]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#E2C78E]">
                    CUSTOM CURRICULUM DESIGN
                  </span>
                  <p className="mt-0.5 text-sm font-bold">
                    {isEn
                      ? "Aligned with Your Risk Profile & Unit KPIs"
                      : "Disesuaikan Profil Risiko & Target Unit Kerja"}
                  </p>
                </div>
              </div>

              <div className="p-5">
                <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#A8843E]">
                  {isEn ? "CUSTOM CURRICULUM WORKFLOW" : "ALUR PENYUSUNAN TEMA KUSTOM"}
                </p>
                <ol className="mt-4 space-y-3.5">
                  {processSteps.map((st) => (
                    <li key={st.no} className="flex items-start gap-3">
                      <span className="flex h-6 w-7 shrink-0 items-center justify-center rounded bg-[#0B1F3A] font-mono text-[10px] font-bold text-[#E2C78E]">
                        {st.no}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[var(--text-primary)]">{st.title}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          {st.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="rti-card p-5">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#1B4B8A] dark:text-[#D4B474]">
                {isEn ? "PREFER A DIRECT DISCUSSION?" : "BUTUH DISKUSI LANGSUNG?"}
              </p>
              <h2 className="mt-1.5 font-sans text-sm font-bold text-[var(--text-primary)]">
                {isEn ? "Direct Consultation with Our Curriculum Team" : "Konsultasi Cepat dengan Tim Kurikulum"}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {isEn
                  ? "For urgent requirements or multi-batch rollouts across divisions, connect directly with our learning advisors."
                  : "Untuk kebutuhan mendesak atau permintaan multi-batch lintas divisi, hubungi konsultan kami secara langsung."}
              </p>
              <ul className="mt-3 space-y-1.5 text-[11.5px] text-[var(--text-secondary)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                  <span>
                    {isEn
                      ? `Response SLA < ${settings.system.leadSlaMinutes} minutes (business hours)`
                      : `SLA respons < ${settings.system.leadSlaMinutes} menit jam kerja`}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                  <span>
                    {isEn
                      ? "Annual Learning Partnership options available"
                      : "Tersedia opsi paket Annual Learning Partnership"}
                  </span>
                </li>
              </ul>

              <div className="mt-4 grid gap-2">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#0F766E]/30 bg-[#0F766E]/[0.06] px-4 text-xs font-semibold text-[#0F766E] transition hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  {isEn ? "Consult via WhatsApp" : "Konsultasi via WhatsApp"}
                </a>
                <Link
                  href="/program"
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
                >
                  {isEn ? "Browse 306 Reference Programs" : "Lihat Referensi 306 Program"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
