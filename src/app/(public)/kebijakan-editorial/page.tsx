import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteSettings } from "@/lib/cms/settings";
import { buildPageMetadata, resolveSiteUrl } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { formatWhatsAppNumber } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: "Kebijakan Editorial dan Koreksi Konten",
  description:
    "Cara RTI Institute menyusun, meninjau, dan memperbaiki artikel serta halaman program: sumber yang dipakai, alur persetujuan, koreksi, dan pengaduan.",
  canonicalPath: "/kebijakan-editorial",
});

const STEPS = [
  { title: "Draf", text: "Penulis menyusun draf dari sumber primer dan mencantumkan rujukannya." },
  { title: "Tinjauan ahli", text: "Praktisi pada bidangnya memeriksa ketepatan istilah, contoh, dan langkah kerja." },
  { title: "Tinjauan kepatuhan", text: "Dilakukan bila isi menafsirkan regulasi atau menyebut kewajiban lembaga." },
  { title: "Tinjauan SEO dan bahasa", text: "Memastikan judul, ringkasan, dan tautan sesuai dengan isi, bukan sebaliknya." },
  { title: "Persetujuan dan publikasi", text: "Penanggung jawab konten menyetujui versi akhir beserta tanggal terbitnya." },
  { title: "Peninjauan berkala", text: "Artikel ditinjau ulang secara berkala, atau lebih cepat ketika ketentuan yang dirujuk berubah." },
];

const PRINCIPLES = [
  { title: "Sumber resmi lebih dulu", text: "Untuk regulasi, kami merujuk naskah OJK, Bank Indonesia, LPS, dan pemerintah. Untuk standar, kami merujuk penerbitnya, misalnya ISO, COSO, IIA, ISACA, NIST, dan Basel Committee." },
  { title: "Fakta dipisahkan dari pandangan", text: "Contoh ilustratif ditandai sebagai contoh. Pendapat penulis tidak disajikan sebagai ketentuan regulator." },
  { title: "Tanpa bukti yang dikarang", text: "Kami tidak menampilkan testimoni, statistik, sertifikasi, atau profil ahli yang tidak dapat diverifikasi. Logo dan nama klien hanya tampil dengan persetujuan tertulis." },
  { title: "Bukan nasihat hukum", text: "Isi situs membantu perencanaan dan pembelajaran. Keputusan kepatuhan tetap perlu merujuk naskah resmi terbaru." },
];

const HEADING = "font-editorial text-2xl font-semibold text-[var(--text-primary)]";
const BODY = "mt-3 text-base leading-relaxed text-[var(--text-secondary)]";

function Items({ items, ordered = false }: { items: Array<{ title: string; text: string }>; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className="mt-4">
      {items.map((item, index) => (
        <li key={item.title} className="fx-row py-4">
          <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">{ordered ? `${index + 1}. ${item.title}` : item.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{item.text}</p>
        </li>
      ))}
    </List>
  );
}

export default async function EditorialPolicyPage() {
  const [settings, requestHeaders] = await Promise.all([getSiteSettings(), headers()]);
  const link = "font-semibold text-[var(--royal)] underline underline-offset-4";
  return (
    <div>
      <JsonLd
        data={buildBreadcrumbJsonLd(resolveSiteUrl(settings), [{ name: "Beranda", path: "/" }, { name: "Kebijakan Editorial", path: "/kebijakan-editorial" }])}
        nonce={requestHeaders.get("x-nonce") ?? undefined}
      />
      <section className="rti-page-aura py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Kebijakan Editorial" }]} />
          <h1 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">Kebijakan editorial dan koreksi</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            Halaman ini menjelaskan bagaimana {settings.brand.name} menyusun artikel dan halaman program, serta cara melaporkan isi yang keliru. Alur peninjauan di bawah berlaku untuk artikel yang terbit atau diperbarui setelah kebijakan ini. Isi yang terbit sebelumnya belum semuanya melewati seluruh tahap.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <section>
          <h2 className={HEADING}>Prinsip</h2>
          <Items items={PRINCIPLES} />
        </section>
        <section>
          <h2 className={HEADING}>Alur peninjauan</h2>
          <Items items={STEPS} ordered />
        </section>
        <section>
          <h2 className={HEADING}>Hubungan dengan layanan kami</h2>
          <p className={BODY}>
            Artikel dapat menautkan program atau pendampingan RTI Institute yang berkaitan. Tautan itu milik kami sendiri, bukan iklan pihak lain, dan tidak mengubah isi pembahasan.
          </p>
        </section>
        <section id="koreksi">
          <h2 className={HEADING}>Koreksi dan pengaduan</h2>
          <p className={BODY}>
            Bila Anda menemukan kekeliruan, kirim tautan halaman, bagian yang keliru, dan sumber pembandingnya ke{" "}
            <a href={`mailto:${settings.contact.email}`} className={link}>{settings.contact.email}</a> atau WhatsApp {formatWhatsAppNumber(settings.contact.whatsappNumber)}. Koreksi yang mengubah makna dicatat dengan memperbarui tanggal artikel.
          </p>
          <p className={BODY}>
            Pengaduan tentang layanan pelatihan memakai kanal yang sama. Permintaan terkait data pribadi disampaikan ke Pejabat Pelindungan Data melalui{" "}
            <Link href="/privasi" className={link}>kebijakan privasi</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
