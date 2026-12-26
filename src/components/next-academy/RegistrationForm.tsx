"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { NEXT_ACADEMY_PROGRAM, PARTICIPANT_PROFILES } from "@/lib/leads/next-academy";
import { formSubmissionAttempt, type FormSubmissionAttempt } from "@/lib/leads/submission-request";

const label = "block text-sm font-semibold text-[var(--text-primary)]";
const field = "fx-field mt-1.5 font-normal";

export function RegistrationForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const busy = useRef(false);
  const attempt = useRef<FormSubmissionAttempt | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const values = new FormData(event.currentTarget);
    const text = (key: string) => String(values.get(key) ?? "").trim();
    const body = JSON.stringify({
      name: text("name"), email: text("email"), whatsapp: text("whatsapp"),
      organization: text("organization"), profile: text("profile"), city: text("city"),
      message: text("message"), website: text("website"), adult: values.get("adult") === "on", pdpConsent: values.get("consent") === "on",
    });
    busy.current = true;
    setPending(true);
    setError("");
    try {
      attempt.current = formSubmissionAttempt(body, attempt.current);
      const response = await fetch("/api/requests/next-academy", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
        body,
      });
      const data = await response.json();
      if (!response.ok || data.ok !== true || typeof data.referenceCode !== "string") {
        setError(typeof data.error === "string" ? data.error : "Pra-pendaftaran belum berhasil. Silakan coba lagi.");
        return;
      }
      setReference(data.referenceCode);
      attempt.current = null;
    } catch {
      setError("Koneksi belum berhasil. Silakan coba kembali.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  if (reference) return (
    <div role="status" className="fx-panel bg-[var(--card-bg)] p-6 sm:p-9">
      <h3 className="font-editorial text-2xl font-semibold">Terima kasih, minat Anda sudah tercatat.</h3>
      <p className="mt-4 text-sm">Nomor referensi: <strong className="break-all">{reference}</strong></p>
      <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">Simpan nomor ini. Tim RTI Institute akan menindaklanjuti melalui kontak yang Anda berikan. Ini belum merupakan konfirmasi kursi; tidak ada pembayaran saat ini.</p>
      <Link href="/" className="mt-5 inline-flex min-h-11 items-center font-semibold text-[var(--royal)] dark:text-[#E2C78E]">Kembali ke beranda</Link>
    </div>
  );

  return (
    <form method="post" action="/api/requests/next-academy" onSubmit={submit} aria-busy={pending} className="grid gap-5 sm:grid-cols-2">
      <div className="rounded-2xl bg-[var(--surface-muted)] p-4 text-sm sm:col-span-2">
        <strong>{NEXT_ACADEMY_PROGRAM.title}</strong>
        <p className="mt-1 text-[var(--text-secondary)]">Rencana kelas {NEXT_ACADEMY_PROGRAM.period} · {NEXT_ACADEMY_PROGRAM.location}</p>
      </div>
      <label className={label}>Nama lengkap *<input name="name" required minLength={2} maxLength={120} autoComplete="name" className={field} /></label>
      <label className={label}>Email aktif *<input name="email" type="email" required maxLength={254} autoComplete="email" className={field} /></label>
      <label className={label}>Nomor WhatsApp (opsional)<input name="whatsapp" type="tel" maxLength={40} autoComplete="tel" className={field} placeholder="0812…" /></label>
      <label className={label}>Domisili (kota/kabupaten) *<input name="city" required minLength={2} maxLength={100} autoComplete="address-level2" className={field} /></label>
      <label className={label}>Profil peserta *
        <select name="profile" required defaultValue="" className={field}>
          <option value="" disabled>Pilih profil Anda</option>
          {PARTICIPANT_PROFILES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <label className={label}>Kampus/perusahaan (opsional)<input name="organization" maxLength={160} autoComplete="organization" className={field} /></label>
      <label className={`${label} sm:col-span-2`}>Tujuan belajar (opsional)
        <textarea name="message" maxLength={500} rows={3} className={`${field} py-3`} placeholder="Ceritakan singkat apa yang ingin Anda pelajari. Jangan masukkan informasi sensitif." />
      </label>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:col-span-2">
        <input type="checkbox" name="adult" required /><span>Saya berusia 18 tahun atau lebih.</span>
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:col-span-2">
        <input type="checkbox" name="consent" required />
        <span>Saya menyetujui RTI Institute memproses data ini untuk mencatat minat, menghubungi saya tentang program NeXT Academy, dan menindaklanjuti pra-pendaftaran sesuai <Link href="/privasi" className="underline">kebijakan privasi</Link>. Data tidak otomatis dibagikan kepada mitra.</span>
      </label>
      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300 sm:col-span-2">{error}</p>}
      <button type="submit" disabled={pending} className="min-h-12 rounded-full bg-[#0B1F3A] px-7 text-sm font-bold text-white transition hover:bg-[#1B4B8A] disabled:opacity-60 dark:bg-[#D4B474] dark:text-[#071528] sm:justify-self-start">
        {pending ? "Mengirim…" : "Kirim pra-pendaftaran"}
      </button>
    </form>
  );
}
