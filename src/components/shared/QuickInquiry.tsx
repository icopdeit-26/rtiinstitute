"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { formSubmissionAttempt, type FormSubmissionAttempt } from "@/lib/leads/submission-request";
import { dispatchAnalyticsEvent } from "@/lib/analytics/events";

export function QuickInquiry({
  isEn = false,
  defaultTopic = "",
  source = "quick_inquiry",
}: {
  isEn?: boolean;
  defaultTopic?: string;
  source?: string;
}) {
  const attempt = useRef<FormSubmissionAttempt | null>(null);
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const fieldClass = "mt-1 block w-full rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-3 py-3 text-sm text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--royal)]";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = new FormData(event.currentTarget);
    const body = JSON.stringify({
      name: String(form.get("name") ?? ""),
      organization: String(form.get("organization") ?? ""),
      email: String(form.get("email") ?? ""),
      topic: String(form.get("topic") ?? ""),
      pdpConsent: form.get("consent") === "on",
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
        setError(isEn ? "We could not submit your request. Check your details and try again." : (data.error || "Pengajuan belum berhasil. Silakan coba kembali."));
        return;
      }
      setReference(data.referenceCode);
      attempt.current = null;
      dispatchAnalyticsEvent("submit_contact_form", { source });
    } catch {
      setError(isEn ? "Connection error. Please try again." : "Koneksi gagal. Silakan coba kembali.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <section id="quick-inquiry" className="scroll-mt-24 border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--royal)]">{isEn ? "HR & Learning Desk" : "HRD & Learning Desk"}</p>
          <h2 className="mt-2 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">{isEn ? "Tell us your training needs" : "Konsultasikan kebutuhan training Anda"}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{isEn ? "Start with four details. Our team will follow up to discuss your needs. No purchase commitment." : "Mulai dengan empat informasi. Tim kami akan menindaklanjuti kebutuhan Anda tanpa komitmen pembelian."}</p>
          <Link className="mt-4 inline-block text-sm font-semibold text-[var(--royal)] underline" href="/tna?tab=rfq">{isEn ? "Need a formal quotation? Open the enterprise RFQ" : "Sudah siap pengadaan? Isi RFQ resmi"}</Link>
        </div>
        <div className="rti-card p-5 sm:p-6">
          {reference ? (
            <div role="status" className="text-sm text-[var(--text-primary)]">
              <p className="font-bold">{isEn ? "Request received" : "Permintaan berhasil diterima"}</p>
              <p className="mt-2">{isEn ? "Reference" : "Nomor referensi"}: {reference}</p>
              <p className="mt-2">{isEn ? "Our team will contact you using the email provided." : "Tim kami akan menghubungi Anda melalui email yang diberikan."}</p>
            </div>
          ) : (
            <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit} aria-busy={pending}>
              <label className="text-sm font-semibold">{isEn ? "Name" : "Nama"}<input className={fieldClass} name="name" autoComplete="name" required minLength={2} maxLength={120} /></label>
              <label className="text-sm font-semibold">{isEn ? "Institution" : "Institusi"}<input className={fieldClass} name="organization" autoComplete="organization" required minLength={2} maxLength={160} /></label>
              <label className="text-sm font-semibold sm:col-span-2">{isEn ? "Email" : "Email aktif"}<input className={fieldClass} name="email" type="email" autoComplete="email" required maxLength={254} /></label>
              <label className="text-sm font-semibold sm:col-span-2">{isEn ? "Training topic" : "Topik training"}<input className={fieldClass} name="topic" defaultValue={defaultTopic} required minLength={5} maxLength={220} /></label>
              <label className="flex items-start gap-2 text-xs leading-relaxed sm:col-span-2"><input className="mt-1" type="checkbox" name="consent" required /><span>{isEn ? "I consent to processing my data to respond to this inquiry, as described in the " : "Saya menyetujui pemrosesan data untuk menindaklanjuti permintaan ini sesuai "}<Link className="underline" href="/privasi">{isEn ? "privacy policy." : "kebijakan privasi."}</Link></span></label>
              {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400 sm:col-span-2">{error}</p>}
              <button type="submit" disabled={pending} className="min-h-12 rounded-full bg-[#0B1F3A] px-5 text-sm font-bold text-white disabled:opacity-60 dark:bg-[#D4B474] dark:text-[#071528] sm:col-span-2">{pending ? (isEn ? "Sending..." : "Mengirim...") : (isEn ? "Request consultation" : "Ajukan konsultasi")}</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
