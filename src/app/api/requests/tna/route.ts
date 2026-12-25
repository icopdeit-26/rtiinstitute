import { NextResponse } from "next/server";
import { z } from "zod";
import { getSiteSettings } from "@/lib/cms/settings";
import { notifyTeamAfterResponse } from "@/lib/leads/notifications";
import { formError, readPublicForm, savePublicSubmission } from "@/lib/leads/public-submissions";

const TnaGapItemSchema = z.object({
  competency: z.string().trim().min(2).max(160),
  targetRole: z.string().trim().min(2).max(120),
  currentLevel: z.coerce.number().int().min(1).max(4),
  targetLevel: z.coerce.number().int().min(1).max(4),
  priority: z.enum(["T", "S", "R"]).default("T"),
  evidence: z.string().trim().max(260).optional().default(""),
});

const RequestedProgramSchema = z.object({
  code: z.string().trim().max(40).optional().default(""),
  title: z.string().trim().min(2).max(200),
  targetRole: z.string().trim().max(120).optional().default(""),
  participants: z.coerce.number().int().min(1).max(2000).default(25),
  batches: z.coerce.number().int().min(1).max(100).optional().default(1),
  period: z.string().trim().max(60).optional().default(""),
  format: z.string().trim().max(60).optional().default("In-house"),
  priority: z.enum(["T", "S", "R"]).optional().default("T"),
});

const TnaOrRfqSchema = z.object({
  submissionType: z.enum(["TNA", "RFQ"]).default("TNA"),
  requestOrigin: z.enum(["HRD_PLANNER"]).optional(),
  institutionType: z.string().trim().max(80).optional(),
  branchCount: z.number().int().min(1).max(10000).optional(),
  // Section A / 1: Identity
  organization: z.string().trim().min(2, "Nama bank / institusi wajib diisi").max(180),
  directorate: z.string().trim().min(2, "Direktorat / divisi wajib diisi").max(160),
  unitName: z.string().trim().max(160).optional().default(""),
  referenceNumber: z.string().trim().max(80).optional().default(""),
  picName: z.string().trim().min(2, "Nama PIC wajib diisi").max(140),
  picTitle: z.string().trim().min(2, "Jabatan PIC wajib diisi").max(140),
  email: z.string().trim().max(254).email("Format email tidak valid"),
  whatsapp: z.string().trim().min(9, "Nomor telepon / WhatsApp minimal 9 digit").max(28),
  unitHeadcount: z.coerce.number().int().min(0).max(50000).optional().default(0),
  expectedDeadline: z.string().trim().max(60).optional().default(""),

  // Section B: Business Goals (TNA)
  rbbGoals: z.string().trim().max(1200).optional().default(""),
  unitKpi: z.string().trim().max(1200).optional().default(""),
  challenges: z.string().trim().max(1200).optional().default(""),
  newRegulations: z.string().trim().max(800).optional().default(""),
  auditFindings: z.string().trim().max(800).optional().default(""),
  plannedChanges: z.string().trim().max(800).optional().default(""),

  // Section C: Competency Gaps (TNA)
  gaps: z.array(TnaGapItemSchema).max(20).optional().default([]),

  // Section D / 2: Requested Programs
  programs: z.array(RequestedProgramSchema).min(1, "Minimal 1 program atau kebutuhan topik diisi").max(25),

  // Section 3 & 4 (RFQ) / E (TNA): Logistics, Commercial Scheme & Support
  formatPreference: z.string().trim().max(120).optional().default("In-house"),
  location: z.string().trim().max(160).optional().default("Jakarta"),
  facilitiesByBank: z.string().trim().max(300).optional().default(""),
  trainerTravelNeed: z.string().trim().max(240).optional().default(""),
  commercialSchemes: z.array(z.string().trim().max(80)).max(10).optional().default([]),
  customizationNeeds: z.string().trim().max(1000).optional().default(""),
  postClassSupport: z.string().trim().max(600).optional().default(""),
  evaluationNeeds: z.string().trim().max(600).optional().default(""),
  scheduleConstraints: z.string().trim().max(500).optional().default(""),
  certificationNeeds: z.string().trim().max(400).optional().default(""),
  indicativeBudget: z.string().trim().max(120).optional().default(""),
  attachmentsChecklist: z.array(z.string().trim().max(100)).max(8).optional().default([]),

  pdpConsent: z.literal(true, {
    error: "Persetujuan pemrosesan data sesuai UU PDP wajib dicentang",
  }),
});

export async function POST(request: Request) {
  try {
    const { body, clientIp } = await readPublicForm(request, 64 * 1024);
    const parsed = TnaOrRfqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Mohon lengkapi formulir" }, { status: 400 });
    }
    const data = parsed.data;
    const settings = await getSiteSettings();
    const totalBatches = data.programs.reduce((sum, program) => sum + program.batches, 0);
    const score = Math.min(100, 55 + Math.min(25, data.programs.length * 5) + (totalBatches >= 3 ? 15 : 0));
    const unit = [data.directorate, data.unitName].filter(Boolean).join(" / ");
    const submission = await savePublicSubmission({
      request, clientIp, kind: data.submissionType, payload: data, policyVersion: settings.pdp.policyVersion,
      contact: { name: data.picName, email: data.email, title: data.picTitle, organization: data.organization, whatsapp: data.whatsapp },
      source: data.submissionType === "TNA" ? "TNA" : "FORM",
      stage: data.requestOrigin === "HRD_PLANNER" ? "NEW" : "QUALIFIED", segment: "bank-umum-bpd", score,
      summary: (docCode) => "[" + docCode + "] " + data.submissionType + " — " + unit + " (" + data.programs.length + " program, " + totalBatches + " batch)",
      formRecord: (docCode) => ({
        organizationName: data.organization,
        unitName: unit,
        kpiText: [data.rbbGoals, data.unitKpi, data.challenges].filter(Boolean).join("\n\n") || null,
        gapsJson: {
          docCode,
          submissionType: data.submissionType,
          ...(data.requestOrigin ? { requestOrigin: data.requestOrigin, institutionType: data.institutionType ?? "", branchCount: data.branchCount ?? 1 } : {}),
          referenceNumber: data.referenceNumber,
          unitHeadcount: data.unitHeadcount,
          expectedDeadline: data.expectedDeadline,
          newRegulations: data.newRegulations,
          auditFindings: data.auditFindings,
          plannedChanges: data.plannedChanges,
          gaps: data.gaps.map(gap => ({ ...gap, gap: Math.max(0, gap.targetLevel - gap.currentLevel) })),
          logistics: {
            formatPreference: data.formatPreference,
            location: data.location,
            facilitiesByBank: data.facilitiesByBank,
            trainerTravelNeed: data.trainerTravelNeed,
          },
          commercialSchemes: data.commercialSchemes,
          support: {
            customizationNeeds: data.customizationNeeds,
            postClassSupport: data.postClassSupport,
            evaluationNeeds: data.evaluationNeeds,
            scheduleConstraints: data.scheduleConstraints,
            certificationNeeds: data.certificationNeeds,
            indicativeBudget: data.indicativeBudget,
            attachmentsChecklist: data.attachmentsChecklist,
          },
        },
        requestedPrograms: data.programs,
      }),
    });
    notifyTeamAfterResponse();
    return NextResponse.json({
      ok: true, docCode: submission.referenceCode, leadCode: submission.lead.code, submissionId: submission.formRecordId,
    }, { status: 201 });
  } catch (error) {
    return formError(error, "Terjadi kendala saat menyimpan formulir. Silakan coba lagi.", "tna");
  }
}
