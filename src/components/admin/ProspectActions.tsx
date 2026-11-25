"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { LeadStage } from "@prisma/client";

const stages: Record<LeadStage, string> = {
  NEW: "Baru",
  CONTACTED: "Dihubungi",
  QUALIFIED: "Memenuhi kriteria",
  QUOTE_SENT: "Penawaran dikirim",
  NEGOTIATION: "Negosiasi",
  WON: "Disepakati",
  LOST: "Ditutup",
  DELIVERED: "Selesai",
  RENEWAL_UPSELL: "Perpanjangan",
};

export function ProspectActions({ id, stage, showRetry, allowWithdrawal, canClaim = false }: {
  id: string;
  stage: LeadStage;
  showRetry: boolean;
  allowWithdrawal: boolean;
  canClaim?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmWithdrawal, setConfirmWithdrawal] = useState(false);

  async function submit(payload: object, success: string) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/prospek/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Update failed");
      setMessage(success);
      setConfirmWithdrawal(false);
      router.refresh();
    } catch {
      setMessage("Perubahan gagal. Muat ulang data dan coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  function updateStage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    void submit({ action: "stage", stage: values.get("stage") }, "Tahap prospek diperbarui.");
  }

  const button = "rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm font-semibold disabled:opacity-50";
  return (
    <div className="rti-card space-y-3 p-4">
      <form onSubmit={updateStage} className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-sm">
          Tahap prospek
          <select key={stage} name="stage" defaultValue={stage} className="rti-input">
            {Object.entries(stages).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
          </select>
        </label>
        <button type="submit" className={button} disabled={busy}>Simpan tahap</button>
      </form>
      {canClaim && <button type="button" className={button} disabled={busy} onClick={() => void submit({ action: "claim" }, "Anda menjadi PIC prospek.")}>Ambil sebagai PIC</button>}
      {showRetry && (
        <button type="button" className={button} disabled={busy}
          onClick={() => void submit({ action: "requeue" }, "Notifikasi dimasukkan kembali ke antrean.")}>
          Antrekan ulang notifikasi
        </button>
      )}
      {allowWithdrawal && (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold">Catat pencabutan persetujuan</summary>
          <label className="my-2 flex gap-2">
            <input type="checkbox" checked={confirmWithdrawal} onChange={event => setConfirmWithdrawal(event.target.checked)} />
            Identitas pemohon pencabutan sudah diverifikasi
          </label>
          <button type="button" className={button} disabled={busy || !confirmWithdrawal}
            onClick={() => void submit({ action: "withdraw" }, "Pencabutan persetujuan dicatat.")}>
            Simpan pencabutan
          </button>
        </details>
      )}
      {message && <p role="status" className="text-sm">{message}</p>}
    </div>
  );
}
