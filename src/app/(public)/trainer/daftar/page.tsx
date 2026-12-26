import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrainerRegistrationForm } from "@/components/trainer/TrainerRegistrationForm";
import { getSiteSettings } from "@/lib/cms/settings";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { getTrainerDirectory } from "@/lib/trainers/directory";

export const metadata: Metadata = buildPageMetadata({
  title: "Daftar Associate Trainer Perbankan",
  description:
    "Formulir pendaftaran associate trainer RTI Institute untuk praktisi perbankan: isian profil, tahapan seleksi, dan cara data pribadi Anda digunakan.",
  canonicalPath: "/trainer/daftar",
});

const STEPS = [
  { title: "Kirim profil", text: "Isi keahlian, pengalaman, dan kontak. CV dapat dilampirkan." },
  { title: "Seleksi", text: "Kami mencocokkan keahlian Anda dengan kebutuhan program dan meninjau bukti sertifikasi." },
  { title: "Terdaftar", text: "Kami akan menghubungi Anda jika ada penugasan yang sesuai. Jadwal dan honor disepakati untuk setiap penugasan." },
];

export default async function TrainerRegistrationPage() {
  const [{ registrationOpen }, academies, settings, requestHeaders] = await Promise.all([
    getTrainerDirectory(),
    prisma.academy.findMany({ where: { status: "PUBLISHED", deletedAt: null }, orderBy: { sortOrder: "asc" }, select: { code: true, nameId: true } }),
    getSiteSettings(),
    headers(),
  ]);
  return (
    <div>
      <JsonLd
        data={buildBreadcrumbJsonLd(resolveSiteUrl(settings), [
          { name: "Beranda", path: "/" }, { name: "Standar Associate Trainer", path: "/trainer" }, { name: "Pendaftaran", path: "/trainer/daftar" },
        ])}
        nonce={requestHeaders.get("x-nonce") ?? undefined}
      />
      <section className="rti-page-aura py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Standar Associate Trainer", href: "/trainer" }, { label: "Pendaftaran" }]} />
          <h1 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">Daftar menjadi associate trainer</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            Untuk praktisi perbankan yang ingin mengajar di program {settings.brand.name}. Syarat setiap bidang ada di halaman{" "}
            <Link href="/trainer" className="font-semibold text-[var(--royal)] underline underline-offset-4">standar kualifikasi trainer</Link>.
          </p>
          <ol className="mt-8 grid gap-5 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <p className="font-sans text-sm font-bold text-[var(--text-primary)]">{index + 1}. {step.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {registrationOpen ? (
          <TrainerRegistrationForm academies={academies} brandName={settings.brand.name} />
        ) : (
          <p role="status" className="rti-card p-6 text-sm leading-relaxed text-[var(--text-secondary)]">
            Pendaftaran online belum dibuka. Silakan hubungi{" "}
            <a href={`mailto:${settings.contact.email}`} className="font-semibold text-[var(--royal)] underline underline-offset-2">{settings.contact.email}</a>.
          </p>
        )}
      </div>
    </div>
  );
}
