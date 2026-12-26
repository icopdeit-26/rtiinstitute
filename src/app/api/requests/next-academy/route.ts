import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/cms/settings";
import { parseInquiryContact } from "@/lib/leads/inquiry-needs";
import { NEXT_ACADEMY_PROGRAM, NEXT_ACADEMY_SEGMENT, NextAcademySchema } from "@/lib/leads/next-academy";
import { notifyTeamAfterResponse } from "@/lib/leads/notifications";
import { formError, readPublicForm, savePublicSubmission } from "@/lib/leads/public-submissions";

export async function POST(request: Request) {
  try {
    const { body, clientIp } = await readPublicForm(request, 8 * 1024, "next-academy");
    const parsed = NextAcademySchema.safeParse(body);
    if (!parsed.success || parsed.data.website) {
      return NextResponse.json({ error: "Periksa nama, email, nomor WhatsApp (bila diisi), profil, domisili, pernyataan usia, dan persetujuan privasi." }, { status: 400 });
    }
    const data = parsed.data;
    // This campaign uses the existing consented public lead workflow, not a confirmed enrolment or payment.
    const organization = data.organization || "Individu";
    const contact = {
      name: data.name,
      email: parseInquiryContact(data.email)!.email,
      whatsapp: data.whatsapp ? parseInquiryContact(data.whatsapp)!.whatsapp : "",
      title: data.profile,
      organization,
    };
    const settings = await getSiteSettings();
    const submission = await savePublicSubmission({
      request, clientIp, kind: "TOPIC",
      payload: { ...contact, city: data.city, message: data.message ?? "", adult: data.adult, program: NEXT_ACADEMY_PROGRAM.code },
      policyVersion: settings.pdp.policyVersion,
      contact, source: "FORM", stage: "NEW", segment: NEXT_ACADEMY_SEGMENT, score: 25,
      summary: (code) => `Pra-pendaftaran NeXT Academy [${code}]: ${NEXT_ACADEMY_PROGRAM.title}`,
      formRecord: (code) => ({
        organizationName: organization, unitName: "", kpiText: null,
        gapsJson: {
          requestType: "NEXT_ACADEMY_PRE_REGISTRATION", requestCode: code,
          topicTitle: NEXT_ACADEMY_PROGRAM.title, needType: "Pra-pendaftaran (belum terkonfirmasi)",
          formSource: "next_academy", participantProfile: data.profile, city: data.city, adultConfirmed: data.adult ? "Ya" : "Tidak",
          ...(data.message ? { message: data.message } : {}),
          location: NEXT_ACADEMY_PROGRAM.location, format: NEXT_ACADEMY_PROGRAM.format,
          targetTimeline: NEXT_ACADEMY_PROGRAM.period,
        },
        requestedPrograms: [{ code: NEXT_ACADEMY_PROGRAM.code, title: NEXT_ACADEMY_PROGRAM.title, participants: 1, period: NEXT_ACADEMY_PROGRAM.period, format: NEXT_ACADEMY_PROGRAM.format }],
      }),
    });
    notifyTeamAfterResponse();
    return NextResponse.json({ ok: true, referenceCode: submission.referenceCode }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return formError(error, "Pra-pendaftaran belum berhasil. Silakan coba lagi.", "next-academy");
  }
}
