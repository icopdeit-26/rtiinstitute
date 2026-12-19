import { NextResponse } from "next/server";
import { z } from "zod";
import { getSiteSettings } from "@/lib/cms/settings";
import { formError, readPublicForm, savePublicSubmission } from "@/lib/leads/public-submissions";

const InquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  organization: z.string().trim().min(2).max(160),
  email: z.string().trim().max(254).email(),
  topic: z.string().trim().min(5).max(220),
  pdpConsent: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const { body, clientIp } = await readPublicForm(request, 8 * 1024);
    const parsed = InquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Mohon lengkapi nama, institusi, email, topik, dan persetujuan privasi." }, { status: 400 });
    }
    const data = parsed.data;
    const settings = await getSiteSettings();
    const submission = await savePublicSubmission({
      request, clientIp, kind: "TOPIC", payload: { ...data, requestType: "QUICK_INQUIRY" },
      policyVersion: settings.pdp.policyVersion,
      contact: { name: data.name, email: data.email, organization: data.organization, title: "", whatsapp: "" },
      source: "FORM", stage: "NEW", segment: "unspecified", score: 25,
      summary: (code) => "Konsultasi awal [" + code + "]: " + data.topic,
      formRecord: (code) => ({
        organizationName: data.organization, unitName: "", kpiText: null,
        gapsJson: { requestType: "QUICK_INQUIRY", requestCode: code, topicTitle: data.topic },
        requestedPrograms: [{ type: "QUICK_INQUIRY", title: data.topic }],
      }),
    });
    return NextResponse.json({ ok: true, referenceCode: submission.referenceCode }, { status: 201 });
  } catch (error) {
    return formError(error, "Pengajuan belum berhasil. Silakan coba kembali.", "inquiry");
  }
}
