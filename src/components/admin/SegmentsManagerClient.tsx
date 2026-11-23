"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import { Edit3, Plus, Save, Trash2, X } from "lucide-react";
import { Modal } from "@/components/shared/Modal";

export interface SegmentCopyShape {
  heroHeadline: string;
  recommendedPackage: string;
  painPoints: string[];
  faqs: Array<{ q: string; a: string }>;
}

export interface SegRow {
  id: string;
  slug: string;
  nameId: string;
  summaryId: string;
  examplesText: string;
  dominantNeeds: string;
  copyJson: SegmentCopyShape;
  status: string;
  programCount: number;
}

export function SegmentsManagerClient({
  initialSegments,
  canEdit,
}: {
  initialSegments: SegRow[];
  canEdit: boolean;
}) {
  const [segments, setSegments] = useState(initialSegments);
  const [feedback, setFeedback] = useState<{ success: boolean; text: string } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<SegRow | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  async function toggleStatus(seg: SegRow) {
    const nextStatus = seg.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setSavingId(seg.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/segments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: seg.id, status: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({ success: false, text: data.error || "Gagal memperbarui segmen." });
        return;
      }
      setSegments((prev) =>
        prev.map((s) => (s.id === seg.id ? { ...s, status: nextStatus } : s)),
      );
      setFeedback({ success: true, text: `Status segmen "${seg.nameId}" diubah menjadi ${nextStatus}.` });
    } catch {
      setFeedback({ success: false, text: "Koneksi terputus. Coba ubah status segmen kembali." });
    } finally {
      setSavingId(null);
    }
  }

  function openEditor(seg: SegRow) {
    setModalError(null);
    setEditing({
      ...seg,
      copyJson: {
        heroHeadline: seg.copyJson.heroHeadline,
        recommendedPackage: seg.copyJson.recommendedPackage,
        painPoints: [...seg.copyJson.painPoints],
        faqs: seg.copyJson.faqs.map((f) => ({ ...f })),
      },
    });
  }

  async function saveEditor(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing || savingId !== null) return;
    setSavingId(editing.id);
    setModalError(null);
    setFeedback(null);
    const cleanedPainPoints = editing.copyJson.painPoints.map((p) => p.trim()).filter(Boolean);
    const cleanedFaqs = editing.copyJson.faqs
      .map((f) => ({ q: f.q.trim(), a: f.a.trim() }))
      .filter((f) => f.q.length >= 3 && f.a.length >= 3);

    try {
      const res = await fetch("/api/admin/segments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          nameId: editing.nameId,
          summaryId: editing.summaryId,
          examplesText: editing.examplesText,
          dominantNeeds: editing.dominantNeeds,
          status: editing.status,
          copyJson: {
            heroHeadline: editing.copyJson.heroHeadline,
            recommendedPackage: editing.copyJson.recommendedPackage,
            painPoints: cleanedPainPoints,
            faqs: cleanedFaqs,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setModalError(data.error || "Gagal menyimpan konten segmen.");
        return;
      }
      const nextRow: SegRow = {
        ...editing,
        copyJson: {
          heroHeadline: editing.copyJson.heroHeadline,
          recommendedPackage: editing.copyJson.recommendedPackage,
          painPoints: cleanedPainPoints,
          faqs: cleanedFaqs,
        },
      };
      setSegments((prev) => prev.map((s) => (s.id === editing.id ? nextRow : s)));
      setFeedback({ success: true, text: `Konten & FAQ segmen "${editing.nameId}" berhasil disimpan dan direvalidasi.` });
      setEditing(null);
    } catch {
      setModalError("Koneksi terputus saat menyimpan segmen.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role={feedback.success ? "status" : "alert"}
          className={`rounded-xl border p-3 text-xs font-semibold ${
            feedback.success ? "border-[var(--teal)]/40 bg-[var(--teal)]/10" : "border-red-500/40 bg-red-500/10"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="rti-card overflow-x-auto p-5">
        <table className="w-full min-w-[740px] text-left text-xs">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <tr>
              <th className="py-2 pr-3">Segmen</th>
              <th className="py-2 pr-3">Contoh Institusi</th>
              <th className="py-2 pr-3 text-right">FAQ</th>
              <th className="py-2 pr-3 text-right">Program</th>
              <th className="py-2 pr-3">Status</th>
              {canEdit && <th className="py-2 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {segments.map((s) => (
              <tr key={s.id}>
                <td className="py-3 pr-3 font-bold">
                  {s.status === "PUBLISHED" ? (
                    <Link
                      href={`/solusi/${s.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--royal)] hover:underline"
                    >
                      {s.nameId}
                    </Link>
                  ) : (
                    s.nameId
                  )}
                </td>
                <td className="py-3 pr-3 text-[var(--text-secondary)]">{s.examplesText}</td>
                <td className="py-3 pr-3 text-right text-[var(--text-secondary)]">{s.copyJson.faqs.length}</td>
                <td className="py-3 pr-3 text-right font-semibold">{s.programCount}</td>
                <td className="py-3 pr-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      s.status === "PUBLISHED"
                        ? "bg-[var(--teal)]/15 text-[var(--teal)]"
                        : "bg-[var(--gold)]/20 text-[var(--navy)] dark:text-[var(--gold)]"
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
                {canEdit && (
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditor(s)}
                        disabled={savingId !== null}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--royal)]/30 bg-[var(--royal)]/8 px-2.5 py-1.5 text-[11px] font-bold text-[var(--royal)] hover:bg-[var(--royal)] hover:text-white disabled:opacity-60"
                      >
                        <Edit3 className="h-3 w-3" /> Edit Konten
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(s)}
                        disabled={savingId !== null}
                        className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-[11px] font-bold hover:bg-[var(--surface-muted)] disabled:opacity-60"
                      >
                        {savingId === s.id
                          ? "Menyimpan..."
                          : s.status === "PUBLISHED"
                            ? "Draft"
                            : "Publikasikan"}
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Segment Content & FAQ Editor Modal */}
      {editing && (
        <Modal
          label={`Edit Segmen ${editing.nameId}`}
          className="flex items-center justify-center bg-black/50 p-4"
          onClose={() => { if (savingId === null) setEditing(null); }}
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[var(--card-bg)] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="font-sans text-base font-bold text-[var(--text-primary)]">
                  Edit Konten Segmen: {editing.nameId}
                </h2>
                <p className="text-[11px] text-[var(--text-secondary)]">URL publik: <code>/solusi/{editing.slug}</code></p>
              </div>
              <button type="button" disabled={savingId !== null} onClick={() => setEditing(null)} aria-label="Tutup">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveEditor} className="mt-4 space-y-4 text-xs">
              {modalError && (
                <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 font-semibold text-red-600">
                  {modalError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-bold">Nama Segmen</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={160}
                    value={editing.nameId}
                    onChange={(e) => setEditing({ ...editing, nameId: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                  />
                </div>
                <div>
                  <label className="block font-bold">Status Publikasi</label>
                  <select
                    value={editing.status}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="IN_REVIEW">IN_REVIEW</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold">Headline Hero Segmen (H1)</label>
                <input
                  type="text"
                  maxLength={240}
                  value={editing.copyJson.heroHeadline}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      copyJson: { ...editing.copyJson, heroHeadline: e.target.value },
                    })
                  }
                  placeholder={`Solusi Pembelajaran untuk ${editing.nameId}`}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                />
              </div>

              <div>
                <label className="block font-bold">Ringkasan Segmen (juga dipakai untuk Meta Description)</label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  maxLength={4000}
                  value={editing.summaryId}
                  onChange={(e) => setEditing({ ...editing, summaryId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-bold">Contoh Institusi</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={600}
                    value={editing.examplesText}
                    onChange={(e) => setEditing({ ...editing, examplesText: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                  />
                </div>
                <div>
                  <label className="block font-bold">Kebutuhan Kompetensi Dominan</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={4000}
                    value={editing.dominantNeeds}
                    onChange={(e) => setEditing({ ...editing, dominantNeeds: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold">Paket Rekomendasi untuk Segmen Ini</label>
                <input
                  type="text"
                  maxLength={240}
                  value={editing.copyJson.recommendedPackage}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      copyJson: { ...editing.copyJson, recommendedPackage: e.target.value },
                    })
                  }
                  placeholder="Annual Learning Partnership / In-House Terkurasi"
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3"
                />
              </div>

              <div>
                <label className="block font-bold">Tantangan Khas &amp; Pain Points HRD (1 baris = 1 poin)</label>
                <textarea
                  rows={4}
                  value={editing.copyJson.painPoints.join("\n")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      copyJson: { ...editing.copyJson, painPoints: e.target.value.split("\n") },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
                />
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-4">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[var(--text-primary)]">
                    FAQ Segmen (otomatis terindeks sebagai FAQPage JSON-LD)
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        copyJson: {
                          ...editing.copyJson,
                          faqs: [...editing.copyJson.faqs, { q: "", a: "" }],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-bold hover:bg-[var(--surface-muted)]"
                  >
                    <Plus className="h-3 w-3" /> Tambah FAQ
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  {editing.copyJson.faqs.length === 0 && (
                    <p className="text-[11px] text-[var(--text-secondary)]">Belum ada FAQ khusus untuk segmen ini.</p>
                  )}
                  {editing.copyJson.faqs.map((faq, idx) => (
                    <div key={idx} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[var(--royal)]">FAQ #{idx + 1}</span>
                        <button
                          type="button"
                          aria-label={`Hapus FAQ ${idx + 1}`}
                          onClick={() =>
                            setEditing({
                              ...editing,
                              copyJson: {
                                ...editing.copyJson,
                                faqs: editing.copyJson.faqs.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="rounded p-1 text-red-600 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Pertanyaan (Q)"
                        value={faq.q}
                        onChange={(e) => {
                          const next = [...editing.copyJson.faqs];
                          next[idx] = { ...faq, q: e.target.value };
                          setEditing({ ...editing, copyJson: { ...editing.copyJson, faqs: next } });
                        }}
                        className="min-h-[36px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-2.5"
                      />
                      <textarea
                        rows={2}
                        placeholder="Jawaban (A)"
                        value={faq.a}
                        onChange={(e) => {
                          const next = [...editing.copyJson.faqs];
                          next[idx] = { ...faq, a: e.target.value };
                          setEditing({ ...editing, copyJson: { ...editing.copyJson, faqs: next } });
                        }}
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] p-2.5"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  disabled={savingId !== null}
                  onClick={() => setEditing(null)}
                  className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] px-4 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingId !== null}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--navy)] px-5 font-bold text-white disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingId !== null ? "Menyimpan..." : "Simpan Konten Segmen"}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}
