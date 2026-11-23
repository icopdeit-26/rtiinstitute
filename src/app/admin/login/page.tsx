import { redirect } from "next/navigation";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";
import { getAdminSession } from "@/lib/auth/session";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const [{ next }, session] = await Promise.all([searchParams, getAdminSession()]);
  const localOrigin = "https://rti.example.invalid";
  const destination = typeof next === "string" && next.startsWith("/") ? URL.parse(next, localOrigin) : null;
  const returnPath = destination?.origin === localOrigin &&
    (destination.pathname === "/admin" || destination.pathname.startsWith("/admin/")) &&
    !destination.pathname.startsWith("/admin/login")
    ? destination.pathname + destination.search
    : "/admin";

  if (session) redirect(returnPath);
  return <AdminLoginClient returnPath={returnPath} />;
}
