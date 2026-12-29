import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, MessageCircle, Search } from "lucide-react";
import { CATALOG_CATEGORIES } from "@/lib/catalog/categories";
import { ANNUAL_CALENDAR_MONTHLY } from "@/data/catalog-reference-2027";
import type { InsightArticle } from "@/data/insights-2027";
import { getStrategicPageBySlug, strategicPath } from "@/data/strategic-pages";
import { cn } from "@/lib/utils";

const CONTAINER = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const SECTION = `${CONTAINER} py-14 sm:py-20`;
const LEAD = "mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]";
const TEXT_LINK =
  "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1B4B8A] underline-offset-4 hover:underline dark:text-[#E2C78E]";

const PILL_STYLES = {
  gold: "bg-[#E2C78E] text-[#0B1F3A] hover:bg-white",
  navy: "bg-[#0B1F3A] text-white hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]",
  outlineLight: "border border-white/45 text-white hover:bg-white/10",
  outline: "border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--text-primary)]",
} as const;

export function PillLink({
  href,
  tone,
  external = false,
  children,
}: {
  href: string;
  tone: keyof typeof PILL_STYLES;
  external?: boolean;
  children: ReactNode;
}) {
  const className = cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-center text-sm font-bold transition",
    PILL_STYLES[tone],
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
  ) : (
    <Link href={href} className={className}>{children}</Link>
  );
}

/** Tautan ke formulir konsultasi singkat dengan topik yang sudah terisi. */
function inquiryHref(topic: string) {
  return `/kontak?${new URLSearchParams({ topic })}#quick-inquiry`;
}

export function HomeHero({ badge }: { badge?: string | null }) {
  return (
    <section className="fx-hero text-white">
      <div className={`${CONTAINER} grid items-center gap-10 pb-16 pt-10 sm:pb-20 sm:pt-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-14 lg:pb-24`}>
        <div className="lg:col-span-6">
          <h1 className="font-sans text-base font-semibold leading-snug text-slate-200 sm:text-lg">
            Mitra Training Perbankan dan Lembaga Jasa Keuangan
          </h1>
          <p className="mt-3 font-editorial text-[clamp(2.1rem,1.35rem+3vw,3.9rem)] font-semibold leading-[1.08]">
            <span className="block">Belajar dengan Tujuan.</span>{" "}
            <span className="block">Terapkan di Tempat Kerja.</span>{" "}
            <span className="block text-[#E2C78E]">Tumbuh Bersama.</span>
          </p>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            RTI Institute membantu bank dan lembaga jasa keuangan mengembangkan kemampuan tim melalui in-house training, kelas publik, dan pendampingan. Materi dapat disesuaikan dengan kebutuhan bisnis, tata kelola, risiko, dan transformasi digital.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <PillLink href="/kontak#quick-inquiry" tone="gold">Diskusikan kebutuhan Anda</PillLink>
            <PillLink href="/program" tone="outlineLight">Lihat program pelatihan</PillLink>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-slate-200">
            <Link className="underline-offset-4 hover:underline focus-visible:underline" href="/training-perbankan">Training perbankan</Link>
            <Link className="underline-offset-4 hover:underline focus-visible:underline" href="/training-lembaga-jasa-keuangan">Pelatihan LJK nonbank</Link>
            <Link className="underline-offset-4 hover:underline focus-visible:underline" href="/in-house-training-perbankan">In-house training</Link>
          </div>
          {badge && <p className="mt-7 text-sm text-slate-300">{badge}</p>}
        </div>

        <div className="relative md:pl-4 lg:col-span-6 lg:pl-0">
          <div className="fx-photo aspect-[4/3] md:aspect-[4/5] lg:aspect-[5/4]">
            <Image
              src="/brand/hero-banking-team.jpg"
              alt="Ilustrasi tim profesional perbankan berdiskusi di ruang kerja"
              fill
              priority
              sizes="(min-width: 1280px) 600px, (min-width: 768px) 48vw, 94vw"
              className="object-cover object-[72%_center]"
            />
          </div>
          <div aria-hidden="true" className="fx-hex absolute -bottom-10 left-2 w-28 bg-[#0B1F3A] p-2 sm:w-36 md:-left-2 lg:-left-12 lg:w-44">
            <div className="fx-hex relative h-full w-full bg-[#E2C78E]">
              <Image src="/brand/executive-boardroom.jpg" alt="" fill sizes="176px" className="object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CredibilityStats({
  stats,
}: {
  stats: { academies: number; programs: number; flagships: number; pathways: number };
}) {
  const items = [
    { value: stats.programs, label: "program terstruktur", href: "/program" },
    { value: stats.academies, label: "academy spesialis", href: "/training-perbankan" },
    { value: stats.flagships, label: "program flagship", href: "/flagship" },
    { value: stats.pathways, label: "learning pathway", href: "/pathway" },
  ];
  return (
    <section aria-label="Cakupan katalog" className={`${CONTAINER} py-10 sm:py-14`}>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
        {items.map(({ value, label, href }) => (
          <li key={label}>
            <Link href={href} className="group flex min-h-11 items-baseline gap-3">
              <span className="font-editorial text-4xl font-semibold tabular-nums text-[var(--text-primary)] sm:text-5xl">{value}</span>
              <span className="text-sm leading-snug text-[var(--text-secondary)] group-hover:underline">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const LEVELS = [
  { value: "BASIC", label: "Basic" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
  { value: "EXECUTIVE", label: "Executive" },
];
const FORMATS = [
  { value: "INHOUSE", label: "In-house" },
  { value: "PUBLIC", label: "Kelas publik" },
  { value: "ONLINE", label: "Online" },
  { value: "HYBRID", label: "Hybrid" },
];

function FinderSelect({
  name,
  label,
  placeholder,
  options,
}: {
  name: string;
  label: string;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="block text-sm font-semibold text-[var(--text-primary)]">
      {label}
      <select name={name} defaultValue="" className="fx-field mt-1.5 font-normal">
        <option value="">{placeholder}</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function LinkColumn({ title, links }: { title: string; links: Array<{ href: string; label: string }> }) {
  if (links.length === 0) return null;
  return (
    <div>
      <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">{title}</h3>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.href} className="fx-row">
            <Link href={link.href} className="flex min-h-11 items-center py-2 text-sm leading-snug text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Formulir GET biasa: pencarian tetap berjalan sebelum atau tanpa JavaScript. */
export function LearningJourneyFinder({
  segments,
  pathways,
  topics,
  regulations,
}: {
  segments: Array<{ slug: string; nameId: string }>;
  pathways: Array<{ slug: string; nameId: string }>;
  topics: Array<{ slug: string; titleId: string }>;
  regulations: Array<{ code: string; title: string }>;
}) {
  return (
    <section className={SECTION}>
      <h2 className="fx-heading max-w-2xl">Temukan pelatihan yang sesuai</h2>
      <p className={LEAD}>Pilih bidang, tingkat pengalaman, atau metode belajar yang Anda perlukan.</p>

      <form action="/program" method="get" role="search" aria-label="Pencari program" className="fx-panel mt-8 bg-[var(--surface-muted)] p-5 sm:p-8 lg:p-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:mr-12 lg:grid-cols-4">
          <FinderSelect name="segment" label="Industri" placeholder="Semua industri" options={segments.map((s) => ({ value: s.slug, label: s.nameId }))} />
          <FinderSelect name="category" label="Kompetensi" placeholder="Semua kompetensi" options={CATALOG_CATEGORIES.map((c) => ({ value: c.key, label: c.label }))} />
          <FinderSelect name="level" label="Tingkat pengalaman" placeholder="Semua tingkat" options={LEVELS} />
          <FinderSelect name="format" label="Metode belajar" placeholder="Semua metode" options={FORMATS} />
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row lg:mr-12">
          <input type="search" name="q" maxLength={120} aria-label="Kata kunci program" placeholder="Kata kunci, mis. APU PPT, kredit, audit" className="fx-field min-w-0 flex-1" />
          <button type="submit" className={cn("inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-bold transition", PILL_STYLES.navy)}>
            <Search className="h-4 w-4" aria-hidden="true" /> Cari program
          </button>
        </div>
      </form>

      <div className="mt-10 hidden gap-8 sm:grid sm:grid-cols-2 lg:grid-cols-4">
        <LinkColumn title="Menurut industri" links={segments.slice(0, 5).map((s) => ({ href: `/solusi/${s.slug}`, label: s.nameId }))} />
        <LinkColumn title="Menurut jabatan dan karier" links={pathways.slice(0, 5).map((p) => ({ href: `/pathway/${p.slug}`, label: p.nameId }))} />
        <LinkColumn title="Menurut topik" links={topics.slice(0, 5).map((t) => ({ href: `/topik/${t.slug}`, label: t.titleId }))} />
        <LinkColumn title="Menurut regulasi" links={regulations.slice(0, 5).map((r) => ({ href: `/program?${new URLSearchParams({ regulation: r.code })}`, label: r.title }))} />
      </div>
      {pathways.length > 5 && (
        <Link href="/pathway" className={cn(TEXT_LINK, "mt-4")}>Semua {pathways.length} jalur karier <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      )}
    </section>
  );
}

/** Kebutuhan bisnis pelanggan, bukan nama produk internal. Setiap baris menuju satu halaman yang menjawabnya. */
const BUSINESS_NEEDS = [
  { title: "Business & Banking Development", text: "Pertumbuhan dana, kredit, dan produktivitas cabang.", href: "/academy/banking-sales-business-growth" },
  { title: "Leadership & Human Capital", text: "Pengembangan calon pemimpin dan pimpinan cabang.", href: "/pelatihan/branch-manager-development-program" },
  { title: "Risk Management", text: "Penerapan selera risiko, RCSA, KRI, dan stress test.", href: "/pelatihan/manajemen-risiko-bank" },
  { title: "Governance & Compliance", text: "Tata kelola, kepatuhan, APU PPT, dan anti-fraud.", href: "/academy/governance-risk-compliance" },
  { title: "Internal Audit & Assurance", text: "Audit berbasis risiko dan temuan yang ditindaklanjuti.", href: "/pelatihan/audit-internal-bank" },
  { title: "Finance & Accounting", text: "Kontrol pelaporan keuangan yang terdokumentasi dan teruji.", href: "/pelatihan/icofr" },
  { title: "Digital Transformation & AI", text: "Produktivitas AI yang aman dan bisa diaudit.", href: "/pelatihan/ai-untuk-perbankan" },
  { title: "Cybersecurity & Digital Trust", text: "Dari kesadaran keamanan siber hingga simulasi krisis bagi direksi.", href: "/pelatihan/cybersecurity-perbankan" },
  { title: "Operational Resilience", text: "Kesinambungan bisnis dan latihan pemulihan operasional.", href: "/pelatihan/iso-22301" },
  { title: "Sustainability & Climate Risk", text: "Memasukkan risiko iklim dalam kebijakan dan batas risiko bank.", href: "/pelatihan/climate-risk-management" },
];

export function ExpertiseAreas({
  academies,
}: {
  academies: Array<{ code: string; slug: string; nameId: string; colorHex: string; programCount: number }>;
}) {
  return (
    <section className="bg-[var(--paper)]">
      <div className={`${SECTION} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 className="fx-heading">Mulai dari kebutuhan institusi Anda</h2>
            <p className={LEAD}>Pilih topik yang paling dekat dengan kebutuhan tim Anda.</p>
            <div className="fx-hex relative mt-8 hidden w-64 lg:block">
              <Image src="/brand/cat-risk-grc.jpg" alt="" fill sizes="256px" className="object-cover" />
            </div>
          </div>
        </div>
        <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
          {BUSINESS_NEEDS.map((need) => (
            <li key={need.title} className="fx-row">
              <Link href={need.href} className="group block py-5">
                <span className="block font-editorial text-xl font-semibold leading-snug text-[var(--text-primary)] group-hover:underline">{need.title}</span>
                <span className="mt-1.5 block text-base leading-relaxed text-[var(--text-secondary)]">{need.text}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="lg:col-span-12">
          <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">Atau jelajahi {academies.length} academy</h3>
          <Link href="/training-perbankan" className={cn(TEXT_LINK, "sm:hidden")}>Lihat semua academy <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          <ul className="mt-3 hidden gap-x-8 sm:grid sm:grid-cols-2 lg:grid-cols-3">
            {academies.map((academy) => (
              <li key={academy.code} className="fx-row">
                <Link href={`/academy/${academy.slug}`} className="group flex min-h-14 items-center gap-3 py-2.5">
                  <span aria-hidden="true" className="fx-hex flex w-9 shrink-0 items-center justify-center text-[10px] font-bold text-white" style={{ backgroundColor: academy.colorHex }}>{academy.code}</span>
                  <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-[var(--text-primary)] group-hover:underline">{academy.nameId.replace(/ Academy$/, "")}</span>
                  <span className="shrink-0 text-sm text-[var(--text-secondary)]">{academy.programCount} program</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export interface FeaturedFlagship {
  code: string;
  slug: string;
  titleId: string;
  taglineId: string;
  target: string;
  durationLabel: string;
  format: string;
}

function FlagshipFacts({ flagship }: { flagship: FeaturedFlagship }) {
  return (
    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {[["Durasi", flagship.durationLabel], ["Metode", flagship.format], ["Peserta", flagship.target]].map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="font-semibold text-[var(--text-primary)]">{term}</dt>
          <dd className="text-[var(--text-secondary)]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function FlagshipActions({ flagship }: { flagship: FeaturedFlagship }) {
  return (
    <div className="mt-4 flex flex-wrap gap-x-6">
      <Link href={`/flagship/${flagship.slug}`} className={TEXT_LINK} aria-label={`Detail program ${flagship.titleId}`}>Detail program</Link>
      <Link href={inquiryHref(`Penawaran ${flagship.titleId} (${flagship.code})`)} className={TEXT_LINK} aria-label={`Minta proposal ${flagship.titleId}`}>Minta proposal</Link>
    </div>
  );
}

const PRIORITY_TOPICS = ["audit-internal-bank", "climate-risk-management", "iso-27001", "iso-22301", "uu-pdp"]
  .flatMap((slug) => getStrategicPageBySlug(slug) ?? []);

export function FeaturedPrograms({ flagships, total }: { flagships: FeaturedFlagship[]; total: number }) {
  const [lead, ...rest] = flagships;
  if (!lead) return null;
  return (
    <section className={SECTION}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="fx-heading">Program unggulan</h2>
        <Link href="/flagship" className={TEXT_LINK}>Semua {total} flagship <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>

      <article className="mt-8 grid items-center gap-8 md:grid-cols-2 lg:gap-14">
        <div className="fx-photo fx-photo-alt aspect-[16/11]">
          <Image src="/brand/executive-workshop.jpg" alt="Ilustrasi fasilitator memandu lokakarya eksekutif perbankan" fill sizes="(min-width: 768px) 48vw, 94vw" className="object-cover" />
        </div>
        <div>
          <h3 className="font-editorial text-2xl font-semibold leading-tight text-[var(--text-primary)] sm:text-3xl">{lead.titleId}</h3>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">{lead.taglineId}</p>
          <FlagshipFacts flagship={lead} />
          <FlagshipActions flagship={lead} />
        </div>
      </article>

      <div className="mt-12 grid gap-x-12 md:grid-cols-2">
        {rest.map((flagship) => (
          <article key={flagship.code} className="fx-row py-7">
            <h3 className="font-sans text-lg font-bold leading-snug text-[var(--text-primary)]">{flagship.titleId}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{flagship.taglineId}</p>
            <div className="hidden sm:block"><FlagshipFacts flagship={flagship} /></div>
            <FlagshipActions flagship={flagship} />
          </article>
        ))}
      </div>

      <h3 className="mt-10 font-sans text-base font-bold text-[var(--text-primary)]">Topik regulasi dan standar lainnya</h3>
      <ul className="mt-3 grid gap-x-12 md:grid-cols-2">
        {PRIORITY_TOPICS.map((topic) => (
          <li key={topic.slug} className="fx-row">
            <Link href={strategicPath(topic)} className="group block py-4">
              <span className="font-semibold text-[var(--text-primary)] group-hover:underline">{topic.label}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-[var(--text-secondary)]">{topic.teaser}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const SOLUTIONS = [
  { title: "In-house training", text: "Kelas khusus institusi Anda dengan studi kasus yang relevan.", href: "/in-house-training-perbankan" },
  { title: "Kelas publik", text: "Jadwal terbuka dan tema bulanan sepanjang tahun.", href: "/kalender" },
  { title: "Consulting & advisory", text: "Pendampingan kebijakan, SOP, risiko, dan perbaikan proses.", href: "/layanan/consulting-advisory" },
  { title: "Pendampingan regulasi", text: "Kenali kesenjangan kepatuhan dan susun langkah untuk memenuhi ketentuan baru.", href: "/kontak?need=REGULATORY&topic=Pendampingan+implementasi+regulasi#quick-inquiry" },
  { title: "Pengembangan kompetensi", text: "TNA, asesmen, dan rancangan corporate university.", href: "/solusi-hrd-bank" },
  { title: "Annual Learning Partnership", text: "Satu rencana belajar tahunan untuk seluruh unit.", href: "/layanan/annual-learning-partnership" },
  { title: "Learning roadmap", text: "Gunakan HRD Planner untuk menyusun rencana pelatihan sesuai jabatan.", href: "/hrd-planner" },
];

export function CorporateSolutions() {
  return (
    <section className="rti-hex-grid text-white">
      <div className={`${SECTION} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-5">
          <h2 className="fx-heading !text-white">Cara kami mendukung pengembangan SDM</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200">
            Kami membantu Anda mengenali kebutuhan, memilih pelatihan, dan menerapkan hasil belajar di unit kerja.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <PillLink href="/kontak#quick-inquiry" tone="gold">Diskusikan kebutuhan Anda</PillLink>
            <PillLink href="/tna?tab=rfq" tone="outlineLight">Minta proposal</PillLink>
          </div>
        </div>
        <ul className="lg:col-span-7">
          {SOLUTIONS.map((solution) => (
            <li key={solution.title} className="border-t border-white/20 last:border-b">
              <Link href={solution.href} className="group grid gap-1 py-4 sm:grid-cols-[15rem_1fr_auto] sm:items-center sm:gap-6">
                <span className="font-semibold group-hover:underline">{solution.title}</span>
                <span className="text-sm leading-relaxed text-slate-300">{solution.text}</span>
                <ArrowRight className="hidden h-4 w-4 text-[#E2C78E] sm:block" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const DATE_FORMAT = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

/** Tema bulanan 2027 mulai bulan berjalan, agar bulan yang sudah lewat tidak ditawarkan. */
function upcomingThemes(now = new Date()) {
  const [year, month] = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Asia/Jakarta" })
    .format(now).split("-").map(Number);
  if (year > 2027) return [];
  const start = year < 2027 ? 0 : month - 1;
  return ANNUAL_CALENDAR_MONTHLY.slice(start, start + 4);
}

export function UpcomingTraining({
  sessions,
}: {
  sessions: Array<{ id: string; startDate: string; cityOrOnline: string; program: { slug: string; titleId: string } }>;
}) {
  return (
    <section className={SECTION}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="fx-heading">{sessions.length > 0 ? "Pelatihan mendatang" : "Rencana pelatihan 2027"}</h2>
        <Link href="/kalender" className={TEXT_LINK}>Buka kalender lengkap <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>
      {sessions.length > 0 ? (
        <ul className="mt-6">
          {sessions.map((session) => (
            <li key={session.id} className="fx-row grid gap-1 py-5 sm:grid-cols-[13rem_1fr_auto] sm:items-center sm:gap-6">
              <p className="text-sm font-semibold text-[var(--gold-ink)]">
                <time dateTime={session.startDate}>{DATE_FORMAT.format(new Date(session.startDate))}</time>
                <span className="block font-normal text-[var(--text-secondary)]">{session.cityOrOnline}</span>
              </p>
              <Link href={`/program/${session.program.slug}`} className="font-semibold text-[var(--text-primary)] hover:underline">{session.program.titleId}</Link>
              <Link href={inquiryHref(`Registrasi ${session.program.titleId}`)} className={TEXT_LINK}>Registrasi</Link>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className={LEAD}>Belum ada kelas publik yang dibuka. Berikut tema bulanan yang dapat dijadwalkan sebagai kelas in-house.</p>
          <ol className="mt-6 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
            {upcomingThemes().map((row) => (
              <li key={row.month} className="fx-row py-5">
                <p className="font-editorial text-xl font-semibold text-[var(--gold-ink)]">{row.month} 2027</p>
                <p className="mt-2 font-semibold leading-snug text-[var(--text-primary)]">{row.theme}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{row.momentum}</p>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

export function KnowledgeCenter({ articles }: { articles: InsightArticle[] }) {
  if (articles.length === 0) return null;
  return (
    <section className="bg-[var(--paper)]">
      <div className={SECTION}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="fx-heading">Insight dan pembaruan regulasi</h2>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/insight" className={TEXT_LINK}>Semua artikel</Link>
            <Link href="/regulasi" className={TEXT_LINK}>Regulatory Radar</Link>
          </div>
        </div>
        <div className="mt-6 grid gap-x-10 md:grid-cols-3">
          {articles.map((article) => (
            <article key={article.slug} className="fx-row flex flex-col py-6">
              <p className="text-sm text-[var(--text-secondary)]">{article.pillarLabel}, {article.readingMinutes} menit baca</p>
              <h3 className="mt-2 text-lg font-bold leading-snug text-[var(--text-primary)]">
                <Link href={`/insight/${article.slug}`} className="hover:underline">{article.title}</Link>
              </h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">{article.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const TRUST_LINKS = [
  { title: "Standar trainer", text: "Kualifikasi dan cara kami memilih trainer.", href: "/trainer" },
  { title: "Trust Center", text: "Informasi untuk membantu HRD dan pengadaan menilai calon mitra.", href: "/trust-center" },
  { title: "Profil dan legalitas", text: "Profil perusahaan dan kontak administrasi.", href: "/tentang" },
  { title: "Pelindungan data", text: "Kebijakan pemrosesan data sesuai UU No. 27 Tahun 2022.", href: "/privasi" },
];

export function TrustSection({ deliverables }: { deliverables: Array<{ id: string; title: string; summary: string }> }) {
  return (
    <section className={`${SECTION} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
      <div className="lg:col-span-5">
        <h2 className="fx-heading">Kenali kami sebelum bekerja sama</h2>
        <p className={LEAD}>Logo dan testimoni klien hanya kami tampilkan setelah ada persetujuan tertulis.</p>
        <ul className="mt-6">
          {TRUST_LINKS.map((item) => (
            <li key={item.href} className="fx-row">
              <Link href={item.href} className="group block py-4">
                <span className="font-semibold text-[var(--text-primary)] group-hover:underline">{item.title}</span>
                <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">{item.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:col-span-7">
        <div className="fx-photo aspect-[16/9]">
          <Image src="/brand/banking-advisory.jpg" alt="Ilustrasi materi kerja di atas meja" fill sizes="(min-width: 1024px) 56vw, 94vw" className="object-cover" />
        </div>
        {deliverables.length > 0 && (
          <>
            <h3 className="mt-8 font-sans text-base font-bold text-[var(--text-primary)]">Contoh hasil pelatihan</h3>
            <ul className="mt-3 grid gap-x-8 sm:grid-cols-3">
              {deliverables.map((item) => (
                <li key={item.id} className="fx-row py-4">
                  <p className="text-sm font-semibold leading-snug text-[var(--text-primary)]">{item.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{item.summary}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

export function HomeFaq({ faqs }: { faqs: Array<{ question: string; answer: string }> }) {
  return (
    <section className={`${SECTION} grid gap-6 lg:grid-cols-12 lg:gap-16`}>
      <h2 className="fx-heading lg:col-span-4">Pertanyaan umum</h2>
      <div className="lg:col-span-8">
        {faqs.map((faq) => (
          <details key={faq.question} className="fx-row group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold text-[var(--text-primary)] [&::-webkit-details-marker]:hidden">
              {faq.question}
              <span aria-hidden="true" className="text-2xl font-normal leading-none text-[var(--gold-ink)] group-open:rotate-45">+</span>
            </summary>
            <p className="max-w-3xl pb-5 text-sm leading-relaxed text-[var(--text-secondary)]">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function AcquisitionCta({ whatsappUrl }: { whatsappUrl: string }) {
  return (
    <section className="rti-hex-grid text-white">
      <div className={`${CONTAINER} py-16 sm:py-24`}>
        <h2 className="fx-heading max-w-3xl !text-white">Mari susun rencana pelatihan yang tepat untuk tim Anda.</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200">
          Ceritakan kebutuhan, jadwal, dan siapa yang akan ikut. Tim kami akan membantu menentukan langkah berikutnya.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <PillLink href="#quick-inquiry" tone="gold">Diskusikan kebutuhan Anda</PillLink>
          <PillLink href={whatsappUrl} tone="outlineLight" external>
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Hubungi via WhatsApp
          </PillLink>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-7">
          <Link href="/tna?tab=rfq" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">Minta proposal resmi</Link>
          <Link href="/dokumen" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">Unduh katalog</Link>
        </div>
      </div>
    </section>
  );
}
