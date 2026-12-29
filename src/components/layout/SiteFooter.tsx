import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/cms/settings";
import { LEARNING_PORTAL_URL } from "@/lib/site-links";
import { buildWhatsAppUrl, formatWhatsAppNumber } from "@/lib/utils";

const CATALOG_LINKS = [
  { label: "Training Perbankan", href: "/training-perbankan" },
  { label: "Pelatihan LJK", href: "/training-lembaga-jasa-keuangan" },
  { label: "In-House Training Bank", href: "/in-house-training-perbankan" },
  { label: "Katalog Program 2027", href: "/program" },
  { label: "Program Flagship", href: "/flagship" },
  { label: "Kalender Pelatihan 2027", href: "/kalender" },
  { label: "Learning Pathway & Matriks", href: "/pathway" },
];

const SERVICE_LINKS = [
  { label: "HRD Training Planner", href: "/hrd-planner" },
  { label: "Solusi HRD & CorpU Bank", href: "/solusi-hrd-bank" },
  { label: "Annual Learning Partnership", href: "/layanan/annual-learning-partnership" },
  { label: "Consulting & Advisory", href: "/layanan/consulting-advisory" },
  { label: "Harga & Paket", href: "/harga" },
  { label: "Formulir TNA & RFQ Resmi", href: "/tna" },
  { label: "Insight & Resource Center", href: "/insight" },
  { label: "Studi Kasus Industri", href: "/studi-kasus" },
  { label: "Standar Associate Trainer", href: "/trainer" },
  { label: "Trust Center & Due Diligence", href: "/trust-center" },
];

export async function SiteFooter({ settings }: { settings: SiteSettings }) {
  const phoneDisplay = formatWhatsAppNumber(settings.contact.whatsappNumber);
  const emailDisplay = settings.contact.email || "learning@rtiinstitute.id";
  const addressDisplay =
    settings.contact.address &&
    settings.contact.address.trim() !== "" &&
    settings.contact.address.trim() !== "Jakarta, Indonesia"
      ? settings.contact.address
      : "Graha Mustika Ratu Lt. 7, Jl. Jend. Gatot Subroto Kav. 74–75, Jakarta Selatan";

  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    `Halo Tim ${settings.brand.name}, saya ingin berkonsultasi mengenai program training perbankan.`
  );

  return (
    <footer className="bg-white pb-28 text-[#0F2342] lg:pb-8 dark:border-white/10 dark:bg-[#091527] dark:text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand Identity + Direct Lead CTA */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3.5">
              <Image
                src={settings.brand.logoUrl || "/brand/rti-emblem.png"}
                alt={`Logo ${settings.brand.name}`}
                width={50}
                height={50}
                className="h-12 w-12 shrink-0 object-contain"
              />
              <div className="leading-tight">
                <p className="font-sans text-xl font-extrabold tracking-tight text-[#0F2342] dark:text-white">
                  {settings.brand.name}
                </p>
                <p className="mt-0.5 font-sans text-[10.5px] font-semibold tracking-[0.03em] text-[#4B5B73] dark:text-slate-300">
                  People &bull; Competency &bull; Performance
                </p>
              </div>
            </Link>

            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#4B5B73] dark:text-slate-300">
              {settings.brand.positioning} ({settings.brand.legalName}). Kami menyediakan program pelatihan spesialis, materi berbasis regulasi OJK &amp; BI, serta kemitraan belajar tahunan bagi bank dan lembaga jasa keuangan di Indonesia.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/tna?tab=rfq"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B1F3A] px-4 text-xs font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
              >
                Ajukan Penawaran (RFQ)
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#0F766E]/35 bg-[#0F766E]/10 px-3.5 text-xs font-bold text-[#0F766E] transition hover:bg-[#0F766E] hover:text-white dark:text-[#5EEAD4]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Column 2: Katalog & Program */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-extrabold text-[#0F2342] dark:text-white">
              Katalog 2027
            </h3>
            <ul className="mt-3 space-y-0.5 text-[13px] font-medium text-[#334663] dark:text-slate-300">
              {CATALOG_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-9 items-center gap-2 transition hover:text-[var(--gold-ink)]"
                  >
                    <span aria-hidden="true" className="text-[10px] text-[#0F2342] dark:text-[#D4A039]">
                      &#9656;
                    </span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Layanan & Kemitraan */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-extrabold text-[#0F2342] dark:text-white">
              Layanan &amp; Kemitraan
            </h3>
            <ul className="mt-3 space-y-0.5 text-[13px] font-medium text-[#334663] dark:text-slate-300">
              {SERVICE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-9 items-center gap-2 transition hover:text-[var(--gold-ink)]"
                  >
                    <span aria-hidden="true" className="text-[10px] text-[#0F2342] dark:text-[#D4A039]">
                      &#9656;
                    </span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Kontak & Alamat Resmi (NAP Consistency for Local SEO) */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-extrabold text-[#0F2342] dark:text-white">
              Kontak dan konsultasi
            </h3>
            <address className="mt-3.5 not-italic">
              <ul className="space-y-2.5 text-[13px] text-[#334663] dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2342] dark:text-[#E5B853]" />
                  <span>{addressDisplay}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#0F2342] dark:text-[#E5B853]" />
                  <a
                    href={`mailto:${emailDisplay}`}
                    className="transition hover:text-[var(--gold-ink)]"
                  >
                    {emailDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#0F2342] dark:text-[#E5B853]" />
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#0F2342] transition hover:text-[var(--gold-ink)] dark:text-white"
                  >
                    {phoneDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-[#0F2342] dark:text-[#E5B853]" />
                  <span>{settings.contact.operatingHours}</span>
                </li>
              </ul>
            </address>
          </div>
        </div>

        {/* Clean subtle copyright hairline */}
        <div className="mt-10 flex flex-col gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {settings.brand.name} ({settings.brand.legalName}). Seluruh hak cipta dilindungi.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 [&_a]:inline-flex [&_a]:min-h-9 [&_a]:items-center">
            <a href={LEARNING_PORTAL_URL} className="hover:text-[#0F2342] dark:hover:text-white">
              Portal Belajar
            </a>
            <Link href="/dokumen" className="hover:text-[#0F2342] dark:hover:text-white">
              Unduh Katalog
            </Link>
            <Link href="/regulasi" className="hover:text-[#0F2342] dark:hover:text-white">
              Regulasi OJK &amp; BI
            </Link>
            <Link href="/tentang" className="hover:text-[#0F2342] dark:hover:text-white">
              Tentang Kami
            </Link>
            <Link href="/kontak" className="hover:text-[#0F2342] dark:hover:text-white">
              Konsultasi
            </Link>
            <Link href="/privasi" className="hover:text-[#0F2342] dark:hover:text-white">
              Kebijakan Privasi (UU PDP)
            </Link>
            <Link href="/kebijakan-editorial" className="hover:text-[#0F2342] dark:hover:text-white">
              Kebijakan Editorial
            </Link>
            <a href="/sitemap.xml" className="hover:text-[#0F2342] dark:hover:text-white">
              Sitemap
            </a>
            <Link href="/terms" className="hover:text-[#0F2342] dark:hover:text-white">
              Syarat &amp; Ketentuan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
