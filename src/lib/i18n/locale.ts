import { cookies } from "next/headers";

export type Locale = "id" | "en";

export const LOCALE_COOKIE_NAME = "rti_locale";

export async function getServerLocale(): Promise<Locale> {
  try {
    const store = await cookies();
    const raw = store.get(LOCALE_COOKIE_NAME)?.value;
    if (raw === "en" || raw === "id") return raw;
  } catch {
    // fallback during static generation
  }
  return "id";
}

export function t<T>(locale: Locale, idVal: T, enVal: T): T {
  return locale === "en" ? enVal : idVal;
}
