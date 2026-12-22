import type { Metadata } from "next";
import { AdminResetPasswordClient } from "@/components/admin/AdminResetPasswordClient";

export const metadata: Metadata = { title: "Reset Password Admin | RTI Institute", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function AdminResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  const value = typeof token === "string" && /^[a-f0-9]{64}$/i.test(token) ? token : "";
  return <AdminResetPasswordClient token={value} />;
}
