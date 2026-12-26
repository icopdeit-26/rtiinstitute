"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  DollarSign,
  Inbox,
  ExternalLink,
  FileClock,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  SearchCheck,
  Settings,
  Users,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/auth/session";
import { hasPermission, type Permission } from "@/lib/auth/rbac";

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: Permission;
}> = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard:read" },
  { href: "/admin/katalog", label: "Katalog & Excel", icon: BookOpen, permission: "catalog:read" },
  { href: "/admin/perangkat-training", label: "Silabus & Perangkat", icon: FolderKanban, permission: "catalog:read" },
  { href: "/admin/harga", label: "Harga & Simulator", icon: DollarSign, permission: "pricing:read" },
  { href: "/admin/prospek", label: "Prospek", icon: Inbox, permission: "crm:manage" },
  { href: "/admin/trainer", label: "Associate Trainer", icon: Users, permission: "trainers:manage" },
  { href: "/admin/halaman", label: "Page Builder", icon: LayoutTemplate, permission: "pages:read" },
  { href: "/admin/seo", label: "SEO & Konten", icon: SearchCheck, permission: "pages:read" },
  { href: "/admin/segmen", label: "10 Segmen", icon: Globe, permission: "catalog:read" },
  { href: "/admin/pengaturan", label: "Parameter & Tema", icon: Settings, permission: "settings:write" },
  { href: "/admin/audit", label: "Audit Log", icon: FileClock, permission: "audit:read" },
];

export function AdminShell({
  session,
  children,
}: {
  session: AdminSessionPayload;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      window.location.replace("/admin/login");
    } catch {
      setLogoutError("Gagal keluar dari panel admin. Coba lagi.");
    } finally {
      setLoggingOut(false);
    }
  }

  const links = NAV_ITEMS.filter((item) => hasPermission(session.roleCode, item.permission)).map((item) => {
    const Icon = item.icon;
    const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={() => { if (mobileMenu.current) mobileMenu.current.open = false; }}
        className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 text-xs font-semibold transition ${
          active ? "bg-white/15 text-[var(--gold)]" : "text-white/80 hover:bg-white/10 hover:text-white"
        }`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
        {item.label}
      </Link>
    );
  });

  const actions = (
    <div className="space-y-1 border-t border-white/10 p-3">
      <Link
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-xs font-semibold text-white/80 hover:bg-white/10"
      >
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        Lihat Website Publik
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="flex min-h-[40px] w-full items-center gap-2 rounded-xl px-3 text-xs font-semibold text-red-300 hover:bg-white/10 disabled:opacity-60"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        {loggingOut ? "Sedang keluar…" : "Keluar"}
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--surface)]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--navy)] text-white lg:flex">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-5">
          <Image
            src="/brand/rti-emblem.png"
            alt="Logo RTI Institute"
            width={34}
            height={34}
            className="h-8 w-8 shrink-0 object-contain"
          />
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-white">RTI Institute Admin</p>
            <p className="mt-0.5 text-[11px] font-semibold text-[var(--gold)]">{session.roleCode}</p>
            <p className="mt-0.5 truncate text-[11px] text-white/60">{session.email}</p>
          </div>
        </div>

        <nav aria-label="Navigasi admin" className="flex-1 space-y-1 p-3">{links}</nav>
        {actions}
      </aside>

      <div className="min-w-0 flex-1">
        <details ref={mobileMenu} className="bg-[var(--navy)] text-white lg:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 px-5 text-sm font-extrabold">
            <Menu className="h-4 w-4" aria-hidden="true" />
            Menu Admin
          </summary>
          <nav aria-label="Navigasi admin seluler" className="space-y-1 p-3">{links}</nav>
          {actions}
        </details>
        <main id="main-content" className="p-5 sm:p-8">
          {logoutError && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{logoutError}</p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
