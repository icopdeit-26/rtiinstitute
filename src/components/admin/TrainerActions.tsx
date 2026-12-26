"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { TrainerStatus } from "@prisma/client";
import { DELIVERY_MODES, splitLines, type TrainerProfile } from "@/lib/trainers/registration";

const BUTTON = "min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm font-semibold disabled:opacity-50";
const PRIMARY = "min-h-[44px] rounded-lg bg-[var(--royal)] px-4 text-sm font-semibold text-white disabled:opacity-50";
const FIELD = "w-full rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-3 py-2 text-sm";

interface Props {
  trainer: {
    id: string; registrationNumber: string; revision: number; status: TrainerStatus;
    published: boolean; publicationConsent: boolean; credentialsPending: boolean;
    profile: Omit<TrainerProfile, "deliveryModes"> & { deliveryModes: string[] };
  };
  academies: Array<{ code: string; nameId: string }>;
  sync: { configured: boolean; synced: boolean; relevant: boolean; detail: string };
}

export function TrainerActions({ trainer, academies, sync }: Props) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  // Tombol tetap terkunci sampai revisi terbaru termuat, supaya klik berikutnya tidak memakai revisi lama.
  const [refreshing, startRefresh] = useTransition();
  const busy = sending || refreshing;
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const { profile, status } = trainer;

  async function run(action: string, extra: object = {}) {
    if (busy) return;
    setSending(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/trainer/${trainer.id}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...(action === "sync" ? {} : { revision: trainer.revision }), ...extra }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) setMessage({ ok: false, text: result.error ?? "Perubahan belum tersimpan." });
      else if (action === "sync") setMessage({ ok: true, text: "Data terkirim ke RTICORE." });
      startRefresh(() => router.refresh());
    } catch {
      setMessage({ ok: false, text: "Koneksi bermasalah. Coba lagi." });
    } finally {
      setSending(false);
    }
  }

  function decide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    if (action) void run(action, { notes: new FormData(event.currentTarget).get("notes") });
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const text = (name: string) => String(values.get(name) ?? "");
    void run("edit", { profile: {
      ...Object.fromEntries(["name", "headline", "email", "whatsapp", "city", "linkedinUrl"].map((name) => [name, text(name)])),
      academyCodes: values.getAll("academyCodes"), deliveryModes: values.getAll("deliveryModes"),
      experience: splitLines(text("experience")), credentials: splitLines(text("credentials")),
    } });
  }

  const decisions = status === "SUBMITTED" ? [["approve", "Setujui"], ["reject", "Tolak"]]
    : status === "REJECTED" ? [["approve", "Setujui"]]
    : status === "APPROVED" ? [["deactivate", "Nonaktifkan"]]
    : status === "INACTIVE" ? [["reactivate", "Aktifkan kembali"]] : [];

  return (
    <div className="space-y-4">
      {message && <p role={message.ok ? "status" : "alert"} className={`rounded-lg p-3 text-sm font-semibold ${message.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{message.text}</p>}

      {decisions.length > 0 && (
        <form onSubmit={decide} className="rti-card space-y-3 p-5">
          <h2 className="font-sans text-base font-bold">Keputusan</h2>
          <label className="grid gap-1 text-sm">Alasan<textarea name="notes" required minLength={5} maxLength={800} rows={2} className={FIELD} /></label>
          <div className="flex flex-wrap gap-2">
            {decisions.map(([value, label], index) => <button key={value} type="submit" name="action" value={value} disabled={busy} className={index ? BUTTON : PRIMARY}>{label}</button>)}
          </div>
        </form>
      )}

      {["APPROVED", "INACTIVE", "SUBMITTED"].includes(status) && (
        <div className="rti-card space-y-3 p-5">
          <h2 className="font-sans text-base font-bold">Profil publik</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {trainer.published ? "Profil tampil di halaman Trainer."
              : !trainer.publicationConsent ? "Trainer belum memberi izin publikasi, jadi profil tidak dapat ditampilkan."
              : trainer.credentialsPending ? "Periksa bukti sertifikasi sebelum menampilkan profil."
              : status === "APPROVED" ? "Profil siap ditampilkan." : "Profil dapat ditampilkan setelah trainer aktif."}
          </p>
          <div className="flex flex-wrap gap-2">
            {trainer.credentialsPending && <button type="button" disabled={busy} className={BUTTON} onClick={() => run("check-credentials")}>Bukti sertifikasi sudah diperiksa</button>}
            {trainer.published && <button type="button" disabled={busy} className={BUTTON} onClick={() => run("unpublish")}>Sembunyikan profil</button>}
            {!trainer.published && status === "APPROVED" && trainer.publicationConsent && !trainer.credentialsPending
              && <button type="button" disabled={busy} className={PRIMARY} onClick={() => run("publish")}>Tampilkan di situs</button>}
            {trainer.publicationConsent && <button type="button" disabled={busy} className={BUTTON} onClick={() => run("withdraw-publication-consent")}>Catat penarikan izin</button>}
          </div>
          {!trainer.publicationConsent && (
            <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); void run("record-publication-consent", { reference: new FormData(event.currentTarget).get("reference") }); }}>
              <label className="grid gap-1 text-sm">Nomor arsip izin yang ditandatangani<input name="reference" required minLength={3} maxLength={120} className={FIELD} /></label>
              <button type="submit" disabled={busy} className={BUTTON}>Catat izin</button>
            </form>
          )}
        </div>
      )}

      {sync.relevant && (
        <div className="rti-card space-y-3 p-5">
          <h2 className="font-sans text-base font-bold">RTICORE</h2>
          <p className="text-sm text-[var(--text-secondary)]">{sync.configured ? sync.detail : "Sambungan belum dikonfigurasi."}</p>
          {sync.configured && !sync.synced && <button type="button" disabled={busy} className={BUTTON} onClick={() => run("sync")}>Kirim ulang</button>}
        </div>
      )}

      {status !== "ERASED" && (
        <details className="rti-card p-5">
          <summary className="cursor-pointer font-sans text-base font-bold">Perbaiki data</summary>
          <form onSubmit={saveProfile} className="mt-4 space-y-3">
            {([["name", "Nama dan gelar"], ["headline", "Peran dan pengalaman"], ["email", "Email"], ["whatsapp", "WhatsApp"], ["city", "Domisili"], ["linkedinUrl", "LinkedIn"]] as const).map(([name, label]) => (
              <label key={name} className="grid gap-1 text-sm">{label}<input name={name} defaultValue={profile[name]} className={FIELD} /></label>
            ))}
            <label className="grid gap-1 text-sm">Pengalaman, satu per baris<textarea name="experience" rows={4} defaultValue={profile.experience.join("\n")} className={FIELD} /></label>
            <label className="grid gap-1 text-sm">Sertifikasi, satu per baris<textarea name="credentials" rows={3} defaultValue={profile.credentials.join("\n")} className={FIELD} /></label>
            <fieldset className="text-sm"><legend>Bidang</legend>{academies.map(({ code, nameId }) => <label key={code} className="flex items-center gap-2 py-1"><input type="checkbox" name="academyCodes" value={code} defaultChecked={profile.academyCodes.includes(code)} />{nameId}</label>)}</fieldset>
            <fieldset className="text-sm"><legend>Cara mengajar</legend>{Object.entries(DELIVERY_MODES).map(([code, label]) => <label key={code} className="flex items-center gap-2 py-1"><input type="checkbox" name="deliveryModes" value={code} defaultChecked={profile.deliveryModes.includes(code)} />{label}</label>)}</fieldset>
            <button type="submit" disabled={busy} className={PRIMARY}>Simpan data</button>
          </form>
        </details>
      )}

      {status !== "ERASED" && (
        <details className="rti-card p-5">
          <summary className="cursor-pointer font-sans text-base font-bold">Hapus data pribadi</summary>
          <form className="mt-3 space-y-3 text-sm" onSubmit={(event) => { event.preventDefault(); void run("erase", { confirmation: new FormData(event.currentTarget).get("confirmation") }); }}>
            <p className="text-[var(--text-secondary)]">Profil, kontak, dan CV dihapus dan tidak dapat dikembalikan. RTICORE menghapus kontaknya, tetapi catatan penugasan dan honor tetap disimpan sebagai bukti keuangan.</p>
            <label className="grid gap-1">Ketik {trainer.registrationNumber} untuk melanjutkan<input name="confirmation" required autoComplete="off" className={FIELD} /></label>
            <button type="submit" disabled={busy} className="min-h-[44px] rounded-lg bg-red-700 px-4 text-sm font-semibold text-white disabled:opacity-50">Hapus permanen</button>
          </form>
        </details>
      )}
    </div>
  );
}
