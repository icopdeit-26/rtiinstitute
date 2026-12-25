import React from "react";
import { prisma } from "@/lib/db/prisma";
import { getHeaderMenu, getSiteSettings } from "@/lib/cms/settings";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { QuoteCartDrawer } from "@/components/layout/QuoteCartDrawer";
import { CompareDrawer } from "@/components/catalog/CompareDrawer";
import { PdpConsentBanner } from "@/components/shared/PdpConsentBanner";
import { AnalyticsProvider } from "@/components/analytics/AnalyticsProvider";
import { WebMcpTools } from "@/components/seo/WebMcpTools";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, menuItems, academies] = await Promise.all([
    getSiteSettings(),
    getHeaderMenu(),
    prisma.academy.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: {
        code: true,
        slug: true,
        shortName: true,
        colorHex: true,
        _count: { select: { programs: { where: { status: "PUBLISHED", deletedAt: null } } } },
      },
    }),
  ]);

  const academyLinks = academies.map((a) => ({
    code: a.code,
    slug: a.slug,
    shortName: a.shortName,
    colorHex: a.colorHex,
    programCount: a._count.programs,
  }));

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader menuItems={menuItems} academies={academyLinks} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <MobileBottomBar />
      <QuoteCartDrawer />
      <CompareDrawer />
      <PdpConsentBanner currentPolicyVersion={settings.pdp.policyVersion} />
      <AnalyticsProvider policyVersion={settings.pdp.policyVersion} />
      <WebMcpTools />
    </div>
  );
}
