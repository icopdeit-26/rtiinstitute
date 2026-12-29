import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContextualLeadCta, SeoFaqSection } from "@/components/seo/SeoLeadSection";
import { getSiteSettings } from "@/lib/cms/settings";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
  type FaqSchemaItem,
} from "@/lib/seo/structured-data";

const PATH = "/training-lembaga-jasa-keuangan";
const TITLE = "Training Lembaga Jasa Keuangan (LJK)";
const DESCRIPTION = "Pelatihan SDM untuk perusahaan pembiayaan, asuransi, fintech dan LJK. Rancang program manajemen risiko, tata kelola, audit, kepatuhan dan keamanan siber.";

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  canonicalPath: PATH,
});

const segments = [
  { title: "Perusahaan pembiayaan (multifinance)", description: "Pendalaman analisis pembiayaan, kualitas portofolio, penagihan, manajemen risiko, pengendalian internal, dan pelindungan konsumen." },
  { title: "Perusahaan asuransi", description: "Penguatan tata kelola, manajemen risiko, audit internal, pengendalian pelaporan keuangan, pelindungan data, dan ketahanan operasional." },
  { title: "Fintech dan layanan keuangan digital", description: "Pengelolaan risiko teknologi, keamanan siber, privasi, pencegahan fraud, dan tata kelola sesuai model layanan serta perizinan masing-masing." },
  { title: "LJK lainnya", description: "Identifikasi kebutuhan kompetensi, peran pengawasan, proses bisnis, pengendalian, dan kepemimpinan yang relevan dengan jenis institusi." },
];

const themes = [
  { title: "Manajemen risiko & GRC", description: "Risk assessment, RCSA, indikator risiko, tata kelola, dan peran fungsi pengendalian.", href: "/pelatihan/manajemen-risiko-bank" },
  { title: "Audit internal & pengendalian", description: "Audit berbasis risiko, fraud risk, pengendalian internal, dan tindak lanjut hasil audit.", href: "/pelatihan/icofr" },
  { title: "Kepatuhan & pelindungan konsumen", description: "Pemetaan kewajiban yang relevan, APU PPT, budaya kepatuhan, dan pengelolaan pengaduan sesuai lingkup institusi.", href: "/pelatihan/apu-ppt" },
  { title: "Keamanan siber & data pribadi", description: "Cybersecurity awareness, pengelolaan risiko TI, pelindungan data pribadi, dan kesiapan insiden.", href: "/pelatihan/iso-27001" },
  { title: "Resiliensi & operasional", description: "Business continuity, risiko operasional, perbaikan proses, dan pengelolaan layanan.", href: "/pelatihan/iso-22301" },
  { title: "Leadership & pengembangan SDM", description: "Kurikulum berjenjang untuk staf, supervisor, manajer, dan pimpinan.", href: "/pathway" },
];

const faqs: FaqSchemaItem[] = [
  { question: "Apakah RTI Institute menyediakan training untuk LJK nonbank?", answer: "Ya. Kebutuhan pelatihan perusahaan pembiayaan, asuransi, fintech, dan LJK lain dapat dibahas melalui konsultasi. Topik, format, tingkat kompetensi, dan ruang lingkup disesuaikan dengan kebutuhan institusi." },
  { question: "Apakah materi pelatihan mengikuti ketentuan OJK?", answer: "Rujukan regulasi dipetakan berdasarkan jenis usaha dan ketentuan yang berlaku bagi institusi. Tim menyepakati ruang lingkup regulasi sebelum pelaksanaan; pelatihan bukan pengganti penilaian kepatuhan formal." },
  { question: "Apakah bisa mengadakan in-house training untuk tim kami?", answer: "Bisa. Diskusikan jumlah peserta, lokasi, target kompetensi, pilihan format on-site, online, atau hybrid serta kebutuhan studi kasus melalui formulir permintaan penawaran." },
  { question: "Bagaimana HRD mendapatkan silabus dan estimasi biaya?", answer: "Sampaikan jenis institusi, topik, jumlah peserta, target hasil, dan rencana waktu. Tim RTI Institute dapat membantu menyusun usulan silabus, profil trainer, format, dan estimasi biaya sebelum persetujuan." },
];

export default async function TrainingLjkPage() {
  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const schemas = [
    buildBreadcrumbJsonLd(siteUrl, [{ name: "Beranda", path: "/" }, { name: "Pelatihan LJK", path: PATH }]),
    buildServiceJsonLd({
      siteUrl,
      name: TITLE,
      description: DESCRIPTION,
      path: PATH,
      serviceType: "Pelatihan dan pengembangan kompetensi lembaga jasa keuangan",
      providerName: settings.brand.name,
      catalogItems: themes.map((theme) => theme.title),
    }),
    buildFaqJsonLd(faqs),
  ];

  const heading = "text-2xl font-bold text-[var(--text-primary)] sm:text-3xl";
  const body = "mt-2 text-sm leading-relaxed text-[var(--text-secondary)]";
  const link = "inline-flex min-h-11 items-center font-semibold text-[var(--royal)] hover:underline";
  return (
    <>
      <JsonLd data={schemas} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] rti-page-aura py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Pelatihan LJK" }]} />
          <div className="max-w-3xl">
            <h1 className="mt-4 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl">{TITLE}</h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              RTI Institute membantu perusahaan pembiayaan, asuransi, fintech, dan lembaga jasa keuangan
              (LJK) lainnya merancang pelatihan SDM sesuai proses bisnis, profil risiko, kebutuhan tim,
              dan ketentuan yang berlaku. Mulai dari pemetaan kebutuhan hingga evaluasi hasil belajar.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/tna?tab=rfq" className="inline-flex min-h-12 items-center rounded-full bg-[#0B1F3A] px-5 font-bold text-white hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]">Minta Proposal Pelatihan</Link>
              <Link href="/program" className="inline-flex min-h-12 items-center rounded-full border border-[var(--border-strong)] px-5 font-semibold text-[var(--text-primary)] hover:underline">Lihat Katalog Program</Link>
            </div>
            <p className={body}>Khusus bank umum, BPD, bank syariah, dan BPR/BPRS: <Link className="font-semibold underline" href="/training-perbankan">training perbankan</Link>.</p>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <section>
          <h2 className={heading}>Program sesuai jenis lembaga jasa keuangan</h2>
          <p className={body}>Contoh kebutuhan yang dapat dibahas saat menyusun silabus. Materi akhir mengikuti konteks masing-masing institusi, bukan kurikulum bank yang digunakan tanpa penyesuaian.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {segments.map((segment) => (
              <article key={segment.title} className="border-t border-[var(--border-strong)] py-5 pr-4">
                <h3 className="font-bold text-[var(--text-primary)]">{segment.title}</h3>
                <p className={body}>{segment.description}</p>
              </article>
            ))}
          </div>
        </section>
        <section>
          <h2 className={heading}>Topik pelatihan prioritas LJK</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {themes.map((theme) => (
              <article key={theme.title} className="border-t border-[var(--border-strong)] py-4">
                <h3 className="font-bold text-[var(--text-primary)]">{theme.title}</h3>
                <p className={body}>{theme.description}</p>
                <Link href={theme.href} className={link}>Jelajahi topik terkait →</Link>
              </article>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/program" className={link}>Telusuri katalog program →</Link>
            <Link href="/regulasi" className={link}>Jelajahi referensi regulasi →</Link>
          </div>
        </section>
        <section className="border-t border-[var(--border-subtle)] pt-8">
          <h2 className={heading}>Memilih provider training untuk institusi Anda</h2>
          <p className={body}>Sebelum memilih vendor pelatihan, cocokkan materi dengan kebutuhan unit kerja, cek profil trainer, pastikan keluaran yang diharapkan, dan sepakati cara evaluasi. HRD dan Procurement dapat menggunakan tahapan berikut.</p>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li><strong>Identifikasi kebutuhan:</strong> tentukan jenis institusi, fungsi kerja sasaran, kesenjangan kompetensi, dan prioritas risiko atau bisnis.</li>
            <li><strong>Sepakati kurikulum:</strong> tinjau silabus, kompetensi fasilitator, rujukan regulasi, studi kasus, dan format kelas.</li>
            <li><strong>Rencanakan pelaksanaan:</strong> sepakati jumlah peserta, durasi, jadwal, anggaran, serta perlindungan informasi internal.</li>
            <li><strong>Tentukan evaluasi:</strong> sepakati hasil belajar, bentuk kertas kerja, dan laporan yang diperlukan untuk tindak lanjut.</li>
          </ol>
          <div className="mt-3 flex flex-wrap gap-x-6">
            <Link href="/hrd-planner" className={link}>Rencanakan kebutuhan pelatihan →</Link>
            <Link href="/trainer" className={link}>Standar trainer →</Link>
            <Link href="/trust-center" className={link}>Informasi vendor &amp; Trust Center →</Link>
            <Link href="/dokumen" className={link}>Unduh dokumen katalog →</Link>
          </div>
        </section>
        <ContextualLeadCta
          eyebrow="KONSULTASI PELATIHAN INSTITUSI"
          title="Susun pelatihan sesuai kebutuhan LJK Anda"
          description="Ceritakan tantangan, target peserta, dan waktu pelaksanaan. Kami membantu Anda meninjau pilihan program, silabus, dan format pelatihan sebelum mengajukan penawaran."
          whatsappNumber={settings.contact.whatsappNumber}
          whatsappMessage={"Halo Tim " + settings.brand.name + ", kami ingin berkonsultasi mengenai pelatihan untuk lembaga jasa keuangan."}
          primaryHref="/tna?tab=rfq"
          primaryLabel="Ajukan Permintaan Penawaran"
        />
      </div>
      <SeoFaqSection title="Pertanyaan tentang pelatihan lembaga jasa keuangan" items={faqs} />
    </>
  );
}
