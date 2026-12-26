import { NextResponse } from "next/server";
import { z } from "zod";
import { getSiteSettings } from "@/lib/cms/settings";
import { notifyTeamAfterResponse } from "@/lib/leads/notifications";
import { FREE_EMAIL_DOMAINS, formError, readPublicForm, savePublicSubmission } from "@/lib/leads/public-submissions";

const CustomTopicSchema = z.object({
  topicTitle: z
    .string()
    .trim()
    .min(3, "Judul atau tema pelatihan minimal 3 karakter")
    .max(220),
  academyCode: z.string().trim().max(40).default("CUSTOM"),
  level: z.string().trim().max(40).default("INTERMEDIATE"),
  format: z.string().trim().max(40).default("INHOUSE"),
  participants: z.coerce.number().int().min(1).max(1000).default(25),
  duration: z.string().trim().max(60).default("2 Hari"),
  location: z.string().trim().min(2, "Lokasi pelaksanaan wajib diisi").max(120),
  targetTimeline: z.string().trim().max(80).optional().default(""),
  objectivesAndDeliverables: z.string().trim().max(1500).optional().default(""),
  trainerPreference: z.string().trim().max(300).optional().default(""),
  name: z.string().trim().min(2, "Nama lengkap PIC wajib diisi").max(120),
  unitName: z.string().trim().min(2, "Jabatan / Divisi wajib diisi").max(140),
  organization: z.string().trim().min(2, "Nama institusi / bank wajib diisi").max(160),
  segment: z.string().trim().max(80).default("bank-umum-bpd"),
  email: z.string().trim().max(254).email("Format email tidak valid"),
  whatsapp: z.string().trim().min(9, "Nomor WhatsApp minimal 9 digit").max(24),
  pdpConsent: z.literal(true, {
    error: "Persetujuan pemrosesan data sesuai UU PDP wajib dicentang",
  }),
});

function computeCustomTopicScore(input: {
  segment: string;
  unitName: string;
  email: string;
  participants: number;
}): number {
  let score = 35; // High-intent custom topic request
  if (["bank-umum-bpd", "bank-syariah-uus", "bumn-bumd-korporasi", "asuransi-dana-pensiun"].includes(input.segment)) {
    score += 20;
  }
  if (/direk|kepala|head|vp|svp|gm|chief|manager|hrd|l&d|learning|hc/i.test(input.unitName)) {
    score += 20;
  }
  if (input.participants >= 20) {
    score += 10;
  }
  const domain = input.email.split("@")[1]?.toLowerCase() || "";
  if (FREE_EMAIL_DOMAINS.has(domain)) {
    score -= 10;
  }
  return Math.max(0, Math.min(100, score));
}

export async function POST(request: Request) {
  try {
    const { body, clientIp } = await readPublicForm(request, 16 * 1024);
    const parsed = CustomTopicSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Mohon lengkapi permintaan tema" }, { status: 400 });
    }
    const data = parsed.data;
    const settings = await getSiteSettings();
    const submission = await savePublicSubmission({
      request, clientIp, kind: "TOPIC", payload: data, policyVersion: settings.pdp.policyVersion,
      contact: { name: data.name, email: data.email, title: data.unitName, organization: data.organization, whatsapp: data.whatsapp },
      source: "TNA", stage: "NEW", segment: data.segment, score: computeCustomTopicScore(data),
      summary: (code) => "Permintaan tema [" + code + "]: " + data.topicTitle,
      formRecord: (requestCode) => ({
        organizationName: data.organization,
        unitName: data.unitName,
        kpiText: data.objectivesAndDeliverables || null,
        gapsJson: {
          requestCode, requestType: "CUSTOM_TOPIC", topicTitle: data.topicTitle, academyCode: data.academyCode,
          level: data.level, format: data.format, participants: data.participants, duration: data.duration,
          location: data.location, targetTimeline: data.targetTimeline, trainerPreference: data.trainerPreference, segment: data.segment,
        },
        requestedPrograms: [{ type: "CUSTOM_TOPIC", code: requestCode, title: data.topicTitle, academyCode: data.academyCode }],
      }),
    });
    notifyTeamAfterResponse();
    return NextResponse.json({
      ok: true, requestCode: submission.referenceCode, leadCode: submission.lead.code, submissionId: submission.formRecordId,
      organization: submission.organization, topicTitle: data.topicTitle,
    }, { status: 201 });
  } catch (error) {
    return formError(error, "Terjadi kendala saat menyimpan permintaan tema. Silakan coba lagi.", "topic");
  }
}
