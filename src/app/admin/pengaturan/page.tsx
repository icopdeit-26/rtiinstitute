import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { getSiteSettings } from "@/lib/cms/settings";
import { SettingsEditorClient } from "@/components/admin/SettingsEditorClient";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session || !session.totpVerified) redirect("/admin/login");
  if (!hasPermission(session.roleCode, "settings:write")) redirect("/admin");

  const settings = await getSiteSettings();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-bold text-[var(--text-primary)]">
          Parameter Global &amp; Tema Desain
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Seluruh kontak, nomor WhatsApp, warna brand, PPN, dan teks disclaimer dikelola dari sini tanpa perlu deploy ulang.
        </p>
      </div>
      <SettingsEditorClient initialSettings={settings} />
    </div>
  );
}
