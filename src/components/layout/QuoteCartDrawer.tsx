"use client";

import Link from "next/link";
import { ArrowRight, Lock, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildWhatsAppUrl } from "@/lib/utils";
import { formatPublishedPrice } from "@/lib/pricing/visibility";
import { usePricingEstimate } from "@/components/pricing/usePricingEstimate";
import { Modal } from "@/components/shared/Modal";

export function QuoteCartDrawer() {
  const {
    settings, locale, cartItems, cartOpen, setCartOpen, updateCartItem, removeFromCart, clearCart,
    canViewPrices, priceMode, openPriceUnlockModal,
  } = useApp();
  const isEn = locale === "en";
  const { result, loading, error } = usePricingEstimate(
    cartItems.map(({ refType, refId, format, participants, batches, flagshipOption }) => ({
      refType, refId, format, participants, batches, flagshipOption,
    })),
    cartOpen,
    canViewPrices ? priceMode : "locked",
  );
  if (!cartOpen) return null;

  const close = () => setCartOpen(false);
  const total = result?.estimate.total;
  const estimate = total && canViewPrices && total.kind === priceMode ? formatPublishedPrice(total) : null;
  const count = result?.totalClasses ?? cartItems.reduce((sum, item) => sum + (item.refType === "package" ? 0 : item.batches), 0);
  const requestOnly = settings.pricing.visibilityMode === "REQUEST_ONLY";
  const message = [
    `Halo Tim ${settings.brand.name}, saya ingin meminta penawaran resmi:`,
    ...cartItems.map((item, i) => {
      const batches = result?.estimate.lines[i]?.batches ?? item.batches;
      return `${i + 1}. [${item.code}] ${item.title} — ${item.format}, ${batches} batch, ${item.participants} peserta`;
    }),
    ...(estimate ? [`Estimasi indikatif: ${estimate} (${result?.disclaimer})`] : []),
  ].join("\n");

  return (
    <Modal label={isEn ? "Quote cart" : "Keranjang Penawaran"} onClose={close}
      className="flex justify-end bg-[#071528]/55 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[var(--border-strong)] bg-[var(--card-bg)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--navy)] text-[#E2C78E]">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold">{isEn ? "Quote Cart" : "Daftar Penawaran"}</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {isEn ? `${cartItems.length} items · ${count} classes` : `${cartItems.length} item · ${count} kelas`}
              </p>
            </div>
          </div>
          <button type="button" onClick={close} aria-label="Tutup daftar penawaran"
            className="grid h-10 w-10 place-items-center rounded-lg border border-[var(--border-strong)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-5">
          {cartItems.length === 0 && (
            <div className="my-auto flex flex-col items-center gap-3 text-center">
              <p className="text-sm font-bold">Daftar penawaran masih kosong</p>
              <Link href="/program" onClick={close} className="rounded-lg bg-[var(--navy)] px-5 py-2.5 text-xs font-semibold text-white">
                Jelajahi program
              </Link>
            </div>
          )}
          {cartItems.map((item, index) => {
            const line = result?.estimate.lines[index];
            const quantity = line?.batches ?? item.batches;
            const minimum = Math.max(item.minBatches ?? 1, quantity > item.batches ? quantity : 1);
            return (
              <div key={item.code} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] font-bold">{item.code}</span>
                    <p className="mt-1 text-sm font-bold">{item.title}</p>
                  </div>
                  <button type="button" onClick={() => removeFromCart(item.code)} aria-label={`Hapus ${item.title}`}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-[var(--surface-muted)]">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span>Batch</span>
                    <button type="button" disabled={quantity <= minimum || loading}
                      aria-label={`Kurangi batch ${item.title}`}
                      onClick={() => updateCartItem(item.code, { batches: Math.max(minimum, quantity - 1), minBatches: minimum })}
                      className="grid h-9 w-9 place-items-center rounded-md border border-[var(--border-strong)] disabled:opacity-40">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center font-mono font-bold tabular-nums">{quantity}</span>
                    <button type="button" disabled={quantity >= 100 || loading} aria-label={`Tambah batch ${item.title}`}
                      onClick={() => updateCartItem(item.code, { batches: quantity + 1, minBatches: minimum })}
                      className="grid h-9 w-9 place-items-center rounded-md border border-[var(--border-strong)] disabled:opacity-40">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  {line && canViewPrices && line.price.kind === priceMode && (
                    <span className="font-bold tabular-nums">{formatPublishedPrice(line.price, true)}</span>
                  )}
                </div>
              </div>
            );
          })}
          {loading && <p role="status" className="text-xs">Menghitung estimasi terbaru…</p>}
          {error && <p role="alert" className="text-xs text-red-700 dark:text-red-300">{error}</p>}
          {estimate && (
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4">
              <p className="text-xs font-bold">Estimasi Investasi Awal</p>
              <p className="mt-1 font-editorial text-xl font-semibold tabular-nums" aria-live="polite">{estimate}</p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">{result?.disclaimer}</p>
            </div>
          )}
          {cartItems.length > 0 && !canViewPrices && (
            <button type="button" onClick={() => openPriceUnlockModal("Keranjang Penawaran")}
              className="flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[var(--navy)] px-4 text-xs font-bold text-white">
              <Lock className="h-4 w-4" aria-hidden="true" />
              {requestOnly ? "Minta Penawaran Resmi" : "Buka Estimasi Penawaran"}
            </button>
          )}
          {result?.suggestPartnership && (
            <p className="rounded-lg border border-[#A8843E]/35 bg-[#A8843E]/10 px-3 py-2 text-xs">
              {result.partnershipSuggestionNote}
            </p>
          )}
        </div>

        <div className="space-y-2 border-t border-[var(--border-strong)] bg-[var(--surface)] p-5">
          {cartItems.length > 0 && (
            <a href={buildWhatsAppUrl(settings.contact.whatsappNumber, message)} target="_blank" rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0F766E] px-4 text-xs font-bold text-white">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {isEn ? "Send Quote via WhatsApp" : "Kirim Penawaran via WhatsApp"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          <div className="flex items-center gap-2">
            <Link href="/harga" onClick={close} className="grid min-h-10 flex-1 place-items-center rounded-lg border border-[var(--border-strong)] bg-[var(--card-bg)] px-3 text-xs font-semibold">
              {isEn ? "View Annual Plans" : "Lihat Paket Tahunan"}
            </Link>
            {cartItems.length > 0 && (
              <button type="button" onClick={clearCart} className="flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-semibold">
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {isEn ? "Clear" : "Kosongkan"}
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
