import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { FileText } from "lucide-react";
import { getSiteSettings } from "@/lib/cms/settings";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Syarat & Ketentuan Layanan Institusi",
  description:
    "Ketentuan penggunaan situs katalog, estimasi tarif awal, pengajuan penawaran (RFQ/TNA), hak kekayaan intelektual materi, dan kepatuhan privasi RTI Institute.",
  canonicalPath: "/terms",
});

export default async function TermsPage() {
  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Syarat & Ketentuan", path: "/terms" },
  ]);

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd} nonce={nonce} />
      <section className="rti-page-aura py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Syarat & Ketentuan" }]} />
        <div className="flex items-center gap-2 text-[var(--royal)]">
          <FileText className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Ketentuan Layanan · {settings.brand.legalName}
          </span>
        </div>
        <h1 className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
          Syarat &amp; Ketentuan Layanan
        </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-7 text-sm leading-relaxed text-[var(--text-secondary)]">
          <section>
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              1. Ruang Lingkup Informasi Katalog
            </h2>
            <p className="mt-1.5">
              Seluruh informasi program pelatihan, silabus ringkas, jadwal indikatif, dan rujukan
              regulasi pada situs {settings.brand.name} disusun sebagai referensi perencanaan
              pengembangan SDM institusi jasa keuangan. Materi program dimutakhirkan sebelum
              pelaksanaan sesuai perkembangan regulasi terkini.
            </p>
          </section>

          <section>
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              2. Estimasi Investasi &amp; Penawaran Resmi
            </h2>
            <p className="mt-1.5">
              {settings.pricing.disclaimerText} Pengajuan melalui HRD Training Planner, TNA Form,
              atau formulir RFQ merupakan permintaan penawaran (inquiry) dan belum merupakan kontrak
              mengikat sebelum diterbitkannya proposal resmi serta persetujuan tertulis kedua belah
              pihak. Masa berlaku penawaran resmi standar adalah {settings.pricing.quoteValidDays} hari
              kalender.
            </p>
          </section>

          <section>
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              3. Batasan Evaluasi &amp; Deliverable
            </h2>
            <p className="mt-1.5">
              Template kerja, contoh kertas kerja, dan studi kasus yang diberikan dalam pelatihan
              bersifat materi edukatif yang perlu disesuaikan dengan kebijakan, profil risiko, dan
              prosedur internal masing-masing bank. RTI Institute memisahkan sasaran pembelajaran
              dari target bisnis internal klien dan tidak memberikan jaminan peningkatan kinerja
              finansial tertentu.
            </p>
          </section>

          <section>
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              4. Hak Kekayaan Intelektual &amp; Kerahasiaan
            </h2>
            <p className="mt-1.5">
              Seluruh struktur katalog, modul, slide deck, dan workbook merupakan milik{" "}
              {settings.brand.name} ({settings.brand.legalName}) kecuali dinyatakan lain secara
              tertulis. Informasi internal yang dibagikan klien selama proses TNA dan pelaksanaan
              in-house training dijaga kerahasiaannya.
            </p>
          </section>

          <section>
            <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
              5. Pelindungan Data Pribadi
            </h2>
            <p className="mt-1.5">
              Pemrosesan data pribadi pengajuan klien tunduk pada{" "}
              <Link href="/privasi" className="font-semibold text-[var(--royal)] underline">
                Kebijakan Privasi (UU No. 27/2022)
              </Link>
              . Untuk pertanyaan mengenai ketentuan layanan, hubungi{" "}
              <a
                href={`mailto:${settings.contact.email}`}
                className="font-semibold text-[var(--royal)] underline"
              >
                {settings.contact.email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
