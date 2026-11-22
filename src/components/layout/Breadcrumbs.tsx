"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export function Breadcrumbs({
  items,
}: {
  items: Array<{ label: string; href?: string }>;
}) {
  const { locale } = useApp();
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
      <Link href="/" className="hover:text-[var(--royal)]">
        {locale === "en" ? "Home" : "Beranda"}
      </Link>
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          {item.href ? (
            <Link href={item.href} className="hover:text-[var(--royal)]">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-[var(--text-primary)]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
