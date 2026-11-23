"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import type { ClientSiteSettings } from "@/lib/cms/settings";
import type { PricingFormat } from "@/lib/pricing/engine";
import type { PublishedPrice } from "@/lib/pricing/visibility";

export interface CartQuoteItem {
  refType: "program" | "flagship" | "package";
  refId: string;
  code: string;
  title: string;
  format: PricingFormat;
  participants: number;
  batches: number;
  minBatches?: number;
  flagshipOption?: "A" | "B" | "C";
}

export interface CompareProgramItem {
  id: string;
  code: string;
  slug: string;
  titleId: string;
  level: string;
  days: number;
  academyShort: string;
  academyColor: string;
  inhousePrice: PublishedPrice;
  publicPrice: PublishedPrice | null;
  deliverables: string[];
  topics: string[];
}

interface SavedProgram {
  code: string;
  title: string;
  slug?: string;
}

interface AppContextValue {
  settings: ClientSiteSettings;
  locale: "id" | "en";
  setLocale: (loc: "id" | "en") => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  selectedSegment: string | null;
  setSelectedSegment: (slug: string | null) => void;
  cartItems: CartQuoteItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: CartQuoteItem) => void;
  updateCartItem: (code: string, patch: Partial<CartQuoteItem>) => void;
  removeFromCart: (code: string) => void;
  clearCart: () => void;
  compareList: CompareProgramItem[];
  toggleCompare: (item: CompareProgramItem) => void;
  clearCompare: () => void;
  savedPrograms: SavedProgram[];
  toggleSaved: (program: SavedProgram) => void;
  canViewPrices: boolean;
  priceMode: "range" | "exact";
  unlockedLeadCode: string | null;
  priceModalOpen: boolean;
  priceModalContext: string | null;
  openPriceUnlockModal: (contextLabel?: string) => void;
  closePriceUnlockModal: () => void;
  markPriceUnlocked: (leadCode: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({
  settings,
  initialLocale = "id",
  initialPriceUnlocked = false,
  children,
}: {
  settings: ClientSiteSettings;
  initialLocale?: "id" | "en";
  initialPriceUnlocked?: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<"id" | "en">(initialLocale);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedSegment, setSelectedSegmentState] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartQuoteItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareList, setCompareList] = useState<CompareProgramItem[]>([]);
  const [savedPrograms, setSavedPrograms] = useState<SavedProgram[]>([]);
  const [unlockedLeadCode, setUnlockedLeadCode] = useState<string | null>(null);
  const [priceModalOpen, setPriceModalOpen] = useState(false);
  const [priceModalContext, setPriceModalContext] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const priceMode: "range" | "exact" = settings.pricing.visibilityMode === "RANGE" ? "range" : "exact";
  const canViewPrices =
    settings.pricing.visibilityMode === "PUBLIC" ||
    settings.pricing.visibilityMode === "RANGE" ||
    (settings.pricing.visibilityMode === "GATED" && initialPriceUnlocked);

  const openPriceUnlockModal = (contextLabel?: string) => {
    setPriceModalContext(contextLabel ?? null);
    setPriceModalOpen(true);
  };

  const closePriceUnlockModal = () => {
    setPriceModalOpen(false);
  };

  const markPriceUnlocked = (leadCode: string) => {
    setUnlockedLeadCode(leadCode);
    router.refresh();
  };

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
      const savedTheme = localStorage.getItem("rti_theme");
      if (savedTheme === "dark") {
        setDarkMode(true);
        document.documentElement.classList.add("dark");
      }
      const seg = localStorage.getItem("rti_segment");
      if (seg) setSelectedSegmentState(seg);
      const cartRaw = localStorage.getItem("rti_quote_cart");
      if (cartRaw) {
        const parsed: unknown = JSON.parse(cartRaw);
        if (Array.isArray(parsed)) {
          const restored: CartQuoteItem[] = parsed.flatMap((item): CartQuoteItem[] => {
            if (!item || !["program", "flagship", "package"].includes(item.refType)
              || typeof item.refId !== "string" || typeof item.code !== "string"
              || typeof item.title !== "string" || !["INHOUSE", "PUBLIC", "ONLINE", "HYBRID", "WEBINAR"].includes(item.format)) return [];
            return [{
              refType: item.refType, refId: item.refId, code: item.code, title: item.title, format: item.format,
              participants: Number.isSafeInteger(item.participants) && item.participants > 0 && item.participants <= 500 ? item.participants : 25,
              batches: Number.isSafeInteger(item.batches) && item.batches > 0 ? Math.min(item.batches, 100) : 1,
              minBatches: Number.isSafeInteger(item.minBatches) && item.minBatches > 0 ? Math.min(item.minBatches, 100) : undefined,
              flagshipOption: ["A", "B", "C"].includes(item.flagshipOption) ? item.flagshipOption : undefined,
            }];
          }).slice(0, 50);
          setCartItems(restored);
          localStorage.setItem("rti_quote_cart", JSON.stringify(restored));
        }
      }
      const savedRaw = localStorage.getItem("rti_saved_programs");
      if (savedRaw) {
        const saved: unknown = JSON.parse(savedRaw);
        if (Array.isArray(saved)) {
          const restored = new Map<string, SavedProgram>();
          for (const item of saved) {
            const code = typeof item === "string" ? item : item?.code;
            const title = typeof item?.title === "string" ? item.title : code;
            const slug = typeof item?.slug === "string" && /^[a-z0-9][a-z0-9_-]*$/i.test(item.slug) ? item.slug : undefined;
            if (typeof code === "string" && code.length >= 3 && code.length <= 32) {
              restored.set(code, { code, title, slug });
            }
          }
          setSavedPrograms([...restored.values()]);
        }
      }
      const loc = localStorage.getItem("rti_locale");
      if ((loc === "id" || loc === "en") && loc !== initialLocale) {
        setLocaleState(loc);
        document.cookie = `rti_locale=${loc}; path=/; max-age=31536000; SameSite=Lax`;
        document.documentElement.lang = loc;
        router.refresh();
      }
      } catch {
        // Ignore storage errors.
      }
    });
    return () => window.cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const setLocale = (loc: "id" | "en") => {
    setLocaleState(loc);
    try {
      localStorage.setItem("rti_locale", loc);
      document.cookie = `rti_locale=${loc}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = loc;
    } catch {
      // ignore
    }
    router.refresh();
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem("rti_theme", next ? "dark" : "light");
      } catch {
        // ignore
      }
      return next;
    });
  };

  const setSelectedSegment = (slug: string | null) => {
    setSelectedSegmentState(slug);
    try {
      if (slug) localStorage.setItem("rti_segment", slug);
      else localStorage.removeItem("rti_segment");
    } catch {
      // ignore
    }
  };

  const persistCart = (next: CartQuoteItem[]) => {
    setCartItems(next);
    try {
      localStorage.setItem("rti_quote_cart", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addToCart = (item: CartQuoteItem) => {
    const exists = cartItems.find((i) => i.code === item.code);
    if (exists) {
      const batches = Math.min(100, Math.max(exists.batches, item.minBatches ?? 1) + 1);
      persistCart(
        cartItems.map((i) => (i.code === item.code ? { ...i, ...item, batches } : i))
      );
      showToast(`${item.code} di keranjang (total ${batches} batch)`);
    } else if (cartItems.length >= 50) {
      showToast("Maksimal 50 item di keranjang penawaran.");
    } else {
      persistCart([...cartItems, item]);
      showToast(`${item.code} masuk ke Keranjang Penawaran`);
    }
  };

  const updateCartItem = (code: string, patch: Partial<CartQuoteItem>) => {
    persistCart(cartItems.map((i) => (i.code === code ? { ...i, ...patch } : i)));
  };

  const removeFromCart = (code: string) => {
    persistCart(cartItems.filter((i) => i.code !== code));
  };

  const clearCart = () => persistCart([]);

  const toggleCompare = (item: CompareProgramItem) => {
    setCompareList((prev) => {
      if (prev.some((p) => p.code === item.code)) {
        return prev.filter((p) => p.code !== item.code);
      }
      if (prev.length >= 3) {
        showToast("Maksimal 3 program untuk dibandingkan berdampingan");
        return prev;
      }
      showToast(`${item.code} ditambahkan ke perbandingan (${prev.length + 1}/3)`);
      return [...prev, item];
    });
  };

  const clearCompare = () => setCompareList([]);

  const toggleSaved = (program: SavedProgram) => {
    const { code } = program;
    const wasSaved = savedPrograms.some((item) => item.code === code);
    const next = wasSaved ? savedPrograms.filter((item) => item.code !== code) : [program, ...savedPrograms];
    setSavedPrograms(next);
    try {
      localStorage.setItem("rti_saved_programs", JSON.stringify(next));
    } catch {
      // The current page can still use the saved list.
    }
    showToast(wasSaved ? `${code} dihapus dari tersimpan` : `${code} disimpan`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider
        value={{
          settings,
          locale,
          setLocale,
          darkMode,
          toggleDarkMode,
          selectedSegment,
          setSelectedSegment,
          cartItems,
          cartOpen,
          setCartOpen,
          addToCart,
          updateCartItem,
          removeFromCart,
          clearCart,
          compareList,
          toggleCompare,
          clearCompare,
          savedPrograms,
          toggleSaved,
          canViewPrices,
          priceMode,
          unlockedLeadCode,
          priceModalOpen,
          priceModalContext,
          openPriceUnlockModal,
          closePriceUnlockModal,
          markPriceUnlocked,
          toastMessage,
          showToast,
        }}
      >
        {children}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 right-4 z-[90] max-w-sm rounded-2xl border border-white/15 bg-[var(--navy)]/95 px-4 py-3 text-sm font-medium text-white shadow-2xl backdrop-blur-md md:bottom-6"
          >
            {toastMessage}
          </div>
        )}
      </AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}
