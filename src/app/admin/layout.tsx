import React from "react";
import { getAdminSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session || !session.totpVerified) {
    // /admin/login renders inside this layout without shell
    return <>{children}</>;
  }

  return <AdminShell session={session}>{children}</AdminShell>;
}
