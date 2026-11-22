import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import { headers } from "next/headers";
import type { CSSProperties } from "react";
import "./globals.css";
import { getSiteSettings } from "@/lib/cms/settings";
import { getPriceAccessSession } from "@/lib/auth/price-access";
import { getServerLocale } from "@/lib/i18n/locale";
import { canIndexPublicSite, getPublicSiteOrigin } from "@/lib/seo/publication";
import { buildOrganizationJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";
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
  const indexed = canIndexPublicSite(settings);
  return {
    metadataBase: getPublicSiteOrigin() ?? new URL(`https://${settings.brand.websiteDomain}`),
    robots: { index: indexed, follow: indexed },
    title: {
      default: `${settings.brand.name} — ${settings.brand.positioning}`,
      template: `%s | ${settings.brand.name}`,
    },
    description: `${settings.brand.tagline} ${settings.brand.brandPromise}`,
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: settings.brand.name,
      title: `${settings.brand.name} — Learning Commerce & Strategic Human Capital Partner`,
      description: settings.brand.tagline,
    },
  };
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
  const orgJsonLd = buildOrganizationJsonLd(settings);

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
          nonce={requestHeaders.get("x-nonce") ?? undefined}
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(orgJsonLd) }}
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
          settings={settings}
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
