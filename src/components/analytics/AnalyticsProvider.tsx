"use client";

import { useEffect } from "react";
import {
  isValidGaMeasurementId,
  sanitizeAnalyticsParams,
  type AnalyticsEventName,
} from "@/lib/analytics/events";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

function hasAnalyticsConsent(policyVersion: string): boolean {
  try {
    if (localStorage.getItem("rti_pdp_consent_v") !== policyVersion) return false;
    const prefs = JSON.parse(localStorage.getItem("rti_pdp_prefs") ?? "{}") as {
      analytics?: boolean;
    };
    return prefs.analytics === true;
  } catch {
    return false;
  }
}

export function AnalyticsProvider({ policyVersion }: { policyVersion: string }) {
  useEffect(() => {
    if (!isValidGaMeasurementId(GA_MEASUREMENT_ID)) return;
    const measurementId = GA_MEASUREMENT_ID;

    const ensureGtagLoaded = () => {
      if (!hasAnalyticsConsent(policyVersion)) return false;
      if (document.getElementById("rti-ga4-script")) return true;

      window.dataLayer = window.dataLayer ?? [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", measurementId, {
        anonymize_ip: true,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });

      const script = document.createElement("script");
      script.id = "rti-ga4-script";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
      return true;
    };

    ensureGtagLoaded();

    const onConsentChanged = () => {
      ensureGtagLoaded();
    };

    const onAnalyticsEvent = (evt: Event) => {
      const custom = evt as CustomEvent<{
        name?: AnalyticsEventName;
        params?: Record<string, unknown>;
      }>;
      if (!custom.detail?.name) return;
      if (!hasAnalyticsConsent(policyVersion)) return;
      if (!ensureGtagLoaded() || typeof window.gtag !== "function") return;
      window.gtag("event", custom.detail.name, sanitizeAnalyticsParams(custom.detail.params));
    };

    window.addEventListener("rti-consent-updated", onConsentChanged);
    window.addEventListener("rti:analytics", onAnalyticsEvent);
    return () => {
      window.removeEventListener("rti-consent-updated", onConsentChanged);
      window.removeEventListener("rti:analytics", onAnalyticsEvent);
    };
  }, [policyVersion]);

  return null;
}
