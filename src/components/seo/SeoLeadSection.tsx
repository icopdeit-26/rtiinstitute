import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardList, HelpCircle, MessageCircle, Sparkles } from "lucide-react";
import type { FaqSchemaItem } from "@/lib/seo/structured-data";
import { buildWhatsAppUrl } from "@/lib/utils";

export function SeoFaqSection({
  eyebrow = "PERTANYAAN UMUM HRD, L&D & PROCUREMENT",
  title,
  subtitle,
  items,
  ctaHref = "/tna?tab=rfq",
  ctaLabel = "Ajukan Permintaan Penawaran (RFQ)",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: FaqSchemaItem[];
  ctaHref?: string;
  ctaLabel?: string;
}) {
  if (items.length === 0) return null;

  return (
    <section
      aria-label={title}
      className="border-t border-[var(--border-subtle)] bg-[var(--surface)]/75 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
              <HelpCircle className="h-3.5 w-3.5" /> {eyebrow}
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
          <Link
            href={ctaHref}
            className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg bg-[#0B1F3A] px-4 text-xs font-bold text-white transition hover:bg-[#1B4B8A] sm:self-auto dark:bg-[#D4B474] dark:text-[#071528]"
          >
            {ctaLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid gap-3.5 md:grid-cols-2">
          {items.map((faq, idx) => (
            <details
              key={idx}
              open={idx < 2}
              className="group rti-card p-5 open:border-[#1B4B8A]/35"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-sans text-sm font-bold text-[var(--text-primary)]">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] text-xs font-bold text-[var(--royal)] transition group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContextualLeadCta({
  eyebrow,
  title,
  description,
  whatsappNumber,
  whatsappMessage,
  primaryHref = "/tna?tab=rfq",
  primaryLabel = "Ajukan Proposal & Silabus (< 24 Jam)",
  secondaryHref = "/request-tema",
  secondaryLabel = "Request Tema Kustom",
}: {
  eyebrow: string;
  title: string;
  description: string;
  whatsappNumber: string;
  whatsappMessage: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  const waUrl = buildWhatsAppUrl(whatsappNumber, whatsappMessage);

  return (
    <div className="relative mt-12 overflow-hidden rounded-2xl border border-[#D4B474]/35 bg-gradient-to-r from-[#0B1F3A] via-[#122C54] to-[#0B1F3A] p-6 text-white shadow-lg sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#A8843E] via-[#E2C78E] to-[#A8843E]"
      />
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E2C78E]">
            <Sparkles className="h-3.5 w-3.5" /> {eyebrow}
          </span>
          <h2 className="mt-2 font-sans text-xl font-extrabold leading-snug text-white sm:text-2xl">
            {title}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-200/90 sm:text-sm">
            {description}
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[11.5px] text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#E2C78E]" />
              Silabus 25 elemen &amp; CV trainer praktisi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#E2C78E]" />
              In-House (25–30 peserta), Online, atau Hybrid
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#E2C78E]" />
              Diskon Multi-Batch 5–8% &amp; Partnership 6–21%
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2.5 lg:flex-col lg:items-stretch">
          <Link
            href={primaryHref}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#E2C78E] px-5 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-white"
          >
            <ClipboardList className="h-4 w-4" />
            {primaryLabel}
          </Link>
          <div className="flex flex-wrap gap-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-4 text-xs font-bold text-white transition hover:brightness-110"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Konsultan
            </a>
            <Link
              href={secondaryHref}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
