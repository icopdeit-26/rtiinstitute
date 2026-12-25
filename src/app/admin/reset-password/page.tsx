import type { Metadata } from "next";
import { AdminResetPasswordClient } from "@/components/admin/AdminResetPasswordClient";

export const metadata: Metadata = { title: "Reset Password Admin | RTI Institute", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function AdminResetPasswordPage() {
  return <AdminResetPasswordClient />;
}
