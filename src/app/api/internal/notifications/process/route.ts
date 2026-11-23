import { NextResponse } from "next/server";
import { notificationWorkerAuthorized, processLeadNotifications } from "@/lib/leads/notifications";

const headers = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  const token = process.env.RTI_NOTIFICATION_WORKER_TOKEN?.trim() ?? "";
  if (token.length < 32 || !notificationWorkerAuthorized(request.headers.get("authorization"), token)) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 401, headers });
  }
  const relay = URL.parse(process.env.RTI_NOTIFICATION_WEBHOOK_URL?.trim() ?? "");
  const secret = process.env.RTI_NOTIFICATION_WEBHOOK_SECRET?.trim() ?? "";
  if (!relay || relay.protocol !== "https:" || relay.username || relay.password || relay.hash || secret.length < 32) {
    return NextResponse.json({ error: "Relay belum siap" }, { status: 503, headers });
  }
  try {
    const result = await processLeadNotifications({ relay, secret });
    return NextResponse.json(result, { headers });
  } catch (error) {
    console.error("Lead notifications failed", { errorType: error instanceof Error ? error.name : "Unknown" });
    return NextResponse.json({ error: "Antrean belum dapat diproses" }, { status: 503, headers });
  }
}
