import { NextResponse } from "next/server";
import { z } from "zod";
import { getSiteSettings } from "@/lib/cms/settings";
import { FREE_EMAIL_DOMAINS, formError, readPublicForm, savePublicSubmission } from "@/lib/leads/public-submissions";
import { issuePriceAccessCookie } from "@/lib/auth/price-access";

const UnlockSchema = z.object({
  name: z.string().trim().min(2, "Nama lengkap wajib diisi").max(120),
  organization: z.string().trim().min(2, "Nama institusi / perusahaan wajib diisi").max(160),
  title: z.string().trim().min(2, "Jabatan wajib diisi").max(120),
  email: z.string().trim().max(254).email("Format email tidak valid"),
  whatsapp: z.string().trim().min(9, "Nomor WhatsApp minimal 9 digit").max(24),
  segment: z.string().trim().max(80).optional().default("bank-umum-bpd"),
  contextLabel: z.string().max(200).optional(),
  pdpConsent: z.literal(true, {
    error: "Persetujuan pemrosesan data sesuai UU PDP wajib dicentang",
  }),
});

function computeInitialLeadScore(input: {
  segment: string;
  title: string;
  email: string;
}): number {
  let score = 20; // Price unlock high-intent signal
  if (["bank-umum-bpd", "bumn-bumd-korporasi", "asuransi-dana-pensiun"].includes(input.segment)) {
    score += 20;
  }
  if (/direk|kepala|head|vp|svp|gm|chief|manager/i.test(input.title)) {
    score += 20;
  }
  const domain = input.email.split("@")[1]?.toLowerCase() || "";
  if (FREE_EMAIL_DOMAINS.has(domain)) {
    score -= 10;
  }
  return Math.max(0, score);
}

export async function POST(request: Request) {
  try {
    const { body, clientIp } = await readPublicForm(request, 8 * 1024);
    const settings = await getSiteSettings();
    if (settings.pricing.visibilityMode === "REQUEST_ONLY") {
      return NextResponse.json({ error: "Estimasi harga tersedia melalui penawaran resmi tim RTI." }, { status: 403 });
    }
    const parsed = UnlockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data belum lengkap" }, { status: 400 });
    }
    const data = parsed.data;
    const submission = await savePublicSubmission({
      request, clientIp, kind: "PRICE_UNLOCK", payload: data, policyVersion: settings.pdp.policyVersion,
      contact: { name: data.name, email: data.email, title: data.title, organization: data.organization, whatsapp: data.whatsapp },
      source: "FORM", stage: "NEW", segment: data.segment, score: computeInitialLeadScore(data),
      summary: () => data.contextLabel ? "Permintaan akses estimasi harga: " + data.contextLabel : "Permintaan akses estimasi harga",
    });
    await issuePriceAccessCookie({
      leadCode: submission.lead.code, organization: submission.organization, email: data.email.toLowerCase(),
    }, request);
    return NextResponse.json({ ok: true, leadCode: submission.lead.code, organization: submission.organization });
  } catch (error) {
    return formError(error, "Gagal memproses permintaan akses estimasi harga", "pricing");
  }
}
