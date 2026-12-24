"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export function AdminForgotPasswordClient() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Permintaan belum dapat diproses.");
        return;
      }
      setMessage(data.message);
    } catch {
      setError("Gagal terhubung ke layanan. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--navy)] p-4 rti-hex-grid !rounded-none">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[var(--card-bg)] p-7 shadow-2xl">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--royal)]">RTI Institute · Admin Panel</p>
        <h1 className="mt-3 text-2xl font-bold text-[var(--text-primary)]">Lupa kata sandi?</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">Masukkan email akun admin. Jika alamat terdaftar, kami akan mengirim tautan reset yang berlaku 30 menit.</p>
        {message && <div role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</div>}
        {error && <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reset-email" className="block text-xs font-bold text-[var(--text-primary)]">Email Admin</label>
            <input id="reset-email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-sm" />
          </div>
          <button type="submit" disabled={loading} className="min-h-[46px] w-full rounded-xl bg-[var(--navy)] text-sm font-bold text-white disabled:opacity-50">
            {loading ? "Mengirim permintaan..." : "Kirim tautan reset"}
          </button>
        </form>
        <Link href="/admin/login" className="mt-5 block text-center text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--royal)]">← Kembali ke login</Link>
      </section>
    </main>
  );
}
