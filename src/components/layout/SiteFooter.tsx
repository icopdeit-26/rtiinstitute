import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/cms/settings";
import { buildWhatsAppUrl } from "@/lib/utils";

export async function SiteFooter({ settings }: { settings: SiteSettings }) {
  const phoneDisplay = settings.contact.consultationPhoneDisplay || "0811 1143 989";
  const emailDisplay =
    settings.contact.email && settings.contact.email !== "consultation@rtiinstitute.id"
      ? settings.contact.email
      : "learning@rtiinstitute.id";
  const hasCustomAddress =
    settings.contact.address &&
    settings.contact.address.trim() !== "" &&
    settings.contact.address.trim() !== "Jakarta, Indonesia";

  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    `Halo Tim ${settings.brand.name}, saya ingin berkonsultasi mengenai program training perbankan.`
  );

  return (
    <footer className="border-t border-slate-200/80 bg-white pb-24 text-[#0F2342] lg:pb-8 dark:border-white/10 dark:bg-[#091527] dark:text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand Identity */}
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
          </div>

          {/* Column 2: Tautan Cepat */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-extrabold text-[#0F2342] dark:text-white">
              Tautan Cepat
            </h3>
            <ul className="mt-3.5 space-y-2 text-[13px] font-medium text-[#334663] dark:text-slate-300">
              <li>
                <Link
                  href="/program"
                  className="inline-flex items-center gap-2 transition hover:text-[#C89635]"
                >
                  <span aria-hidden="true" className="text-[10px] text-[#0F2342] dark:text-[#D4A039]">
                    &#9656;
                  </span>
                  Program Training
                </Link>
              </li>
              <li>
                <Link
                  href="/tna"
                  className="inline-flex items-center gap-2 transition hover:text-[#C89635]"
                >
                  <span aria-hidden="true" className="text-[10px] text-[#0F2342] dark:text-[#D4A039]">
                    &#9656;
                  </span>
                  Layanan Konsultasi
                </Link>
              </li>
              <li>
                <Link
                  href="/tentang"
                  className="inline-flex items-center gap-2 transition hover:text-[#C89635]"
                >
                  <span aria-hidden="true" className="text-[10px] text-[#0F2342] dark:text-[#D4A039]">
                    &#9656;
                  </span>
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link
                  href="/regulasi"
                  className="inline-flex items-center gap-2 transition hover:text-[#C89635]"
                >
                  <span aria-hidden="true" className="text-[10px] text-[#0F2342] dark:text-[#D4A039]">
                    &#9656;
                  </span>
                  Insight &amp; Artikel
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Alamat */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-extrabold text-[#0F2342] dark:text-white">
              Alamat
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#334663] dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2342] dark:text-[#E5B853]" />
                {hasCustomAddress ? (
                  <span>{settings.contact.address}</span>
                ) : (
                  <span>
                    Graha Mustika Ratu Lt. 7, Jl. Jend. Gatot Subroto Kav. 74–75, Jakarta Selatan
                  </span>
                )}
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#0F2342] dark:text-[#E5B853]" />
                <a
                  href={`mailto:${emailDisplay}`}
                  className="transition hover:text-[#C89635]"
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
                  className="font-bold text-[#0F2342] transition hover:text-[#C89635] dark:text-white"
                >
                  {phoneDisplay}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Ikuti Kami */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-extrabold text-[#0F2342] dark:text-white">
              Ikuti Kami
            </h3>
            <div className="mt-4 flex items-center gap-3.5">
              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn RTI Institute"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F2342] text-white transition hover:bg-[#C89635] dark:bg-white/15"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C21.65 8.65 22 11.2 22 14.52V21h-4v-5.74c0-1.37-.03-3.13-1.91-3.13-1.91 0-2.2 1.49-2.2 3.03V21h-4V9Z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube RTI Institute"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F2342] text-white transition hover:bg-[#C89635] dark:bg-white/15"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram RTI Institute"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F2342] text-white transition hover:bg-[#C89635] dark:bg-white/15"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4a3.9 3.9 0 0 1-1.4-.9 3.9 3.9 0 0 1-.9-1.4c-.2-.4-.4-1.1-.4-2.2-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4 1.3-.1 1.6-.1 4.9-.1Zm0 3.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4Zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Clean subtle copyright hairline */}
        <div className="mt-10 flex flex-col gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {settings.brand.name}. Seluruh hak cipta dilindungi.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/dokumen" className="hover:text-[#0F2342] dark:hover:text-white">
              Unduh Katalog
            </Link>
            <Link href="/privasi" className="hover:text-[#0F2342] dark:hover:text-white">
              Kebijakan Privasi (UU PDP)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
