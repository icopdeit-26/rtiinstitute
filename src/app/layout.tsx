import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import { headers } from "next/headers";
import type { CSSProperties } from "react";
import "./globals.css";
import { getClientSiteSettings, getSiteSettings } from "@/lib/cms/settings";
import { getPriceAccessSession } from "@/lib/auth/price-access";
import { getServerLocale } from "@/lib/i18n/locale";
import { buildRootMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildOrganizationJsonLd, buildWebSiteJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";
import { AppProviders } from "@/components/providers/AppProviders";
import { PriceUnlockModal } from "@/components/shared/PriceUnlockModal";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildRootMetadata(settings);
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, priceAccess, locale, requestHeaders] = await Promise.all([
    getSiteSettings(),
    getPriceAccessSession(),
    getServerLocale(),
    headers(),
  ]);
  const siteUrl = resolveSiteUrl(settings);
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const orgJsonLd = buildOrganizationJsonLd(settings, siteUrl);
  const webSiteJsonLd = buildWebSiteJsonLd(settings, siteUrl);

  const theme = {
    "--navy": settings.theme.navy,
    "--royal": settings.theme.royal,
    "--gold": settings.theme.gold,
    "--teal": settings.theme.teal,
    "--surface": settings.theme.surface,
    "--surface-muted": settings.theme.surfaceMuted,
    "--level-basic": settings.theme.levelBasic,
    "--level-intermediate": settings.theme.levelIntermediate,
    "--level-advanced": settings.theme.levelAdvanced,
    "--level-executive-bg": settings.theme.levelExecutiveBg,
    "--level-executive-text": settings.theme.levelExecutiveText,
  } as CSSProperties;

  return (
    <html lang={locale} className={`${jakarta.variable} ${fraunces.variable}`} style={theme} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(webSiteJsonLd) }}
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--royal)] selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-[var(--navy)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          {locale === "en" ? "Skip to main content" : "Lewati ke konten utama"}
        </a>
        <AppProviders
          settings={getClientSiteSettings(settings)}
          initialLocale={locale}
          initialPriceUnlocked={Boolean(priceAccess)}
        >
          {children}
          <PriceUnlockModal />
        </AppProviders>
      </body>
    </html>
  );
}
