import type { ReactNode } from "react";
import Link from "next/link";
import type { LeadStage } from "@prisma/client";
import { AlertTriangle, ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { ProspectActions } from "@/components/admin/ProspectActions";
import {
  buildLeadFormView, daysUntil, LEAD_KIND_LABELS, LEAD_STAGE_LABELS, whatsappLink, type Field,
} from "@/lib/leads/lead-detail";

export type LeadDetailProps = {
  id: string;
  referenceCode: string;
  kind: string;
  contact: { name: string; title: string; organization: string; email: string; whatsapp: string };
  consent: { policyVersion: string; consentedAt: Date; revokedAt: Date | null };
  stage: LeadStage;
  score: number;
  owner: string;
  needSummary: string;
  canClaim: boolean;
  showRetry: boolean;
  forms: { kpiText: string | null; gapsJson: unknown; requestedPrograms: unknown }[];
};

const dateTime = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" });
const formatDateTime = (value: Date) => `${dateTime.format(value)} WIB`;
const muted = "text-xs font-semibold text-[var(--text-secondary)]";
const action = "flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rti-card p-4 sm:p-5">
      <h2 className="mb-3 text-base font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Fields({ fields }: { fields: Field[] }) {
  return (
    <dl className="divide-y divide-[var(--border-subtle)]">
      {fields.map(({ label, value }) => (
        <div key={label} className="grid gap-1 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-[11rem_1fr] sm:gap-3">
          <dt className={muted}>{label}</dt>
          <dd className="whitespace-pre-line break-words text-sm">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Tiles({ fields }: { fields: Field[] }) {
  return (
    <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3">
      {fields.map(({ label, value }) => (
        <div key={label} className="break-words">
          <dt className={muted}>{label}</dt>
          <dd className="text-sm">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LeadDetailView(props: LeadDetailProps) {
  const { contact, consent } = props;
  const forms = props.forms.map((form) => ({ kpiText: form.kpiText, ...buildLeadFormView(form.gapsJson, form.requestedPrograms) }));
  const whatsapp = whatsappLink(contact.whatsapp);
  const open = !["WON", "LOST", "DELIVERED", "QUOTE_SENT"].includes(props.stage);
  const deadline = forms.map((form) => form.deadline).find(Boolean) ?? "";
  const days = daysUntil(deadline);

  return (
    <article className="space-y-4">
      <Link href="/admin/prospek" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--royal)]">
        <ArrowLeft className="h-4 w-4" /> Kembali ke prospek
      </Link>

      <header className="rti-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-[var(--navy)] px-3 py-1 text-white">{LEAD_KIND_LABELS[props.kind] ?? props.kind}</span>
          <span className="rounded-full border border-[var(--border-strong)] px-3 py-1">{LEAD_STAGE_LABELS[props.stage]}</span>
          {consent.revokedAt && <span className="rounded-full bg-red-100 px-3 py-1 text-red-800">Persetujuan dicabut</span>}
        </div>
        <div>
          <h1 className="break-words text-2xl font-bold">{contact.organization}</h1>
          <p className="text-sm">{[contact.name, contact.title].filter(Boolean).join(" · ")}</p>
          <p className="mt-1 break-all font-mono text-xs text-[var(--text-secondary)]">{props.referenceCode}</p>
        </div>
        {!consent.revokedAt && (
          <div className="grid gap-2 sm:flex">
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${action} bg-emerald-700 text-white`}>
                <MessageCircle className="h-4 w-4" /> Chat WhatsApp
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`} className={`${action} border border-[var(--border-strong)]`}>
                <Mail className="h-4 w-4" /> Kirim email
              </a>
            )}
          </div>
        )}
        <p className="text-xs text-[var(--text-secondary)]">Data kontak diisi sendiri oleh pemohon. Verifikasi sebelum tindak lanjut.</p>
      </header>

      {open && days !== null && days <= 7 && (
        <p role="status" className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {days < 0 ? `Batas waktu penawaran sudah lewat ${-days} hari.`
            : days === 0 ? "Batas waktu penawaran hari ini." : `Batas waktu penawaran tinggal ${days} hari.`}
        </p>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          {forms.length === 0 && <Card title="Ringkasan"><p className="text-sm">{props.needSummary}</p></Card>}
          {forms.map((form, index) => (
            <div key={index} className="space-y-4">
              {forms.length > 1 && <h2 className="text-lg font-bold">Formulir {index + 1}</h2>}
              {form.highlights.length > 0 && <Card title="Ringkasan permintaan"><Tiles fields={form.highlights} /></Card>}
              {form.programs.length > 0 && (
                <Card title="Program yang diminta">
                  <ol className="space-y-3">
                    {form.programs.map((program, i) => (
                      <li key={i} className="rounded-xl border border-[var(--border-subtle)] p-3">
                        <p className="break-words text-sm font-bold">{i + 1}. {program.title}</p>
                        {program.code && <p className="font-mono text-xs text-[var(--text-secondary)]">{program.code}</p>}
                        <Tiles fields={program.facts} />
                      </li>
                    ))}
                  </ol>
                </Card>
              )}
              {form.kpiText && <Card title="Tujuan & tantangan"><p className="whitespace-pre-wrap break-words text-sm">{form.kpiText}</p></Card>}
              {form.gaps.length > 0 && (
                <Card title="Kesenjangan kompetensi">
                  <ul className="space-y-3">
                    {form.gaps.map((gap, i) => (
                      <li key={i} className="rounded-xl border border-[var(--border-subtle)] p-3">
                        <p className="break-words text-sm font-bold">{gap.competency}</p>
                        <Tiles fields={gap.facts} />
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
              {form.groups.map((group) => <Card key={group.title} title={group.title}><Fields fields={group.fields} /></Card>)}
              {form.emptyLabels.length > 0 && (
                <p className="text-xs text-[var(--text-secondary)]">
                  <strong>Belum diisi pemohon:</strong> {form.emptyLabels.join(", ")}.
                </p>
              )}
            </div>
          ))}
        </div>

        <aside className="min-w-0 space-y-4">
          <section>
            <h2 className="mb-2 text-base font-bold">Tindak lanjut</h2>
            <p className="mb-2 text-sm">Penanggung jawab (PIC): <strong>{props.owner}</strong> · Skor prospek: <strong>{props.score}/100</strong></p>
            <ProspectActions id={props.id} stage={props.stage} canClaim={props.canClaim}
              showRetry={props.showRetry} allowWithdrawal={!consent.revokedAt} />
          </section>
          <Card title="Kontak">
            <Fields fields={[{ label: "Email", value: contact.email || "—" }, { label: "WhatsApp", value: contact.whatsapp || "—" }]} />
          </Card>
          <Card title="Persetujuan data">
            <Fields fields={[
              { label: "Dicatat", value: formatDateTime(consent.consentedAt) },
              { label: "Versi kebijakan", value: consent.policyVersion },
              { label: "Dicabut", value: consent.revokedAt ? formatDateTime(consent.revokedAt) : "Tidak" },
            ]} />
          </Card>
        </aside>
      </div>
    </article>
  );
}
