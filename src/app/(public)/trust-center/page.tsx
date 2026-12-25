import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteSettings } from "@/lib/cms/settings";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Trust Center & Vendor Due Diligence Training Perbankan",
  description: "Informasi tata kelola mutu, kurasi trainer, perlindungan data, dan dokumen pengadaan untuk HRD serta procurement bank.",
  canonicalPath: "/trust-center",
});

const sections = [
  { title: "Kualifikasi associate trainer", text: "Tinjau standar kompetensi dan proses kurasi fasilitator. Profil kandidat diberikan kepada klien sesuai kebutuhan dan izin publikasi.", href: "/trainer", label: "Lihat standar trainer" },
  { title: "Kurikulum & hasil pembelajaran", text: "Tinjau silabus program, metode pembelajaran dan keluaran yang direncanakan. Ruang lingkup akhir mengikuti penawaran yang disepakati.", href: "/program", label: "Lihat katalog program" },
  { title: "Dokumen pengadaan", text: "Akses dokumen katalog yang tersedia dan ajukan permintaan dokumen legalitas, profil kandidat, atau referensi melalui tim konsultasi.", href: "/dokumen", label: "Lihat dokumen" },
  { title: "Pelindungan data pribadi", text: "Pelajari kebijakan pemrosesan data untuk konsultasi dan layanan, termasuk kanal kontak dan hak subjek data.", href: "/privasi", label: "Baca kebijakan privasi" },
  { title: "Mutu dan koreksi konten", text: "Lihat sumber yang kami pakai, alur peninjauan artikel, serta cara melaporkan isi yang keliru atau mengirim pengaduan.", href: "/kebijakan-editorial", label: "Baca kebijakan editorial" },
  { title: "Identitas penyelenggara", text: "Tinjau informasi perusahaan dan hubungi kanal resmi untuk konfirmasi administrasi vendor.", href: "/tentang", label: "Tentang RTI Institute" },
  { title: "Penawaran resmi & persetujuan", text: "Sampaikan kebutuhan, anggaran, dan persyaratan procurement untuk mendapatkan ruang lingkup dan penawaran yang dapat ditinjau institusi.", href: "/tna?tab=rfq", label: "Ajukan RFQ resmi" },
];

export default async function TrustCenterPage() {
  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  return (
    <div>
      <JsonLd
        data={buildBreadcrumbJsonLd(resolveSiteUrl(settings), [{ name: "Beranda", path: "/" }, { name: "Trust Center", path: "/trust-center" }])}
        nonce={requestHeaders.get("x-nonce") ?? undefined}
      />
      <section className="rti-page-aura py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Trust Center" }]} />
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--royal)]">HRD & Procurement</p>
      <h1 className="mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">Trust Center</h1>
      <p className="mt-4 max-w-3xl leading-relaxed text-[var(--text-secondary)]">Informasi untuk membantu institusi melakukan due diligence sebelum memilih mitra pembelajaran. Identitas trainer, testimoni, logo dan referensi klien hanya boleh dipublikasikan setelah verifikasi dan persetujuan yang sesuai.</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((item) => (
          <article key={item.href} className="rti-card flex flex-col p-6">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{item.title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">{item.text}</p>
            <Link href={item.href} className="mt-5 text-sm font-semibold text-[var(--royal)] underline">{item.label}</Link>
          </article>
        ))}
      </div>
      <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-6">
        <h2 className="text-xl font-bold">Membutuhkan bukti atau dokumen tambahan?</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">Sampaikan kebutuhan verifikasi institusi Anda. Ketersediaan dan hak pengungkapan dokumen akan dikonfirmasi oleh tim RTI Institute.</p>
        <Link href="/kontak#quick-inquiry" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#0B1F3A] px-5 text-sm font-bold text-white dark:bg-[#D4B474] dark:text-[#071528]">Hubungi tim konsultasi</Link>
      </div>
      </div>
    </div>
  );
}
