"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Headphones, MessageCircle, Search, ShoppingBag } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildWhatsAppUrl } from "@/lib/utils";

export function MobileBottomBar() {
  const { settings, cartItems, setCartOpen } = useApp();
  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsappNumber,
    `Halo Tim ${settings.brand.name}, saya membutuhkan rekomendasi program pelatihan.`
  );

  return (
    <nav
      aria-label="Navigasi cepat mobile"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--border-subtle)] bg-[var(--card-bg)]/95 backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-5">
        <Link
          href="/program?focus=search#catalog-search"
          onClick={() => document.getElementById("catalog-search")?.focus()}
          className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--royal)]"
        >
          <Search className="h-4 w-4" />
          Cari
        </Link>
        <Link
          href="/program"
          className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--royal)]"
        >
          <BookOpen className="h-4 w-4" />
          Program
        </Link>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-[var(--navy)] dark:text-[var(--gold)]"
        >
          <ShoppingBag className="h-4 w-4" />
          Penawaran
          {cartItems.length > 0 && (
            <span className="absolute right-3 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--gold)] px-1 text-[10px] font-extrabold text-[#10243D]">
              {cartItems.length}
            </span>
          )}
        </button>
        <Link
          href="/kontak#konsultasi"
          className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--royal)]"
        >
          <Headphones className="h-4 w-4" />
          Konsultasi
        </Link>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-[var(--teal)]"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </nav>
  );
}
