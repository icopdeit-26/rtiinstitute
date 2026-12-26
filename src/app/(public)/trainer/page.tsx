import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, Award, CheckCircle2, ClipboardList, ShieldCheck, UserPlus, Users } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta } from "@/components/seo/SeoLeadSection";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { getTrainerDirectory } from "@/lib/trainers/directory";

export const metadata: Metadata = buildPageMetadata({
  title: "Standar Kualifikasi Trainer Perbankan",
  description:
    "Standar kualifikasi fasilitator & associate trainer praktisi perbankan RTI Institute per 12 Academy, proses kurasi sebelum kelas, dan permintaan resmi profil/CV trainer.",
  canonicalPath: "/trainer",
  keywords: [
    "trainer pelatihan perbankan",
    "fasilitator training bank",
    "associate trainer perbankan",
    "praktisi perbankan RTI Institute",
  ],
});

const VETTING_STEPS = [
  {
    no: "01",
    title: "Kesesuaian Domain & Segmen Bank",
    desc: "Pemilihan praktisi senior yang memiliki rekam jejak langsung sesuai bidang (Kredit, GRC, Audit, Treasury, TI/Cyber, Syariah, atau Leadership) dan segmen klien.",
  },
  {
    no: "02",
    title: "Kalibrasi Silabus 25 Elemen & Studi Kasus",
    desc: "Penyelarasan materi ajar, latihan praktik, dan rujukan regulasi OJK/BI terkini bersama tim kurikulum RTI Institute sebelum pelaksanaan kelas.",
  },
  {
    no: "03",
    title: "Tinjauan Profil & CV oleh HRD Klien",
    desc: "Profil dan CV kandidat trainer diserahkan secara resmi kepada HRD/User Division bank untuk persetujuan sebelum penugasan (tanpa publikasi identitas tanpa izin tertulis).",
  },
  {
    no: "04",
    title: "Evaluasi Mutu Fasilitasi Berkelanjutan",
    desc: "Setiap sesi dievaluasi secara objektif oleh peserta (Kirkpatrick Level 1–2) guna menjaga konsistensi kualitas pengajaran dan relevansi praktik.",
  },
];

export default async function TrainerStandardsPage() {
  const [academies, settings, requestHeaders, { trainers, registrationOpen }] = await Promise.all([
    prisma.academy.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: {
        code: true,
        slug: true,
        nameId: true,
        shortName: true,
        colorHex: true,
        trainerQual: true,
      },
    }),
    getSiteSettings(),
    headers(),
    getTrainerDirectory(),
  ]);

  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Standar Associate Trainer", path: "/trainer" },
  ]);

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd} nonce={nonce} />

      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Standar Associate Trainer" }]} />
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2C78E]">
              <Users className="h-3.5 w-3.5" /> Associate Trainer Governance &amp; Qualification Standards
            </span>
            <h1 className="mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
              Standar Kualifikasi Associate Trainer &amp; Praktisi Perbankan
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              RTI Institute menjaga integritas data dan privasi mitra: identitas serta CV lengkap
              associate trainer hanya dibagikan secara resmi pada proses proposal/pengadaan dengan
              persetujuan tertulis. Di bawah ini adalah standar kualifikasi objektif yang kami
              terapkan pada seluruh {academies.length} Academy.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/tna?tab=rfq"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0B1F3A] px-5 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                <ClipboardList className="h-4 w-4" />
                Minta Profil &amp; Opsi CV Trainer (RFQ)
              </Link>
              {registrationOpen && (
                <Link
                  href="/trainer/daftar"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--card-bg)] px-5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
                >
                  <UserPlus className="h-4 w-4" />
                  Daftar sebagai Associate Trainer
                </Link>
              )}
              <Link
                href="/tentang"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--card-bg)] px-5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
              >
                Pelajari Metodologi &amp; Tata Kelola RTI
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* 4-Step Vetting Process */}
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--gold-ink)]">
            PROSES KURASI FASILITATOR
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            4 Tahap Penjaminan Mutu &amp; Pemilihan Trainer untuk Klien Bank
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {VETTING_STEPS.map((st) => (
              <div key={st.no} className="rti-card p-5">
                <span className="inline-flex h-7 w-9 items-center justify-center rounded bg-[#0B1F3A] font-mono text-xs font-bold text-[#E2C78E]">
                  {st.no}
                </span>
                <h3 className="mt-3 font-sans text-sm font-bold text-[var(--text-primary)]">
                  {st.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {trainers.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Profil Trainer</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">Ditampilkan dengan persetujuan setiap trainer.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {trainers.map((trainer) => (
                <article key={trainer.slug} id={trainer.slug} className="rti-card scroll-mt-24 p-5">
                  <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">{trainer.name}</h3>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{trainer.headline}</p>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {trainer.experience.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  {trainer.credentials.length > 0 && (
                    <p className="mt-3 text-xs text-[var(--text-primary)]">Sertifikasi: {trainer.credentials.join(", ")}</p>
                  )}
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">
                    Bidang: {academies.filter(({ code }) => trainer.academyCodes.includes(code)).map(({ shortName }) => shortName).join(", ")}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Qualification Standards per 12 Academies (live from DB) */}
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--royal)]">
            <Award className="h-4 w-4" /> Standar Kualifikasi per Academy
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Kriteria Kompetensi Trainer pada {academies.length} Academy RTI Institute
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {academies.map((ac) => (
              <div key={ac.code} className="rti-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded px-2.5 py-0.5 font-mono text-[11px] font-bold text-white"
                      style={{ backgroundColor: ac.colorHex }}
                    >
                      {ac.code}
                    </span>
                    <Link
                      href={`/academy/${ac.slug}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--royal)] hover:underline"
                    >
                      Lihat Academy <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <h3 className="mt-3 font-sans text-sm font-bold text-[var(--text-primary)]">
                    {ac.nameId}
                  </h3>
                  <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                    <span>{ac.trainerQual}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rti-card flex items-start gap-3 bg-[var(--surface)] p-5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
          <div>
            <p className="font-bold text-[var(--text-primary)]">
              Kebijakan Verifikasi Profil &amp; Integritas Publikasi
            </p>
            <p className="mt-1">
              Sesuai prinsip tata kelola RTI Institute, kami tidak mempublikasikan profil fiktif atau
              mencantumkan nama/logo institusi tanpa persetujuan tertulis. Opsi kandidat trainer
              beserta ringkasan pengalaman yang relevan disertakan pada dokumen proposal resmi untuk
              kebutuhan verifikasi HRD &amp; Procurement bank Anda.
            </p>
          </div>
        </div>

        <ContextualLeadCta
          eyebrow="REQUEST PROFIL & OPSI TRAINER"
          title="Membutuhkan Opsi CV Trainer Praktisi untuk Proses Pengadaan Bank?"
          description="Sampaikan topik pelatihan, level peserta, dan jadwal indikatif. Tim RTI Institute menyiapkan rekomendasi opsi trainer beserta silabus 25 elemen."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={`Halo Tim ${settings.brand.name}, kami ingin meminta opsi profil & kualifikasi trainer untuk kebutuhan pelatihan bank kami.`}
          primaryHref="/tna?tab=rfq"
          primaryLabel="Ajukan Permintaan Profil Trainer"
          secondaryHref="/hrd-planner"
          secondaryLabel="Buka HRD Training Planner"
        />
      </section>
    </div>
  );
}
