"use client";

import { useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { formSubmissionAttempt, type FormSubmissionAttempt } from "@/lib/leads/submission-request";
import { DELIVERY_MODES, MAX_CV_BYTES, MAX_EXPERIENCE, MIN_EXPERIENCE, splitLines, TrainerRegistrationSchema } from "@/lib/trainers/registration";

const FIELD = "mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#0B1F3A] focus:bg-[var(--card-bg)] focus:outline-none";
const LABEL = "block text-sm font-bold text-[var(--text-primary)]";
const HINT = "mt-1 text-xs leading-relaxed text-[var(--text-secondary)]";
const CHOICE = "flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-primary)]";
const CONSENT = "flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]";

function TextField({ name, label, hint, ...input }: { name: string; label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={`trainer-${name}`} className={LABEL}>{label}{input.required && " *"}</label>
      <input id={`trainer-${name}`} name={name} aria-describedby={hint ? `trainer-${name}-hint` : undefined} className={`${FIELD} h-11`} {...input} />
      {hint && <p id={`trainer-${name}-hint`} className={HINT}>{hint}</p>}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 border-t border-[var(--border-subtle)] pt-6 first:border-t-0 first:pt-0">
      <legend className="float-left mb-4 w-full font-sans text-base font-extrabold text-[var(--text-primary)]">{title}</legend>
      <div className="clear-both space-y-4">{children}</div>
    </fieldset>
  );
}

export function TrainerRegistrationForm({ academies, brandName }: { academies: Array<{ code: string; nameId: string }>; brandName: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const attempt = useRef<FormSubmissionAttempt | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    const text = (name: string) => String(values.get(name) ?? "");
    const parsed = TrainerRegistrationSchema.safeParse({
      ...Object.fromEntries(["name", "headline", "email", "whatsapp", "city", "linkedinUrl", "note"].map((name) => [name, text(name)])),
      academyCodes: values.getAll("academyCodes"),
      deliveryModes: values.getAll("deliveryModes"),
      experience: values.getAll("experience").map((item) => String(item).trim()).filter(Boolean),
      credentials: splitLines(text("credentials")),
      statementConsent: values.has("statementConsent"),
      dataConsent: values.has("dataConsent"),
      publicationConsent: values.has("publicationConsent"),
    });
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    const cv = values.get("cv");
    const file = cv instanceof File && cv.size ? cv : null;
    if (file && file.size > MAX_CV_BYTES) return setError("Ukuran CV maksimal 3 MB.");

    setBusy(true);
    setError("");
    try {
      const data = JSON.stringify(parsed.data);
      attempt.current = formSubmissionAttempt(`${data}|${file?.name}|${file?.size}|${file?.lastModified}`, attempt.current);
      const body = new FormData();
      body.set("data", data);
      if (file) body.set("cv", file);
      const response = await fetch("/api/requests/trainer", { method: "POST", headers: { "Idempotency-Key": attempt.current.key }, body });
      const result = await response.json().catch(() => ({})) as { registrationNumber?: string; error?: string };
      if (!response.ok || !result.registrationNumber) return setError(result.error || "Pendaftaran belum terkirim. Silakan coba lagi.");
      setRegistrationNumber(result.registrationNumber);
      window.scrollTo({ top: 0 });
    } catch {
      setError("Koneksi terputus. Data Anda belum terkirim, silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  if (registrationNumber) {
    return (
      <div role="status" className="rti-card p-6 sm:p-8">
        <CheckCircle2 className="h-8 w-8 text-[#0F766E]" aria-hidden="true" />
        <h2 className="mt-3 text-2xl font-bold text-[var(--text-primary)]">Terima kasih, pendaftaran Anda sudah diterima</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Nomor pendaftaran: <strong className="font-mono text-[var(--text-primary)]">{registrationNumber}</strong>. Simpan nomor ini untuk menanyakan status, memperbaiki data, atau menarik persetujuan. Tim {brandName} menghubungi Anda lewat email atau WhatsApp yang Anda isi.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rti-card space-y-8 p-6 sm:p-8">
      <Section title="Profil profesional">
        <TextField name="name" label="Nama dan gelar" required minLength={3} maxLength={120} autoComplete="name" />
        <TextField name="headline" label="Peran dan lama pengalaman, satu baris" required minLength={10} maxLength={140} placeholder="Contoh: Praktisi audit intern bank, 18 tahun" />
        <div>
          <p id="trainer-academy" className={LABEL}>Bidang academy yang diajar *</p>
          <div role="group" aria-labelledby="trainer-academy" className="mt-1.5 grid gap-2 sm:grid-cols-2">
            {academies.map((academy) => (
              <label key={academy.code} className={CHOICE}>
                <input type="checkbox" name="academyCodes" value={academy.code} className="h-4 w-4 shrink-0" />{academy.nameId}
              </label>
            ))}
          </div>
        </div>
        <div>
          <p id="trainer-experience" className={LABEL}>Dua sampai empat pengalaman yang relevan *</p>
          <p className={HINT}>Sebutkan nama institusi hanya bila institusi itu mengizinkannya.</p>
          <div role="group" aria-labelledby="trainer-experience">
            {Array.from({ length: MAX_EXPERIENCE }, (_, index) => (
              <input key={index} name="experience" aria-label={`Pengalaman ${index + 1}`} required={index < MIN_EXPERIENCE} minLength={10} maxLength={240} className={`${FIELD} h-11`}
                placeholder={index ? undefined : "Contoh: Memimpin audit kredit komersial di bank umum, 2015–2022"} />
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="trainer-credentials" className={LABEL}>Sertifikasi yang masih berlaku</label>
          <textarea id="trainer-credentials" name="credentials" rows={3} aria-describedby="trainer-credentials-hint" className={`${FIELD} py-2.5`} />
          <p id="trainer-credentials-hint" className={HINT}>Satu sertifikasi per baris, beserta penerbitnya. Buktinya diperiksa saat seleksi.</p>
        </div>
        <TextField name="linkedinUrl" type="url" label="Profil LinkedIn" maxLength={200} placeholder="https://www.linkedin.com/in/nama" />
        <div>
          <label htmlFor="trainer-cv" className={LABEL}>CV</label>
          <input id="trainer-cv" name="cv" type="file" accept="application/pdf,.pdf" aria-describedby="trainer-cv-hint" className={`${FIELD} py-2`} />
          <p id="trainer-cv-hint" className={HINT}>PDF, paling besar 3 MB. Jangan sertakan nomor KTP, NPWP, rekening, atau data keluarga.</p>
        </div>
      </Section>

      <Section title="Kontak dan ketersediaan">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="email" type="email" label="Email" required maxLength={254} autoComplete="email" />
          <TextField name="whatsapp" type="tel" label="Nomor WhatsApp" required maxLength={20} autoComplete="tel" placeholder="0812xxxxxxxx" />
        </div>
        <TextField name="city" label="Kota domisili" required minLength={2} maxLength={80} autoComplete="address-level2" />
        <div>
          <p id="trainer-modes" className={LABEL}>Cara mengajar *</p>
          <div role="group" aria-labelledby="trainer-modes" className="mt-1.5 grid gap-2 sm:grid-cols-3">
            {Object.entries(DELIVERY_MODES).map(([value, label]) => (
              <label key={value} className={CHOICE}><input type="checkbox" name="deliveryModes" value={value} className="h-4 w-4 shrink-0" />{label}</label>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="trainer-note" className={LABEL}>Catatan untuk tim</label>
          <textarea id="trainer-note" name="note" rows={3} maxLength={1000} className={`${FIELD} py-2.5`} placeholder="Misalnya topik yang paling dikuasai atau waktu yang tersedia" />
        </div>
      </Section>

      <Section title="Pernyataan dan persetujuan">
        <label className={CONSENT}>
          <input type="checkbox" name="statementConsent" required className="mt-1 h-4 w-4 shrink-0" />
          <span>Data ini benar. Pengalaman yang saya cantumkan tidak membuka rahasia bank atau institusi tempat saya pernah bekerja. *</span>
        </label>
        <label className={CONSENT}>
          <input type="checkbox" name="dataConsent" required className="mt-1 h-4 w-4 shrink-0" />
          <span>
            Saya menyetujui {brandName} memproses data ini untuk seleksi, penugasan, dan pembayaran honor trainer, termasuk di sistem internal RTICORE, sesuai{" "}
            <a href="/privasi#associate-trainer" target="_blank" className="font-semibold text-[var(--royal)] underline underline-offset-2">kebijakan privasi</a>. *
          </span>
        </label>
        <label className={CONSENT}>
          <input type="checkbox" name="publicationConsent" className="mt-1 h-4 w-4 shrink-0" />
          <span>
            Saya mengizinkan nama, peran, bidang, pengalaman, dan sertifikasi saya tampil di rtiinstitute.id dan dalam penawaran {brandName} setelah saya diterima. Email, nomor telepon, kota, dan CV tidak ditampilkan. Pilihan ini tidak wajib dan tidak memengaruhi seleksi.
          </span>
        </label>
        <p className={HINT}>Persetujuan dapat Anda tarik kapan saja lewat email yang tercantum di kebijakan privasi.</p>
      </Section>

      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-200">{error}</p>}
      <button type="submit" disabled={busy} className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0B1F3A] px-6 text-sm font-bold text-white transition hover:bg-[#1B4B8A] disabled:opacity-60 sm:w-auto dark:bg-[#D4B474] dark:text-[#071528]">
        <Send className="h-4 w-4" aria-hidden="true" />{busy ? "Mengirim…" : "Kirim Pendaftaran"}
      </button>
    </form>
  );
}
