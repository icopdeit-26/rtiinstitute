"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Headphones, MessageCircle, Search, ShoppingBag } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildInterestMessage, buildWhatsAppUrl } from "@/lib/utils";

const ITEM_CLASS =
  "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] aria-[current=page]:text-[var(--text-primary)]";

/** Halaman dengan judul spesifik yang layak dibawa ke pesan WhatsApp. */
const SUBJECT_PAGES = /^\/(program|flagship|pathway|academy|topik)\/./;

export function MobileBottomBar() {
  const { settings, cartItems, setCartOpen } = useApp();
  const pathname = usePathname();
  const whatsappUrl = (subject?: string | null) =>
    buildWhatsAppUrl(settings.contact.whatsappNumber, buildInterestMessage(settings.brand.name, subject));

  return (
    <nav
      aria-label="Navigasi cepat mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border-subtle)] bg-[var(--card-bg)] pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto grid max-w-xl grid-cols-5">
        <Link
          href="/program?focus=search#catalog-search"
          onClick={() => document.getElementById("catalog-search")?.focus()}
          className={ITEM_CLASS}
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          Cari
        </Link>
        <Link href="/program" aria-current={pathname === "/program" ? "page" : undefined} className={ITEM_CLASS}>
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          Program
        </Link>
        <button type="button" onClick={() => setCartOpen(true)} className={`relative ${ITEM_CLASS}`}>
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          Penawaran
          {cartItems.length > 0 && (
            <span className="absolute right-3 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D4B474] px-1 text-[10px] font-extrabold text-[#10243D]">
              {cartItems.length}
            </span>
          )}
        </button>
        <Link
          href="/kontak#quick-inquiry"
          aria-current={pathname === "/kontak" ? "page" : undefined}
          className={ITEM_CLASS}
        >
          <Headphones className="h-5 w-5" aria-hidden="true" />
          Konsultasi
        </Link>
        <a
          href={whatsappUrl()}
          onClick={(event) => {
            // Selalu ditetapkan ulang: bilah ini bertahan saat berpindah halaman, sehingga judul lama tidak boleh tersisa.
            event.currentTarget.href = whatsappUrl(
              SUBJECT_PAGES.test(pathname) ? document.querySelector("main h1")?.textContent : null,
            );
          }}
          target="_blank"
          rel="noopener noreferrer"
          className={`${ITEM_CLASS} !text-[var(--teal)]`}
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          WhatsApp
        </a>
      </div>
    </nav>
  );
}
