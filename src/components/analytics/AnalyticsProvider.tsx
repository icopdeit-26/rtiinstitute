"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { preferencesChanged, readBrowserPreferences } from "@/lib/analytics/browser-preferences";
import {
  analyticsContentView,
  analyticsLinkEvent,
  analyticsPagePath,
  isValidGaMeasurementId,
  sanitizeAnalyticsParams,
  type AnalyticsEventName,
} from "@/lib/analytics/events";

declare global {
  interface Window {
    [key: `ga-disable-${string}`]: boolean | undefined;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

export function AnalyticsProvider({ policyVersion }: { policyVersion: string }) {
  const pathname = usePathname();
  const lastPage = useRef<string | null>(null);
  useEffect(() => {
    if (!isValidGaMeasurementId(GA_MEASUREMENT_ID)) return;
    const measurementId = GA_MEASUREMENT_ID;
    const disableKey = `ga-disable-${measurementId}` as const;
    const safePath = analyticsPagePath(pathname ?? "");
    if (!safePath) { window[disableKey] = true; lastPage.current = null; return; }
    const siteUrl = `${window.location.origin}/`;
    const pageContext = { page_location: new URL(safePath, siteUrl).href, page_referrer: siteUrl, page_title: "RTI Institute" };
    let expirationTimer: ReturnType<typeof setTimeout> | undefined;

    const ensureGtagLoaded = () => {
      clearTimeout(expirationTimer);
      const prefs = readBrowserPreferences();
      const consent = prefs?.policyVersion === policyVersion && prefs.analytics;
      window[disableKey] = !consent;
      if (!consent) return false;
      expirationTimer = setTimeout(ensureGtagLoaded, Math.min(2_147_483_647, prefs.expiresAt - Date.now()));
      if (document.getElementById("rti-ga4-script")) return true;

      window.dataLayer = window.dataLayer ?? [];
      window.gtag = function gtag() {
        // Match the queue format consumed by gtag.js.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", measurementId, {
        ...pageContext,
        anonymize_ip: true,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        send_page_view: false,
      });

      const script = document.createElement("script");
      script.id = "rti-ga4-script";
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
      return true;
    };

    const trackPage = () => {
      if (!ensureGtagLoaded()) { lastPage.current = null; return; }
      if (lastPage.current !== pathname && typeof window.gtag === "function") {
        window.gtag("event", "page_view", pageContext);
        const view = analyticsContentView(pathname ?? "");
        if (view) window.gtag("event", view.name, { ...sanitizeAnalyticsParams(view.params), ...pageContext });
        lastPage.current = pathname;
      }
    };
    trackPage();

    const onConsentChanged = trackPage;

    const onAnalyticsEvent = (evt: Event) => {
      const custom = evt as CustomEvent<{
        name?: AnalyticsEventName;
        params?: Record<string, unknown>;
      }>;
      if (!custom.detail?.name) return;
      if (!ensureGtagLoaded() || typeof window.gtag !== "function") return;
      window.gtag("event", custom.detail.name, { ...sanitizeAnalyticsParams(custom.detail.params), ...pageContext });
    };

    // Satu pendengar untuk semua tautan WhatsApp dan konsultasi, sehingga CTA baru otomatis terukur.
    const onLinkClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      const name = link && analyticsLinkEvent(link.href, window.location.origin);
      if (!name || !ensureGtagLoaded() || typeof window.gtag !== "function") return;
      window.gtag("event", name, { placement: link.closest("header") ? "header" : link.closest("footer") ? "footer" : link.closest("main") ? "content" : "mobile_bar", ...pageContext });
    };

    document.addEventListener("click", onLinkClick, true);
    window.addEventListener(preferencesChanged, onConsentChanged);
    window.addEventListener("storage", onConsentChanged);
    window.addEventListener("rti:analytics", onAnalyticsEvent);
    return () => {
      clearTimeout(expirationTimer);
      document.removeEventListener("click", onLinkClick, true);
      window.removeEventListener(preferencesChanged, onConsentChanged);
      window.removeEventListener("storage", onConsentChanged);
      window.removeEventListener("rti:analytics", onAnalyticsEvent);
      window[disableKey] = true;
    };
  }, [policyVersion, pathname]);

  return null;
}
