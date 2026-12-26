import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteSettings } from "@/lib/cms/settings";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { CalendarDays, Clock3, MapPin, ShieldCheck, GraduationCap, Laptop } from "lucide-react";
import { PillLink } from "@/components/home/FluidHome";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { NEXT_ACADEMY_PROGRAM as program } from "@/lib/leads/next-academy";

export const metadata: Metadata = buildPageMetadata({
  title: "NeXT Academy – Pelatihan Cybersecurity Jogja 2027",
  description: "NeXT Academy Basic 1, RTI Institute × UAD TC. Rencana pendaftaran Februari 2027, kelas dasar cybersecurity hybrid di Yogyakarta pada April.",
  canonicalPath: "/next-academy",
  keywords: ["NeXT Academy", "pelatihan cybersecurity Jogja", "pelatihan keamanan siber pemula", "UAD TC"],
});

const container = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const topics = [
  { icon: ShieldCheck, title: "Fondasi keamanan siber", text: "Kenali konsep keamanan informasi, risiko digital, dan praktik perlindungan yang bertanggung jawab." },
  { icon: Laptop, title: "Belajar dengan praktik", text: "Perkuat pemahaman teori melalui latihan dan simulasi dalam lingkungan belajar yang terkendali." },
  { icon: GraduationCap, title: "Persiapan pengembangan karier", text: "Bangun dasar untuk melanjutkan pengembangan kompetensi keamanan siber." },
];

export default async function NextAcademyPage() {
  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const breadcrumb = buildBreadcrumbJsonLd(resolveSiteUrl(settings), [
    { name: "Beranda", path: "/" },
    { name: "NeXT Academy", path: "/next-academy" },
  ]);
  return (
    <>
      <JsonLd data={breadcrumb} nonce={requestHeaders.get("x-nonce") ?? undefined} />
      <div className={`${container} pt-4`}><Breadcrumbs items={[{ label: "NeXT Academy" }]} /></div>
      <section className="fx-hero text-white">
        <div className={`${container} grid items-center gap-8 py-12 sm:py-20 md:grid-cols-2 lg:gap-16`}>
          <div>
            <p className="text-sm font-semibold tracking-wide text-[#E2C78E]">RTI Institute × UAD TC · Yogyakarta</p>
            <h1 className="mt-4 font-editorial text-[clamp(2.5rem,1.7rem+3vw,4.25rem)] font-semibold leading-[1.06]">NeXT Cybersecurity Academy</h1>
            <h2 className="mt-5 text-xl font-semibold text-[#E2C78E] sm:text-2xl">Basic 1 · Dasar Keamanan Siber</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">Mulai perjalanan Anda di dunia keamanan siber. Dirancang untuk mahasiswa, fresh graduate, profesional, dan pemula yang ingin membangun kompetensi dasar.</p>
            <p className="mt-4 text-sm text-slate-200">Pendaftaran resmi direncanakan Februari 2027. Tanggal, biaya, dan pelaksanaan final akan dikonfirmasi setelah persetujuan penyelenggara.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <PillLink href="https://cams.rtiinstitute.id/next-academy/register" tone="gold" external>Daftar minat sekarang</PillLink>
              <PillLink href="#jadwal" tone="outlineLight">Lihat jadwal</PillLink>
            </div>
          </div>
          <div className="fx-photo relative aspect-[5/4] overflow-hidden">
            <Image src="/brand/cat-cyber-digital.jpg" alt="Ilustrasi aktivitas profesional di bidang keamanan digital" fill priority sizes="(min-width: 768px) 48vw, 94vw" className="object-cover" />
          </div>
        </div>
      </section>
      <section id="jadwal" aria-labelledby="jadwal-heading" className={`${container} scroll-mt-24 py-12 sm:py-16`}>
        <h2 id="jadwal-heading" className="fx-heading">Rencana angkatan perdana</h2>
        <div className="mt-6 grid gap-6 border-y border-[var(--border-subtle)] py-7 sm:grid-cols-3">
          {[{ icon: CalendarDays, title: "Kelas", value: program.period }, { icon: MapPin, title: "Lokasi & metode", value: "Yogyakarta · Hybrid" }, { icon: Clock3, title: "Durasi", value: program.duration }].map(({ icon: Icon, title, value }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="mt-1 h-6 w-6 shrink-0 text-[var(--gold-ink)]" aria-hidden="true" />
              <div><p className="text-sm text-[var(--text-secondary)]">{title}</p><p className="mt-1 text-lg font-semibold text-[var(--text-primary)]">{value}</p></div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-[var(--text-secondary)]">Rencana 8 sesi Sabtu–Minggu. Lokasi detail, biaya dan kurikulum final menyusul. Pra-pendaftaran tidak menjamin kursi dan tidak memerlukan pembayaran.</p>
      </section>
      <section className={`${container} pb-14 sm:pb-20`}>
        <h2 className="fx-heading">Apa yang akan Anda kembangkan?</h2>
        <p className="mt-3 text-[var(--text-secondary)]">Gambaran fokus pembelajaran; rincian silabus akan diinformasikan saat pembukaan resmi.</p>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {topics.map(({ icon: Icon, title, text }) => (
            <article key={title} className="border-t border-[var(--border-subtle)] pt-5">
              <Icon className="h-8 w-8 text-[var(--gold-ink)]" aria-hidden="true" />
              <h3 className="mt-4 text-xl font-semibold text-[var(--text-primary)]">{title}</h3>
              <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="pendaftaran" className="scroll-mt-24 bg-[var(--surface-muted)]">
        <div className={`${container} grid gap-8 py-14 sm:py-20 lg:grid-cols-[1fr_1.5fr] lg:gap-12`}>
          <div>
            <h2 className="fx-heading">Pra-pendaftaran peserta</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-[var(--text-secondary)]">Daftar minat melalui portal akademik CAMSRTI agar tim kami dapat menginformasikan pembukaan resmi dan ketentuan angkatan perdana. Pendaftaran khusus NeXT Academy dilakukan satu pintu, tanpa komitmen pembelian.</p>
            <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">Formulir untuk calon peserta berusia 18 tahun ke atas. Data Anda diisi langsung di CAMSRTI, bukan melalui halaman promosi ini.</p>
          </div>
          <div className="fx-panel flex flex-col items-start justify-center gap-4 bg-[var(--card-bg)] p-5 sm:p-8"><h3 className="text-xl font-semibold text-[var(--text-primary)]">Pendaftaran resmi satu pintu</h3><p className="text-[var(--text-secondary)]">Isi formulir NeXT Basic 1 di CAMSRTI. Tim akan menindaklanjuti minat Anda melalui kontak yang diberikan.</p><PillLink href="https://cams.rtiinstitute.id/next-academy/register" tone="navy" external>Daftar minat melalui CAMSRTI</PillLink></div>
        </div>
      </section>
      <section aria-labelledby="cams-portal-heading" className={`${container} pt-12 sm:pt-16`}>
        <div className="fx-panel flex flex-col gap-5 bg-[var(--surface-muted)] p-6 sm:p-9 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="cams-portal-heading" className="fx-heading">Portal Akademik CAMSRTI</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-[var(--text-secondary)]">Jelajahi ekosistem pembelajaran dan layanan akademik RTI CyberAcademy. Pra-pendaftaran NeXT Basic 1 Jogja dilakukan hanya melalui formulir khusus CAMSRTI; jangan mengisi ulang formulir umum.</p>
          </div>
          <div className="shrink-0"><PillLink href="https://cams.rtiinstitute.id/" tone="navy" external>Buka portal CAMSRTI</PillLink></div>
        </div>
      </section>
      <section className={`${container} py-12 sm:py-16`}>
        <h2 className="fx-heading">Pertanyaan umum</h2>
        <div className="mt-5">
          {[
            ["Kapan kelasnya berlangsung?", "Pendaftaran resmi direncanakan mulai Februari 2027, sedangkan kelas Basic 1 direncanakan 3–25 April 2027. Jadwal masih menunggu konfirmasi penyelenggara."],
            ["Apakah perlu pengalaman cybersecurity?", "Program ini merupakan kelas dasar. Prasyarat dan perlengkapan belajar akan dikonfirmasi sebelum kelas."],
            ["Berapa biaya dan bagaimana pembayaran?", "Biaya resmi dan mekanisme pembayaran akan diinformasikan sesudah disetujui penyelenggara. Tidak ada pembayaran melalui formulir ini."],
            ["Apakah pra-pendaftaran menjamin kursi?", "Tidak. Tim akan menghubungi Anda untuk informasi dan proses pendaftaran resmi."],
          ].map(([question, answer]) => (
            <details key={question} className="fx-row">
              <summary className="cursor-pointer py-4 font-semibold text-[var(--text-primary)]">{question}</summary>
              <p className="pb-5 leading-relaxed text-[var(--text-secondary)]">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
