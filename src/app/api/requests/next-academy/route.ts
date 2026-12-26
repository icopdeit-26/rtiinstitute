import { NextResponse } from "next/server";

// Single-intake cutover. Never forward POST bodies or contact information between domains.
export async function POST() {
  return NextResponse.json({
    error: "Pra-pendaftaran telah dipindahkan ke portal CAMSRTI. Silakan gunakan formulir khusus NeXT Academy di https://cams.rtiinstitute.id/next-academy/register.",
    registrationUrl: "https://cams.rtiinstitute.id/next-academy/register",
  }, { status: 410, headers: { "Cache-Control": "no-store" } });
}
