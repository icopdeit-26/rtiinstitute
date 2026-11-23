"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, CheckCircle2, Globe, LayoutList, Plus, Sparkles } from "lucide-react";

interface BlockItem {
  id: string;
  blockKey: string;
  blockType: string;
  titleId: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface HomeSlideEditable {
  id?: string;
  badgeId: string;
  titleId: string;
  subtitleId: string;
  accentHex: string;
  ctaPrimaryJson: { labelId: string; href: string };
  ctaSecondaryJson: { labelId: string; href: string } | null;
  sortOrder: number;
  status: "DRAFT" | "IN_REVIEW" | "PUBLISHED" | "ARCHIVED";
}

export interface HomeSeoEditable {
  titleId: string;
  seoTitle: string;
  seoDescription: string;
}

type BuilderTab = "blocks" | "slides" | "seo";

export function HomePageBuilderClient({
  initialBlocks,
  initialSeo,
  initialSlides,
  canEdit,
}: {
  initialBlocks: BlockItem[];
  initialSeo: HomeSeoEditable;
  initialSlides: HomeSlideEditable[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<BuilderTab>("blocks");
  const [blocks, setBlocks] = useState(() =>
    initialBlocks.map((block, index) => ({ ...block, sortOrder: index + 1 }))
  );
  const [seo, setSeo] = useState<HomeSeoEditable>(initialSeo);
  const [slides, setSlides] = useState<HomeSlideEditable[]>(initialSlides);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; text: string } | null>(null);

  function moveBlock(idx: number, dir: -1 | 1) {
    setFeedback(null);
    setBlocks((current) => {
      const target = idx + dir;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next.map((block, index) => ({ ...block, sortOrder: index + 1 }));
    });
  }

  function moveSlide(idx: number, dir: -1 | 1) {
    setFeedback(null);
    setSlides((current) => {
      const target = idx + dir;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next.map((slide, index) => ({ ...slide, sortOrder: index + 1 }));
    });
  }

  function addSlide() {
    if (slides.length >= 12) return;
    setSlides((prev) => [
      ...prev,
      {
        badgeId: "Katalog Pelatihan 2027",
        titleId: "Judul Slide Baru. Dampak Nyata untuk Bank.",
        subtitleId: "Ringkasan layanan pelatihan dan pengembangan kompetensi SDM perbankan.",
        accentHex: "#1B4B8A",
        ctaPrimaryJson: { labelId: "Jelajahi Program", href: "/program" },
        ctaSecondaryJson: { labelId: "HRD Training Planner", href: "/hrd-planner" },
        sortOrder: prev.length + 1,
        status: "DRAFT",
      },
    ]);
  }

  async function savePayload(body: object, successText: string) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/pages/home", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({ success: false, text: data.error || "Gagal menyimpan perubahan Beranda." });
        return;
      }
      setFeedback({ success: true, text: successText });
      router.refresh();
    } catch {
      setFeedback({ success: false, text: "Koneksi terputus. Coba simpan kembali." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role={feedback.success ? "status" : "alert"}
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold ${
            feedback.success
              ? "border-[var(--teal)]/40 bg-[var(--teal)]/10"
              : "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300"
          }`}
        >
          {feedback.success && <CheckCircle2 className="h-4 w-4 text-[var(--teal)]" />}
          {feedback.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-2">
        {[
          { id: "blocks" as const, label: `Susunan Blok (${blocks.length})`, icon: LayoutList },
          { id: "slides" as const, label: `Hero Carousel (${slides.length})`, icon: Sparkles },
          { id: "seo" as const, label: "SEO & Meta Beranda", icon: Globe },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => { setTab(item.id); setFeedback(null); }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
                tab === item.id
                  ? "bg-[var(--navy)] text-white"
                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: BLOCKS */}
      {tab === "blocks" && (
        <div className="space-y-4">
          <div className="rti-card divide-y divide-[var(--border-subtle)]">
            {blocks.length === 0 && <p className="p-4 text-xs">Belum ada blok Beranda yang dapat diatur.</p>}
            {blocks.map((b, idx) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] font-mono font-bold">
                    {b.sortOrder}
                  </span>
                  <div className="min-w-0 flex-1">
                    <input
                      aria-label={`Judul blok ${b.blockType}`}
                      disabled={!canEdit || saving}
                      value={b.titleId ?? ""}
                      placeholder={b.blockKey}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((row) => (row.id === b.id ? { ...row, titleId: e.target.value } : row))
                        )
                      }
                      className="min-h-[34px] w-full max-w-md rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 font-bold text-[var(--text-primary)]"
                    />
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">{b.blockType}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex cursor-pointer items-center gap-1.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={b.isActive}
                      disabled={!canEdit || saving}
                      onChange={() =>
                        setBlocks((prev) =>
                          prev.map((row) => (row.id === b.id ? { ...row, isActive: !row.isActive } : row))
                        )
                      }
                      className="h-4 w-4 accent-[var(--teal)]"
                    />
                    Aktif
                  </label>
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, -1)}
                    disabled={!canEdit || saving || idx === 0}
                    aria-label="Naikkan urutan"
                    className="rounded-lg border border-[var(--border-subtle)] p-1.5 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, 1)}
                    disabled={!canEdit || saving || idx === blocks.length - 1}
                    aria-label="Turunkan urutan"
                    className="rounded-lg border border-[var(--border-subtle)] p-1.5 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {canEdit && (
            <button
              type="button"
              disabled={saving || blocks.length === 0}
              onClick={() =>
                savePayload(
                  {
                    blocks: blocks.map(({ id, sortOrder, isActive, titleId }) => ({
                      id,
                      sortOrder,
                      isActive,
                      ...(titleId !== null ? { titleId } : {}),
                    })),
                  },
                  "Susunan blok Beranda berhasil disimpan & langsung aktif di halaman publik."
                )
              }
              className="min-h-[44px] rounded-xl bg-[var(--navy)] px-6 text-xs font-bold text-white"
            >
              {saving ? "Menyimpan..." : "Simpan & Publikasikan Susunan Beranda"}
            </button>
          )}
        </div>
      )}

      {/* TAB 2: HERO SLIDES */}
      {tab === "slides" && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[var(--text-secondary)]">
              Kelola slide Hero Carousel di halaman utama. Hanya slide berstatus <strong>PUBLISHED</strong> yang tampil ke publik.
            </p>
            {canEdit && (
              <button
                type="button"
                onClick={addSlide}
                disabled={saving || slides.length >= 12}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--royal)] px-3 font-bold text-[var(--royal)] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Slide
              </button>
            )}
          </div>

          <div className="space-y-4">
            {slides.map((slide, idx) => (
              <div key={slide.id ?? `new-${idx}`} className="rti-card space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                  <span className="font-mono font-bold text-[var(--royal)]">
                    SLIDE #{slide.sortOrder}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status slide ${idx + 1}`}
                      disabled={!canEdit || saving}
                      value={slide.status}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, status: e.target.value as HomeSlideEditable["status"] } : s
                          )
                        )
                      }
                      className="min-h-[34px] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 font-bold"
                    >
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="DRAFT">DRAFT</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, -1)}
                      disabled={!canEdit || saving || idx === 0}
                      aria-label="Naikkan slide"
                      className="rounded-lg border border-[var(--border-subtle)] p-1.5 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, 1)}
                      disabled={!canEdit || saving || idx === slides.length - 1}
                      aria-label="Turunkan slide"
                      className="rounded-lg border border-[var(--border-subtle)] p-1.5 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 font-bold">
                    Badge Atas
                    <input
                      disabled={!canEdit || saving}
                      value={slide.badgeId}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, badgeId: e.target.value } : s))
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                    />
                  </label>
                  <label className="grid gap-1 font-bold">
                    Warna Aksen (Hex)
                    <input
                      disabled={!canEdit || saving}
                      value={slide.accentHex}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, accentHex: e.target.value } : s))
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                    />
                  </label>
                  <label className="grid gap-1 font-bold sm:col-span-2">
                    Headline Utama Slide
                    <input
                      disabled={!canEdit || saving}
                      value={slide.titleId}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, titleId: e.target.value } : s))
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                    />
                  </label>
                  <label className="grid gap-1 font-bold sm:col-span-2">
                    Subjudul / Deskripsi Singkat
                    <textarea
                      rows={2}
                      disabled={!canEdit || saving}
                      value={slide.subtitleId}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, subtitleId: e.target.value } : s))
                        )
                      }
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-2.5 font-normal"
                    />
                  </label>
                  <label className="grid gap-1 font-bold">
                    CTA Utama — Label
                    <input
                      disabled={!canEdit || saving}
                      value={slide.ctaPrimaryJson.labelId}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) =>
                            i === idx
                              ? { ...s, ctaPrimaryJson: { ...s.ctaPrimaryJson, labelId: e.target.value } }
                              : s
                          )
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                    />
                  </label>
                  <label className="grid gap-1 font-bold">
                    CTA Utama — Tautan Lokal
                    <input
                      disabled={!canEdit || saving}
                      value={slide.ctaPrimaryJson.href}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) =>
                            i === idx
                              ? { ...s, ctaPrimaryJson: { ...s.ctaPrimaryJson, href: e.target.value } }
                              : s
                          )
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal"
                    />
                  </label>
                  <label className="grid gap-1 font-bold">
                    CTA Sekunder — Label (Opsional)
                    <input
                      disabled={!canEdit || saving}
                      value={slide.ctaSecondaryJson?.labelId ?? ""}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) =>
                            i === idx
                              ? {
                                  ...s,
                                  ctaSecondaryJson: e.target.value
                                    ? { labelId: e.target.value, href: s.ctaSecondaryJson?.href || "/harga" }
                                    : null,
                                }
                              : s
                          )
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
                    />
                  </label>
                  <label className="grid gap-1 font-bold">
                    CTA Sekunder — Tautan Lokal
                    <input
                      disabled={!canEdit || saving || !slide.ctaSecondaryJson}
                      value={slide.ctaSecondaryJson?.href ?? ""}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) =>
                            i === idx && s.ctaSecondaryJson
                              ? { ...s, ctaSecondaryJson: { ...s.ctaSecondaryJson, href: e.target.value } }
                              : s
                          )
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-mono font-normal disabled:opacity-50"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          {canEdit && (
            <button
              type="button"
              disabled={saving || slides.length === 0}
              onClick={() =>
                savePayload(
                  { slides },
                  "Seluruh Hero Slides Beranda berhasil disimpan & dipublikasikan."
                )
              }
              className="min-h-[44px] rounded-xl bg-[var(--navy)] px-6 text-xs font-bold text-white"
            >
              {saving ? "Menyimpan..." : "Simpan Hero Carousel"}
            </button>
          )}
        </div>
      )}

      {/* TAB 3: HOMEPAGE SEO */}
      {tab === "seo" && (
        <div className="rti-card space-y-4 p-5 text-xs">
          <div>
            <h2 className="font-sans text-base font-bold">Metadata SEO Halaman Beranda (/)</h2>
            <p className="mt-0.5 text-[var(--text-secondary)]">
              Mengatur tag <code>&lt;title&gt;</code>, <code>meta description</code>, dan preview OpenGraph beranda di Google &amp; WhatsApp.
            </p>
          </div>
          <label className="grid gap-1 font-bold">
            SEO Title Beranda ({seo.seoTitle.length}/160 karakter — ideal 50–65)
            <input
              disabled={!canEdit || saving}
              maxLength={160}
              value={seo.seoTitle}
              onChange={(e) => setSeo({ ...seo, seoTitle: e.target.value })}
              placeholder="Pelatihan Perbankan & Jasa Keuangan 2027 — In-House, Sertifikasi & Kemitraan"
              className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 font-normal"
            />
          </label>
          <label className="grid gap-1 font-bold">
            Meta Description Beranda ({seo.seoDescription.length}/320 karakter — ideal 135–160)
            <textarea
              rows={3}
              disabled={!canEdit || saving}
              maxLength={320}
              value={seo.seoDescription}
              onChange={(e) => setSeo({ ...seo, seoDescription: e.target.value })}
              placeholder="Mitra strategis pelatihan SDM perbankan & LJK Indonesia. 12 Academy, 306 program berbasis regulasi OJK & BI..."
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 font-normal"
            />
          </label>

          {/* Live Google SERP Preview */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Pratinjau Google Search (SERP)
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#1a0dab] dark:text-[#8ab4f8]">
              {seo.seoTitle || "Pelatihan Perbankan & Jasa Keuangan 2027"} | RTI Institute
            </p>
            <p className="text-[11px] text-[#006621] dark:text-[#81c995]">https://rtiinstitute.id/</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {seo.seoDescription ||
                "Mitra strategis pelatihan SDM perbankan & LJK Indonesia. 12 Academy, 306 program berbasis regulasi OJK & BI."}
            </p>
          </div>

          {canEdit && (
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                savePayload(
                  { seo },
                  "Metadata SEO Beranda berhasil diperbarui dan langsung berlaku."
                )
              }
              className="min-h-[42px] rounded-xl bg-[var(--navy)] px-6 text-xs font-bold text-white"
            >
              {saving ? "Menyimpan..." : "Simpan SEO Beranda"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
