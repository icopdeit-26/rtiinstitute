import { NextResponse } from "next/server";
import { z } from "zod";
import { getSiteSettings } from "@/lib/cms/settings";
import { INQUIRY_NEED_KEYS, INQUIRY_NEEDS, parseInquiryContact } from "@/lib/leads/inquiry-needs";
import { notifyTeamAfterResponse } from "@/lib/leads/notifications";
import { formError, readPublicForm, savePublicSubmission } from "@/lib/leads/public-submissions";

const InquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  organization: z.string().trim().min(2).max(160),
  // `email` tetap diterima agar halaman yang terbuka sebelum rilis ini masih dapat mengirim.
  contact: z.string().trim().max(254).optional(),
  email: z.string().trim().max(254).optional(),
  need: z.enum(INQUIRY_NEED_KEYS).optional(),
  topic: z.string().trim().max(220).optional(),
  message: z.string().trim().max(1000).optional(),
  source: z.string().regex(/^[a-z0-9_-]{1,64}$/).optional(),
  // Kolom jebakan: tidak terlihat oleh pengunjung, hanya terisi oleh bot.
  website: z.string().max(200).optional(),
  pdpConsent: z.literal(true),
}).refine((data) => Boolean(data.need || (data.topic && data.topic.length >= 5)));

export async function POST(request: Request) {
  try {
    const { body, clientIp } = await readPublicForm(request, 8 * 1024);
    const parsed = InquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Mohon lengkapi nama, institusi, kontak, jenis kebutuhan, dan persetujuan privasi." }, { status: 400 });
    }
    const { website, ...data } = parsed.data;
    if (website) return NextResponse.json({ error: "Pengajuan tidak dapat diproses. Hubungi kami melalui WhatsApp." }, { status: 400 });
    const contact = parseInquiryContact(data.contact ?? data.email ?? "");
    if (!contact) {
      return NextResponse.json({ error: "Isi alamat email atau nomor WhatsApp yang benar, misalnya nama@bank.co.id atau 0812xxxxxxx.", field: "contact" }, { status: 400 });
    }

    const needLabel = data.need ? INQUIRY_NEEDS[data.need].id : "";
    const title = data.topic || needLabel;
    const settings = await getSiteSettings();
    const submission = await savePublicSubmission({
      request, clientIp, kind: "TOPIC", payload: { ...data, requestType: "QUICK_INQUIRY" },
      policyVersion: settings.pdp.policyVersion,
      contact: { name: data.name, organization: data.organization, title: "", ...contact },
      source: "FORM", stage: "NEW", segment: "unspecified", score: 25,
      summary: (code) => `Konsultasi awal [${code}]: ${needLabel && needLabel !== title ? `${needLabel}, ${title}` : title}`,
      formRecord: (code) => ({
        organizationName: data.organization, unitName: "", kpiText: null,
        gapsJson: {
          requestType: "QUICK_INQUIRY", requestCode: code, topicTitle: title,
          ...(needLabel ? { needType: needLabel } : {}),
          ...(data.message ? { message: data.message } : {}),
          ...(data.source ? { formSource: data.source } : {}),
        },
        requestedPrograms: [{ type: "QUICK_INQUIRY", title }],
      }),
    });
    notifyTeamAfterResponse();
    return NextResponse.json({ ok: true, referenceCode: submission.referenceCode }, { status: 201 });
  } catch (error) {
    return formError(error, "Pengajuan belum berhasil. Silakan coba kembali.", "inquiry");
  }
}
