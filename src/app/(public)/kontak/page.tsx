import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Clock, ClipboardList, Download, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/cms/settings";
import { getServerLocale } from "@/lib/i18n/locale";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { QuickInquiry } from "@/components/shared/QuickInquiry";
import { QrCodeSvg } from "@/components/shared/QrCodeSvg";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildContactPageJsonLd } from "@/lib/seo/structured-data";
import { INQUIRY_NEED_KEYS } from "@/lib/leads/inquiry-needs";
import { buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: "Kontak & Konsultasi Pelatihan Perbankan",
  description:
    "Hubungi tim Business & Training Consultation RTI Institute di Jakarta Selatan melalui WhatsApp resmi, email, atau jadwalkan diskusi TNA & proposal in-house training bank.",
  canonicalPath: "/kontak",
  keywords: [
    "kontak RTI Institute",
    "konsultasi training perbankan",
    "nomor WhatsApp RTI Institute",
    "alamat RTI Institute Jakarta Selatan",
  ],
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { topic, need } = await searchParams;
  const initialTopic = typeof topic === "string" ? topic.trim().slice(0, 220) : "";
  const initialNeed = INQUIRY_NEED_KEYS.find((key) => key === need);
  const [settings, locale, requestHeaders] = await Promise.all([
    getSiteSettings(),
    getServerLocale(),
    headers(),
  ]);
  const isEn = locale === "en";

  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    isEn
      ? `Hello ${settings.brand.name} Team, I would like to schedule a training consultation or request an official proposal.`
      : `Halo Tim ${settings.brand.name}, saya ingin menjadwalkan konsultasi pelatihan / meminta penawaran resmi.`
  );
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Beranda", path: "/" },
    { name: "Kontak & Konsultasi", path: "/kontak" },
  ]);
  const contactJsonLd = buildContactPageJsonLd(settings, siteUrl);

  return (
    <div>
      <JsonLd data={[breadcrumbJsonLd, contactJsonLd]} nonce={nonce} />
      <section className="border-b border-[var(--border-subtle)] py-12 rti-page-aura">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: isEn ? "Contact & Consultation" : "Kontak & Konsultasi" }]} />
          <span className="inline-flex rounded-full bg-[var(--teal)]/12 px-3 py-1 text-xs font-bold text-[var(--teal)]">
            {isEn
              ? `Response SLA < ${settings.system.leadSlaMinutes} Minutes (Business Hours)`
              : `SLA Respons < ${settings.system.leadSlaMinutes} Menit Jam Kerja`}
          </span>
          <h1 className="mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
            {isEn
              ? "Contact Our Business & Training Consultation Team"
              : "Hubungi Tim Business & Training Consultation"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isEn
              ? "Schedule a training needs discussion, in-house proposal, or annual learning partnership simulation with the RTI Institute advisory team."
              : "Jadwalkan diskusi kebutuhan pelatihan, in-house proposal, atau simulasi paket kemitraan tahunan bersama tim RTI Institute."}
          </p>
        </div>
      </section>

      <QuickInquiry isEn={isEn} defaultTopic={initialTopic} defaultNeed={initialNeed} source="contact" />
      <section id="konsultasi" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rti-card p-6 lg:col-span-7">
            <h2 className="font-sans text-xl font-bold text-[var(--text-primary)]">
              {isEn ? `Official Channels — ${settings.brand.name}` : `Saluran Resmi ${settings.brand.name}`}
            </h2>
            <div className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 text-[var(--royal)]" />
                <div>
                  <p className="font-bold text-[var(--text-primary)]">
                    Business &amp; Training Consultation
                  </p>
                  <a href={`tel:${settings.contact.consultationPhoneDisplay.replace(/[^\d+]/g, "")}`} className="text-[var(--text-secondary)] hover:underline">
                    {settings.contact.consultationPhoneDisplay}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-5 w-5 text-[var(--teal)]" />
                <div>
                  <p className="font-bold text-[var(--text-primary)]">
                    {isEn ? "Official WhatsApp" : "WhatsApp Resmi"}
                  </p>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--teal)] hover:underline"
                  >
                    {settings.contact.whatsappDisplay}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-[var(--royal)]" />
                <div>
                  <p className="font-bold text-[var(--text-primary)]">
                    {isEn ? "Official Email" : "Email Resmi"}
                  </p>
                  <a href={`mailto:${settings.contact.email}`} className="text-[var(--text-secondary)] hover:underline">
                    {settings.contact.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 text-[var(--gold)]" />
                <div>
                  <p className="font-bold text-[var(--text-primary)]">
                    {isEn ? "Operating Hours" : "Jam Operasional"}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    {isEn ? "Monday–Friday, 08:30–17:30 WIB" : settings.contact.operatingHours}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-[var(--royal)]" />
                <div>
                  <p className="font-bold text-[var(--text-primary)]">
                    {isEn ? "Address" : "Alamat"}
                  </p>
                  <p className="text-[var(--text-secondary)]">{settings.contact.address}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0F766E] px-6 text-sm font-semibold text-white transition hover:bg-[#0B5E58]"
              >
                <MessageCircle className="h-4 w-4" />
                {isEn ? "Chat on WhatsApp Now" : "Chat WhatsApp Sekarang"}
              </a>
              <Link
                href="/tna"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0B1F3A] px-5 text-sm font-semibold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                <ClipboardList className="h-4 w-4" />
                {isEn ? "TNA Form & RFQ 2027" : "Isi TNA Form / RFQ 2027"}
              </Link>
              <Link
                href="/dokumen"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[#0B1F3A]"
              >
                <Download className="h-4 w-4" />
                {isEn ? "Download 2027 Catalog" : "Unduh Katalog 2027"}
              </Link>
            </div>
          </div>

          <div className="rti-card flex flex-col items-center justify-center p-6 text-center lg:col-span-5">
            <h2 className="font-sans text-lg font-bold text-[var(--text-primary)]">
              {isEn ? "Scan QR for Quick Consultation" : "Pindai QR untuk Konsultasi Cepat"}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {isEn
                ? `Connect directly to our official WhatsApp desk or bookmark the ${settings.brand.websiteDomain} catalog.`
                : `Langsung terhubung ke WhatsApp resmi atau simpan tautan katalog ${settings.brand.websiteDomain}.`}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <QrCodeSvg
                value={waUrl}
                size={140}
                label={isEn ? "Official RTI WhatsApp" : "WhatsApp Resmi RTI"}
              />
              <QrCodeSvg value={siteUrl} size={140} label={settings.brand.websiteDomain} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
