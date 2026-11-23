const preferencesKey = "rti_pdp_prefs";
export const preferencesChanged = "rti-consent-updated";

type BrowserPreferences = {
  policyVersion: string;
  expiresAt: number;
  analytics: boolean;
  marketing: boolean;
};

export function readBrowserPreferences(): BrowserPreferences | null {
  try {
    const value = JSON.parse(localStorage.getItem(preferencesKey) ?? "null");
    if (typeof value?.policyVersion !== "string" || !Number.isFinite(value.expiresAt) || value.expiresAt <= Date.now()) return null;
    return {
      policyVersion: value.policyVersion,
      expiresAt: value.expiresAt,
      analytics: value.analytics === true,
      marketing: value.marketing === true,
    };
  } catch {
    return null;
  }
}

export function storeBrowserPreferences(preferences: BrowserPreferences) {
  localStorage.setItem(preferencesKey, JSON.stringify(preferences));
  window.dispatchEvent(new Event(preferencesChanged));
}
