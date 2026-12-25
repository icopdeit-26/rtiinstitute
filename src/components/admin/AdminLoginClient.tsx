"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Copy, Eye, EyeOff, KeyRound, Lock } from "lucide-react";

export function AdminLoginClient({ returnPath }: { returnPath: string }) {
  const [step, setStep] = useState<"credentials" | "totp">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [manualSecret, setManualSecret] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [totpCode, setTotpCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setQrDataUrl(null);
    setManualSecret(null);
    setCopyState("idle");
    setTotpCode("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login gagal");
        return;
      }
      if (data.requires2FASetup) {
        setQrDataUrl(data.qrDataUrl);
        setManualSecret(data.manualSecret);
      }
      setPassword("");
      setStep("totp");
    } catch {
      setError("Gagal terhubung ke server autentikasi");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopySecret() {
    if (!manualSecret) return;
    try {
      await navigator.clipboard.writeText(manualSecret);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  async function handleVerifyTotp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: totpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Kode 2FA tidak valid");
        return;
      }
      setQrDataUrl(null);
      setManualSecret(null);
      setTotpCode("");
      window.location.replace(returnPath);
    } catch {
      setError("Gagal memverifikasi 2FA");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center bg-[var(--navy)] p-4 rti-hex-grid">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[var(--card-bg)] p-7 shadow-2xl">
        <div className="flex items-center gap-2.5 text-[var(--royal)]">
          <Image
            src="/brand/rti-emblem.png"
            alt="Logo RTI Institute"
            width={34}
            height={34}
            className="h-8 w-8 object-contain"
          />
          <span className="text-xs font-extrabold uppercase tracking-widest">
            RTI Institute · Admin Panel
          </span>
        </div>
        <h1 className="mt-2 font-sans text-2xl font-bold text-[var(--text-primary)]">
          {step === "credentials" ? "Masuk ke Panel Admin" : qrDataUrl ? "Aktivasi Google Authenticator" : "Verifikasi 2FA Wajib"}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          {step === "credentials"
            ? "Seluruh peran admin dilindungi autentikasi dua faktor (TOTP) dan audit log."
            : qrDataUrl
            ? "Scan QR Code untuk mengaktifkan keamanan akun Anda, lalu masukkan kode 6 digit yang muncul di aplikasi."
            : "Masukkan kode 6 digit dari aplikasi Authenticator (Google Authenticator / Authy)."}
        </p>

        {error && (
          <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {step === "credentials" ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-bold text-[var(--text-primary)]">
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="admin-pass" className="block text-xs font-bold text-[var(--text-primary)]">
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-pass"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] py-2 pl-3.5 pr-12 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex min-h-[44px] w-11 items-center justify-center rounded-r-xl text-[var(--text-secondary)] hover:text-[var(--royal)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--royal)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--navy)] text-sm font-bold text-white hover:opacity-95 disabled:opacity-50"
            >
              <Lock className="h-4 w-4 text-[var(--gold)]" />
              {loading ? "Memverifikasi..." : "Lanjut ke 2FA"}
            </button>
            <Link href="/admin/forgot-password" className="block text-center text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--royal)]">
              Lupa kata sandi?
            </Link>
          </form>
        ) : (
          <form onSubmit={handleVerifyTotp} className="mt-5 space-y-4">
            {qrDataUrl && (
              <div className="border-b border-[var(--border-subtle)] pb-5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="QR Code aktivasi 2FA untuk aplikasi Authenticator"
                  width={220}
                  height={220}
                  className="mx-auto h-[220px] w-[220px] rounded-xl border border-[var(--border-subtle)] bg-white"
                />
                <button
                  type="button"
                  onClick={handleCopySecret}
                  className="mx-auto mt-3 flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[var(--royal)] hover:underline"
                >
                  {copyState === "copied" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span aria-live="polite">{copyState === "copied" ? "Setup Key Tersalin" : "Salin Setup Key"}</span>
                </button>
                {copyState === "failed" && (
                  <p role="status" className="break-all font-mono text-xs text-[var(--text-primary)]">
                    {manualSecret}
                  </p>
                )}
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Membuka halaman ini di HP yang sama? Salin setup key, lalu tempel di aplikasi Authenticator.
                </p>
              </div>
            )}
            <div>
              <label htmlFor="totp-code" className="block text-xs font-bold text-[var(--text-primary)]">
                Kode 6 Digit TOTP
              </label>
              <input
                id="totp-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]{6}"
                autoComplete="one-time-code"
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 text-center font-mono text-xl tracking-[0.4em]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--royal)] text-sm font-bold text-white hover:opacity-95 disabled:opacity-50"
            >
              <KeyRound className="h-4 w-4" />
              {loading ? "Memverifikasi..." : qrDataUrl ? "Verifikasi & Aktifkan 2FA" : "Masuk ke Dashboard"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setStep("credentials");
                setError(null);
                setQrDataUrl(null);
                setManualSecret(null);
                setTotpCode("");
              }}
              className="w-full py-2 text-center text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--royal)]"
            >
              ← Kembali ke Login
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
