"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { INQUIRY_NEED_KEYS, INQUIRY_NEEDS, parseInquiryContact, type InquiryNeed } from "@/lib/leads/inquiry-needs";
import { formSubmissionAttempt, type FormSubmissionAttempt } from "@/lib/leads/submission-request";
import { dispatchAnalyticsEvent } from "@/lib/analytics/events";

const CONTACT_ERROR = {
  id: "Isi alamat email atau nomor WhatsApp yang benar, misalnya nama@bank.co.id atau 0812xxxxxxx.",
  en: "Enter a valid email address or WhatsApp number, for example name@bank.co.id or +62812xxxxxxx.",
};

/** Kontak awal yang ringkas. Kebutuhan pengadaan lengkap tetap melalui RFQ di /tna. */
export function QuickInquiry({
  isEn = false,
  defaultTopic = "",
  defaultNeed,
  source = "quick_inquiry",
  heading,
}: {
  isEn?: boolean;
  defaultTopic?: string;
  defaultNeed?: InquiryNeed;
  source?: string;
  heading?: string;
}) {
  const attempt = useRef<FormSubmissionAttempt | null>(null);
  const busy = useRef(false);
  const started = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [contactError, setContactError] = useState("");
  const [result, setResult] = useState<{ reference: string; via: "email" | "WhatsApp" } | null>(null);
  const labelClass = "block text-sm font-semibold text-[var(--text-primary)]";
  const fieldClass = "fx-field mt-1.5 font-normal";

  function markStarted() {
    if (started.current) return;
    started.current = true;
    dispatchAnalyticsEvent("start_inquiry", { source });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const contact = parseInquiryContact(text("contact"));
    if (!contact) {
      setContactError(isEn ? CONTACT_ERROR.en : CONTACT_ERROR.id);
      formElement.querySelector<HTMLInputElement>("[name=contact]")?.focus();
      return;
    }
    setContactError("");
    const need = text("need");
    const body = JSON.stringify({
      name: text("name"), organization: text("organization"), contact: text("contact"), need,
      ...(defaultTopic ? { topic: defaultTopic } : {}),
      ...(text("message") ? { message: text("message") } : {}),
      ...(text("website") ? { website: text("website") } : {}),
      source, pdpConsent: form.get("consent") === "on",
    });
    busy.current = true;
    setPending(true);
    setError("");
    try {
      attempt.current = formSubmissionAttempt(body, attempt.current);
      const response = await fetch("/api/requests/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
        body,
      });
      const data = await response.json();
      if (!response.ok || !data.ok || typeof data.referenceCode !== "string") {
        setError(isEn ? "We could not submit your request. Check your details and try again." : (data.error || "Permintaan belum terkirim. Silakan coba lagi."));
        return;
      }
      setResult({ reference: data.referenceCode, via: contact.email ? "email" : "WhatsApp" });
      attempt.current = null;
      dispatchAnalyticsEvent("consultation_request", { source, need });
      dispatchAnalyticsEvent("generate_lead", { source, lead_type: "inquiry" });
    } catch {
      setError(isEn ? "Connection error. Please try again." : "Koneksi terputus. Silakan coba lagi.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <section id="quick-inquiry" className="scroll-mt-24 bg-[var(--surface-muted)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-5">
          <h2 className="fx-heading">{heading ?? (isEn ? "Discuss your needs" : "Diskusikan kebutuhan Anda")}</h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            {isEn
              ? "Tell us how to reach you and what you need. Our team will follow up to discuss it. No purchase commitment."
              : "Ceritakan kebutuhan Anda dan cara kami menghubungi Anda. Tim kami siap membantu, tanpa kewajiban untuk membeli."}
          </p>
          <Link className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#1B4B8A] underline underline-offset-4 dark:text-[#E2C78E]" href="/tna?tab=rfq">
            {isEn ? "Ready for procurement? Open the formal RFQ" : "Sudah siap pengadaan? Isi RFQ resmi"}
          </Link>
        </div>
        <div className="lg:col-span-7">
          {result ? (
            <div role="status" className="fx-panel bg-[var(--card-bg)] p-6 text-[var(--text-primary)] sm:p-10">
              <p className="font-editorial text-2xl font-semibold">{isEn ? "Request received" : "Terima kasih, permintaan Anda sudah diterima"}</p>
              <p className="mt-3">{isEn ? "Reference number" : "Nomor referensi"}: <strong className="break-all">{result.reference}</strong></p>
              <p className="mt-2 text-[var(--text-secondary)]">
                {isEn ? `Our team will contact you by ${result.via}.` : `Tim kami akan menghubungi Anda melalui ${result.via} yang diberikan.`}
              </p>
            </div>
          ) : (
            <form className="grid gap-5 sm:grid-cols-2" onSubmit={submit} onFocus={markStarted} aria-busy={pending}>
              {defaultTopic && (
                <p className="text-sm text-[var(--text-secondary)] sm:col-span-2">
                  {isEn ? "Topic" : "Topik"}: <strong className="text-[var(--text-primary)]">{defaultTopic}</strong>
                </p>
              )}
              <label className={labelClass}>{isEn ? "Name" : "Nama"}<input className={fieldClass} name="name" autoComplete="name" required minLength={2} maxLength={120} /></label>
              <label className={labelClass}>{isEn ? "Institution" : "Institusi"}<input className={fieldClass} name="organization" autoComplete="organization" required minLength={2} maxLength={160} /></label>
              <div>
                <label className={labelClass} htmlFor="inquiry-contact">{isEn ? "Email or WhatsApp number" : "Email atau nomor WhatsApp"}</label>
                <input
                  id="inquiry-contact" className={fieldClass} name="contact" required maxLength={254} autoCapitalize="none" spellCheck={false}
                  aria-invalid={contactError ? true : undefined} aria-describedby={contactError ? "inquiry-contact-error" : undefined}
                />
                {contactError && <p id="inquiry-contact-error" role="alert" className="mt-1.5 text-sm text-red-700 dark:text-red-300">{contactError}</p>}
              </div>
              <label className={labelClass}>
                {isEn ? "What do you need?" : "Jenis kebutuhan"}
                <select className={fieldClass} name="need" required defaultValue={defaultNeed ?? ""}>
                  <option value="" disabled>{isEn ? "Choose one" : "Pilih salah satu"}</option>
                  {INQUIRY_NEED_KEYS.map((key) => <option key={key} value={key}>{INQUIRY_NEEDS[key][isEn ? "en" : "id"]}</option>)}
                </select>
              </label>
              <details className="sm:col-span-2">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-[#1B4B8A] dark:text-[#E2C78E]">
                  {isEn ? "Add a message (optional)" : "Tambahkan pesan (opsional)"}
                </summary>
                <label className={`${labelClass} mt-2`}>
                  {isEn ? "Message" : "Pesan"}
                  <textarea className={`${fieldClass} min-h-28 py-3`} name="message" maxLength={1000} rows={4} />
                </label>
              </details>
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
              </div>
              <label className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:col-span-2">
                <input type="checkbox" name="consent" required />
                <span>
                  {isEn ? "I consent to the processing of my data to respond to this inquiry, as described in the " : "Saya menyetujui pemrosesan data untuk menindaklanjuti permintaan ini sesuai "}
                  <Link className="underline" href="/privasi">{isEn ? "privacy policy" : "kebijakan privasi"}</Link>.
                </span>
              </label>
              {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300 sm:col-span-2">{error}</p>}
              <button type="submit" disabled={pending} className="min-h-12 rounded-full bg-[#0B1F3A] px-7 text-sm font-bold text-white transition hover:bg-[#1B4B8A] disabled:opacity-60 dark:bg-[#D4B474] dark:text-[#071528] sm:justify-self-start">
                {pending ? (isEn ? "Sending..." : "Mengirim...") : (isEn ? "Send request" : "Kirim permintaan")}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
