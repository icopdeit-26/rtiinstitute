import { getHomeFaqs, homeDescription } from "@/data/home-faqs";
import { INSIGHT_ARTICLES_2027 } from "@/data/insights-2027";
import { STRATEGIC_PAGES, strategicPath } from "@/data/strategic-pages";
import { getHomeDiscoveryData, getHomePageData } from "@/lib/catalog/queries";
import { getSiteSettings, type SiteSettings } from "@/lib/cms/settings";
import { resolveSiteUrl } from "@/lib/seo/metadata";
import { canIndexPublicSite } from "@/lib/seo/publication";
import { formatWhatsAppNumber } from "@/lib/utils";

interface Entry {
  name: string;
  path: string;
  note?: string | null;
}

export interface AgentContent {
  siteUrl: string;
  brand: Pick<SiteSettings["brand"], "name" | "legalName" | "positioning">;
  contact: Pick<SiteSettings["contact"], "whatsappNumber" | "email" | "address" | "operatingHours">;
  stats: { academies: number; programs: number; flagships: number; pathways: number };
  academies: Entry[];
  flagships: Entry[];
  segments: Entry[];
  topics: Entry[];
  pathways: Entry[];
}

const MAIN_PAGES: Entry[] = [
  { name: "Katalog program", path: "/program", note: "seluruh program pelatihan, dapat disaring menurut academy, level, dan format" },
  { name: "Program Flagship", path: "/flagship", note: "program unggulan multi-tahap" },
  { name: "Training perbankan", path: "/training-perbankan", note: "gambaran layanan pelatihan bank" },
  { name: "Pelatihan lembaga jasa keuangan", path: "/training-lembaga-jasa-keuangan", note: "pelatihan SDM untuk multifinance, asuransi, fintech dan LJK nonbank" },
  { name: "In-house training", path: "/in-house-training-perbankan", note: "pelatihan di institusi klien dengan studi kasus yang disesuaikan" },
  { name: "Solusi HRD bank", path: "/solusi-hrd-bank", note: "dukungan perencanaan kompetensi untuk HRD dan corporate university" },
  { name: "Kalender pelatihan", path: "/kalender", note: "rencana jadwal pelatihan tahunan" },
  { name: "Regulasi", path: "/regulasi", note: "regulasi yang menjadi rujukan program" },
  { name: "Studi kasus industri", path: "/studi-kasus", note: "kasus nyata dari sumber publik beserta pelajaran dan program terkait" },
  { name: "Harga dan paket", path: "/harga", note: "skema investasi dan Annual Learning Partnership" },
  { name: "TNA dan RFQ", path: "/tna", note: "formulir analisis kebutuhan pelatihan dan permintaan penawaran" },
  { name: "Tentang kami", path: "/tentang" },
  { name: "Kontak", path: "/kontak" },
];

const POLICY_PAGES: Entry[] = [
  { name: "Trust Center", path: "/trust-center", note: "informasi uji tuntas vendor" },
  { name: "Kebijakan editorial", path: "/kebijakan-editorial", note: "sumber, alur peninjauan, dan koreksi" },
  { name: "Kebijakan privasi", path: "/privasi" },
  { name: "Syarat dan ketentuan", path: "/terms" },
];

const plain = (text: string) => text.replace(/\s+/g, " ").trim();
const label = (text: string) => plain(text).replace(/[\\[\]]/g, "\\$&");

function list(siteUrl: string, entries: Entry[]): string {
  return entries.map(({ name, path, note }) =>
    `- [${label(name)}](${siteUrl}${path})${note ? `: ${plain(note)}` : ""}`).join("\n");
}

function sections(siteUrl: string, groups: Array<[string, Entry[]]>): string[] {
  return groups.filter(([, entries]) => entries.length).map(([title, entries]) => `## ${title}\n\n${list(siteUrl, entries)}`);
}

function contactLines({ siteUrl, contact }: AgentContent): string {
  return [
    `- Email: ${contact.email}`,
    `- WhatsApp dan telepon: ${formatWhatsAppNumber(contact.whatsappNumber)}`,
    `- Alamat: ${plain(contact.address)}`,
    `- Jam operasional: ${contact.operatingHours}`,
    `- Konsultasi: ${siteUrl}/kontak`,
  ].join("\n");
}

export async function getAgentContent(): Promise<{ content: AgentContent; indexable: boolean }> {
  const [settings, home, discovery] = await Promise.all([getSiteSettings(), getHomePageData(), getHomeDiscoveryData()]);
  return {
    indexable: canIndexPublicSite(settings),
    content: {
      siteUrl: resolveSiteUrl(settings),
      brand: settings.brand,
      contact: settings.contact,
      stats: home.stats,
      academies: home.academies.map((row) => ({ name: `${row.code}: ${row.nameId}`, path: `/academy/${row.slug}`, note: row.focusId })),
      flagships: home.flagships.map((row) => ({ name: `${row.code}: ${row.titleId}`, path: `/flagship/${row.slug}`, note: row.taglineId })),
      segments: home.segments.map((row) => ({ name: row.nameId, path: `/solusi/${row.slug}`, note: row.summaryId })),
      topics: home.hotTopics.map((row) => ({ name: row.titleId, path: `/topik/${row.slug}` })),
      pathways: discovery.pathways.map((row) => ({ name: row.nameId, path: `/pathway/${row.slug}`, note: row.descriptionId })),
    },
  };
}

/** Indeks situs untuk agen AI, mengikuti format https://llmstxt.org. */
export function buildLlmsTxt(content: AgentContent): string {
  const { siteUrl, brand, stats } = content;
  const strategic = STRATEGIC_PAGES.map((page) => ({ name: page.label, path: strategicPath(page), note: page.teaser }));
  const articles = INSIGHT_ARTICLES_2027.filter((article) => article.status === "PUBLISHED")
    .map((article) => ({ name: article.title, path: `/insight/${article.slug}`, note: article.seoDescription }));
  return [
    `# ${brand.name}`,
    `> ${homeDescription(stats.programs)}`,
    `${brand.name} (${brand.legalName}) melayani bank dan lembaga jasa keuangan di Indonesia. Konten utama berbahasa Indonesia. Harga di situs merupakan estimasi awal; penawaran resmi diajukan melalui halaman TNA dan RFQ.`,
    ...sections(siteUrl, [
      ["Halaman utama", MAIN_PAGES],
      ["Layanan dan topik pelatihan", strategic],
      ["Academy", content.academies],
      ["Program Flagship", content.flagships],
      ["Solusi per segmen", content.segments],
      ["Topik aktual", content.topics],
      ["Learning Pathway", content.pathways],
      ["Insight", articles],
    ]),
    `## Kontak\n\n${contactLines(content)}`,
    `## Akses untuk agen\n\n${[
      `- [Server MCP katalog](${siteUrl}/.well-known/mcp/server-card.json): pencarian dan detail program, hanya baca, endpoint ${siteUrl}/api/mcp`,
      `- [Sitemap](${siteUrl}/sitemap.xml): seluruh URL publik, termasuk halaman setiap program`,
    ].join("\n")}`,
    ...sections(siteUrl, [["Optional", POLICY_PAGES]]),
  ].join("\n\n") + "\n";
}

/** Representasi Markdown dari halaman beranda. */
export function buildHomeMarkdown(content: AgentContent): string {
  const { siteUrl, brand, stats } = content;
  return [
    `# ${brand.name}: Mitra Training Perbankan dan Lembaga Jasa Keuangan`,
    homeDescription(stats.programs),
    `${brand.positioning}. Katalog memuat ${stats.academies} Academy, ${stats.programs} program, ${stats.flagships} Program Flagship, dan ${stats.pathways} Learning Pathway.`,
    ...sections(siteUrl, [
      ["Mulai dari sini", MAIN_PAGES],
      ["Academy", content.academies],
      ["Program Flagship", content.flagships],
      ["Solusi per segmen", content.segments],
    ]),
    `## Pertanyaan umum\n\n${getHomeFaqs(stats).map(({ question, answer }) => `### ${question}\n\n${answer}`).join("\n\n")}`,
    `## Kontak\n\n${contactLines(content)}`,
    `Indeks lengkap untuk agen AI: ${siteUrl}/llms.txt`,
  ].join("\n\n") + "\n";
}

export function agentTextResponse(body: string, contentType: string, indexable: boolean, headers?: HeadersInit): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Content-Type", contentType);
  // Berkas teks tidak dapat membawa meta robots, jadi staging ditandai lewat header.
  if (!indexable) responseHeaders.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(body, { headers: responseHeaders });
}
