import { AdminResetPasswordClient } from "@/components/admin/AdminResetPasswordClient";

export default async function AdminResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  const value = typeof token === "string" && /^[a-f0-9]{64}$/i.test(token) ? token : "";
  return <AdminResetPasswordClient token={value} />;
}
