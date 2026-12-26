import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import { NextAcademyFaqChat } from "@/components/next-academy/FaqChat";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteSettings } from "@/lib/cms/settings";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, MapPin, ShieldCheck, GraduationCap, Laptop, MessageCircle, CheckCircle2 } from "lucide-react";
import { PillLink } from "@/components/home/FluidHome";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { NEXT_ACADEMY_PROGRAM as program } from "@/lib/leads/next-academy";

export const metadata: Metadata = buildPageMetadata({
  title: "NeXT Academy – Pelatihan Cybersecurity Jogja 2027",
  description: "NeXT Academy Basic 1, RTI Institute × UAD TC. Rencana kelas Februari 2027 di Yogyakarta, hybrid. Pendaftaran dibuka sekarang, kuota terbatas.",
  canonicalPath: "/next-academy",
  keywords: ["NeXT Academy", "pelatihan cybersecurity Jogja", "pelatihan keamanan siber pemula", "UAD TC"],
});

const container = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const registrationUrl = "https://cams.rtiinstitute.id/next-academy/register";
const topics = [
  { icon: ShieldCheck, title: "Fondasi keamanan siber", text: "Pahami dasar keamanan informasi, risiko digital, dan cara melindungi data secara bertanggung jawab." },
  { icon: Laptop, title: "Belajar dengan praktik", text: "Latih pemahaman Anda melalui praktik dan simulasi di lingkungan belajar yang aman dan terkendali." },
  { icon: GraduationCap, title: "Persiapan pengembangan karier", text: "Siapkan dasar pengetahuan untuk belajar keamanan siber lebih lanjut." },
];

const learningFacts = [
  { icon: CalendarDays, title: "Rencana kelas", value: program.period },
  { icon: MapPin, title: "Lokasi & metode", value: "Yogyakarta · Hybrid" },
  { icon: Clock3, title: "Durasi", value: program.duration },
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
      <div className={`${container} pb-3 pt-4`}><Breadcrumbs items={[{ label: "NeXT Academy" }]} /></div>

      <section aria-labelledby="next-hero-heading" className="fx-hero text-white">
        <div className={`${container} grid items-center gap-8 pb-14 pt-10 sm:gap-10 sm:py-16 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16 lg:py-24`}>
          <div className="relative z-10">
            <p className="flex items-center gap-3 text-sm font-semibold text-[#E2C78E]">
              <span aria-hidden="true" className="fx-hex flex w-7 shrink-0 items-center justify-center bg-[#E2C78E] text-[#0B1F3A]"><ShieldCheck className="h-4 w-4" /></span>
              RTI Institute × UAD TC · Yogyakarta
            </p>
            <h1 id="next-hero-heading" className="mt-5 max-w-[16ch] font-editorial text-[clamp(2.6rem,1.7rem+3.8vw,4.8rem)] font-semibold leading-[1.02] tracking-tight">
              NeXT <span className="text-[#E2C78E]">Cybersecurity</span> Academy
            </h1>
            <h2 className="mt-5 text-xl font-semibold text-white sm:text-2xl">Basic 1 · Dasar Keamanan Siber</h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">Ingin mulai belajar keamanan siber? Program ini cocok untuk mahasiswa, lulusan baru, profesional, dan siapa saja yang ingin memahami dasarnya.</p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200">Kelas direncanakan mulai Februari 2027. Tanggal pasti, biaya, dan pelaksanaan final akan dikonfirmasi penyelenggara.</p>
            <p className="mt-5 flex items-center gap-2 text-sm font-bold text-[#E2C78E] sm:text-base"><CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" /> Pendaftaran dibuka sekarang · Kuota terbatas</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <PillLink href={registrationUrl} tone="gold" external>Daftar sekarang <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></PillLink>
              <PillLink href="#faq-next-academy" tone="outlineLight"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Tanya tentang kelas</PillLink>
            </div>
            <a href="#jadwal" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#E2C78E] underline-offset-4 hover:underline focus-visible:outline-white">Lihat jadwal <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
          </div>
          <div className="relative min-w-0 pr-2 sm:pr-5">
            <div aria-hidden="true" className="absolute -right-1 -top-3 h-24 w-24 rounded-tr-[3.5rem] border-r-2 border-t-2 border-[#E2C78E]/60 sm:h-36 sm:w-36" />
            <div className="fx-photo relative aspect-[5/4] sm:aspect-[16/9] lg:aspect-[5/4]">
              <Image src="/brand/cat-cyber-digital.jpg" alt="Ilustrasi aktivitas profesional di bidang keamanan digital" fill priority sizes="(min-width: 1024px) 44vw, (min-width: 640px) 86vw, 92vw" className="object-cover" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0B1F3A]/70 to-transparent" />
            </div>
            <div className="absolute -bottom-4 left-3 flex max-w-[calc(100%-2.5rem)] items-center gap-3 rounded-full bg-[#E2C78E] py-2.5 pl-3 pr-5 text-[#0B1F3A] shadow-lg sm:left-7">
              <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 text-sm font-bold">Yogyakarta · Hybrid</span>
            </div>
            <span aria-hidden="true" className="fx-hex pointer-events-none absolute -bottom-7 right-0 hidden w-12 bg-[#E2C78E]/20 sm:block" />
          </div>
        </div>
      </section>

      <section id="jadwal" aria-labelledby="jadwal-heading" className={`${container} scroll-mt-24 pb-10 pt-10 sm:pb-14 sm:pt-14`}>
        <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-12">
          <div>
            <h2 id="jadwal-heading" className="fx-heading">Rencana angkatan perdana</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">Rencana 8 sesi Sabtu–Minggu. Lokasi detail, biaya dan kurikulum final menyusul. Pra-pendaftaran tidak menjamin kursi dan tidak memerlukan pembayaran.</p>
          </div>
          <dl className="grid gap-0 border-y border-[var(--border-subtle)] sm:grid-cols-3">
            {learningFacts.map(({ icon: Icon, title, value }) => (
              <div key={title} className="flex min-w-0 items-start gap-3 border-b border-[var(--border-subtle)] py-4 last:border-b-0 sm:flex-col sm:border-b-0 sm:border-r sm:px-4 sm:py-5 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-[var(--gold-ink)]" aria-hidden="true" />
                <div className="min-w-0"><dt className="text-sm text-[var(--text-secondary)]">{title}</dt><dd className="mt-1 break-words text-base font-bold leading-snug text-[var(--text-primary)] sm:text-lg">{value}</dd></div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="materi" aria-labelledby="next-learning-heading" className="scroll-mt-24 bg-[var(--paper)]">
        <div className={`${container} grid gap-8 py-12 sm:py-16 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16`}>
          <div>
            <h2 id="next-learning-heading" className="fx-heading max-w-[18ch]">Apa yang akan Anda pelajari?</h2>
            <p className="mt-3 max-w-md leading-relaxed text-[var(--text-secondary)]">Berikut gambaran materinya. Silabus lengkap akan disampaikan saat pembukaan resmi.</p>
          </div>
          <div className="space-y-1">
            {topics.map(({ icon: Icon, title, text }) => (
              <article key={title} className="fx-row flex items-start gap-4 py-5 sm:gap-6 sm:py-6">
                <span className="fx-hex flex w-14 shrink-0 items-center justify-center bg-[#E2C78E] text-[#0B1F3A] sm:w-16" aria-hidden="true"><Icon className="h-7 w-7" /></span>
                <div className="min-w-0"><h3 className="font-editorial text-xl font-semibold leading-snug text-[var(--text-primary)] sm:text-2xl">{title}</h3><p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">{text}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="faq-next-academy" aria-labelledby="next-faq-heading" className={`${container} scroll-mt-24 py-12 sm:py-20`}>
        <NextAcademyFaqChat />
      </section>

      <section id="pendaftaran" aria-labelledby="next-register-heading" className={`${container} scroll-mt-24 pb-12 sm:pb-20`}>
        <div className="rti-hex-grid relative overflow-hidden rounded-[2rem] rounded-tr-[5rem] text-white sm:rounded-[3rem] sm:rounded-tr-[8rem]">
          <div className="relative grid items-center gap-6 p-6 sm:gap-10 sm:p-10 lg:grid-cols-[1fr_auto] lg:p-14">
            <div>
              <h2 id="next-register-heading" className="font-editorial text-3xl font-semibold leading-tight text-white sm:text-4xl">Pendaftaran awal peserta</h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-slate-200">Pendaftaran awal untuk rencana kelas Februari 2027 sudah dibuka dengan kuota terbatas. Isi formulir resmi CAMSRTI, lalu tim kami akan menghubungi Anda untuk mengonfirmasi ketentuan angkatan perdana. Belum ada biaya pendaftaran awal dan pengisian formulir belum menjamin kursi.</p>
              <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-slate-200"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#E2C78E]" aria-hidden="true" /> Formulir untuk calon peserta berusia 18 tahun ke atas. Data Anda diisi langsung di CAMSRTI, bukan melalui halaman promosi ini.</p>
            </div>
            <div className="flex min-w-0 flex-col items-start gap-3">
              <p className="font-semibold text-[#E2C78E]">Pendaftaran satu pintu · Kuota terbatas</p>
              <PillLink href={registrationUrl} tone="gold" external>Daftar sekarang melalui CAMSRTI <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" /></PillLink>
            </div>
          </div>
        </div>
        <div aria-labelledby="cams-portal-heading" className="mt-7 flex flex-col gap-2 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <div>
            <h2 id="cams-portal-heading" className="font-editorial text-xl font-semibold text-[var(--text-primary)]">Portal Akademik CAMSRTI</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">Jelajahi ekosistem pembelajaran dan layanan akademik RTI CyberAcademy. Pendaftaran awal NeXT dilakukan hanya melalui formulir khusus CAMSRTI.</p>
          </div>
          <div className="shrink-0"><PillLink href="https://cams.rtiinstitute.id/" tone="outline" external>Buka portal CAMSRTI <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></PillLink></div>
        </div>
      </section>
    </>
  );
}
