import type { Metadata } from "next";
import { headers } from "next/headers";
import { ShieldCheck } from "lucide-react";
import { getSiteSettings } from "@/lib/cms/settings";
import { getPublicFormRetentionDays } from "@/lib/config/runtime-environment";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PrivacyPreferencesButton } from "@/components/shared/PdpConsentBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Kebijakan Privasi dan Pelindungan Data (UU PDP)",
  description:
    "Informasi pemrosesan data pribadi, hak subjek data, retensi data, dan kontak Pejabat Pelindungan Data Pribadi (DPO) RTI Institute sesuai UU PDP.",
  canonicalPath: "/privasi",
});

export default async function PrivacyPage() {
  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Kebijakan Privasi (UU PDP)", path: "/privasi" },
  ]);
  const retentionDays = getPublicFormRetentionDays();

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd} nonce={nonce} />
      <section className="rti-page-aura py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Kebijakan Privasi (UU PDP)" }]} />
        <div className="flex items-center gap-2 text-[var(--teal)]">
          <ShieldCheck className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Versi Kebijakan {settings.pdp.policyVersion} · Kepatuhan UU No. 27 Tahun 2022
          </span>
        </div>
        <h1 className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
          Kebijakan Pelindungan Data Pribadi
        </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-7 text-sm leading-relaxed text-[var(--text-secondary)]">
          <section>
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              1. Tujuan &amp; Dasar Pemrosesan Data
            </h2>
            <p className="mt-1.5">
              {settings.brand.name} ({settings.brand.legalName}) menggunakan data pada formulir untuk menanggapi pengajuan Anda, termasuk permintaan estimasi harga, penawaran pelatihan, dan konsultasi kebutuhan kompetensi (TNA). Kami mencatat persetujuan untuk setiap pengajuan beserta versi kebijakan dan waktunya. Staf yang menangani pengajuan dapat menggunakan email atau WhatsApp yang Anda isi untuk menindaklanjuti permintaan.
            </p>
            <p className="mt-1.5">
              Persetujuan penggunaan data untuk menanggapi permintaan Anda terpisah dari pilihan cookie analitik dan pemasaran. Notifikasi kepada staf, melalui email, WhatsApp, atau layanan relay, hanya memuat nomor referensi dan jenis pengajuan.
            </p>
            <PrivacyPreferencesButton />
          </section>

          <section>
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              2. Hak Subjek Data Pribadi
            </h2>
            <p className="mt-1.5">
              Sesuai UU No. 27 Tahun 2022, Anda berhak untuk mengakses, memperbaiki, membatasi pemrosesan, menarik persetujuan (consent), serta meminta penghapusan data pribadi Anda melalui kontak DPO di bawah ini.
            </p>
          </section>

          <section>
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              3. Retensi &amp; Keamanan Data
            </h2>
            <p className="mt-1.5">
              Akses data pengajuan dibatasi berdasarkan peran staf. {retentionDays
                ? `Untuk pengajuan yang sudah ditutup, batas retensi dihitung ${retentionDays} hari sejak tanggal pengajuan. Pengajuan aktif ditinjau oleh tim yang menangani.`
                : "Data pengajuan disimpan selama diperlukan untuk menanggapi permintaan dan memenuhi kewajiban hukum."}
              {" "}Anda dapat meminta pencabutan persetujuan atau penghapusan melalui kontak DPO.
            </p>
          </section>

          <section id="associate-trainer" className="scroll-mt-24">
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              4. Data Associate Trainer
            </h2>
            <p className="mt-1.5">
              Data pendaftaran trainer, termasuk CV, kami pakai untuk seleksi, penugasan, dan pembayaran honor. Setelah trainer diterima, nama, bidang, dan kontaknya dikirim ke sistem internal kami, RTICORE. Kami tidak mengirimkan CV dan catatan pendaftaran ke sistem tersebut.
            </p>
            <p className="mt-1.5">
              Profil hanya tampil di situs dan dalam penawaran bila trainer memberi izin terpisah, dan izin itu dapat ditarik kapan saja. Bila data dihapus, catatan penugasan dan honor tetap kami simpan selama diwajibkan oleh ketentuan keuangan dan perpajakan.
            </p>
          </section>

          <section className="rounded-xl bg-[var(--surface-muted)] p-4">
            <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">
              Kontak Pejabat Pelindungan Data Pribadi (DPO)
            </h2>
            <p className="mt-1 text-xs">
              <strong>{settings.contact.dpoName}</strong> · Email:{" "}
              <a href={`mailto:${settings.contact.dpoEmail}`} className="font-semibold text-[var(--royal)] underline">
                {settings.contact.dpoEmail}
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
