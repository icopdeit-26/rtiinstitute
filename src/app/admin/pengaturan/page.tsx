import { requireAdminPagePermission } from "@/lib/auth/session";
import { getHeaderMenu, getSiteSettings } from "@/lib/cms/settings";
import { SettingsEditorClient } from "@/components/admin/SettingsEditorClient";

export default async function AdminSettingsPage() {
  await requireAdminPagePermission("settings:write");

  const [settings, headerMenu] = await Promise.all([
    getSiteSettings(),
    getHeaderMenu(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Parameter Global, Tema &amp; Navigasi Website
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Kelola seluruh identitas brand, kontak, DPO UU PDP, 11 token warna, parameter harga &amp; PPN, banner pengumuman, SLA sistem, dan menu header tanpa deploy ulang.
        </p>
      </div>
      <SettingsEditorClient initialSettings={settings} initialHeaderMenu={headerMenu} />
    </div>
  );
}
