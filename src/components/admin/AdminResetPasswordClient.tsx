"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

// Token dibaca saat formulir dikirim: fragmen URL hanya ada di browser dan tidak pernah dikirim ke server.
function readResetToken(): string {
  const token = new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
  return /^[a-f0-9]{64}$/i.test(token) ? token : "";
}

export function AdminResetPasswordClient() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    if (password !== confirmation) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }
    const token = readResetToken();
    if (!token) {
      setError("Tautan reset tidak valid atau sudah kedaluwarsa.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/auth/password-reset/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Tautan reset tidak valid atau sudah kedaluwarsa.");
        return;
      }
      setMessage(data.message);
      window.history.replaceState(null, "", window.location.pathname);
      setPassword("");
      setConfirmation("");
    } catch {
      setError("Gagal terhubung ke layanan. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--navy)] p-4 rti-hex-grid">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[var(--card-bg)] p-7 shadow-2xl">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--royal)]">RTI Institute · Admin Panel</p>
        <h1 className="mt-3 text-2xl font-bold text-[var(--text-primary)]">Buat kata sandi baru</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">Gunakan minimal 12 karakter. Setelah diperbarui, Anda harus login kembali dan menyelesaikan verifikasi TOTP.</p>
        {message && <div role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}<Link href="/admin/login" className="mt-2 block font-bold underline">Ke halaman login</Link></div>}
        {error && <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {!message && (
          <form onSubmit={submit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="new-password" className="block text-xs font-bold text-[var(--text-primary)]">Kata sandi baru</label>
              <input id="new-password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-sm" />
            </div>
            <div>
              <label htmlFor="confirm-password" className="block text-xs font-bold text-[var(--text-primary)]">Konfirmasi kata sandi</label>
              <input id="confirm-password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-sm" />
            </div>
            <button type="submit" disabled={loading} className="min-h-[46px] w-full rounded-xl bg-[var(--navy)] text-sm font-bold text-white disabled:opacity-50">{loading ? "Memperbarui..." : "Simpan kata sandi baru"}</button>
          </form>
        )}
        <Link href="/admin/login" className="mt-5 block text-center text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--royal)]">← Kembali ke login</Link>
      </section>
    </main>
  );
}
