// Memberi tahu Bing dan mesin pencari lain yang memakai IndexNow bahwa halaman berubah.
// Dijalankan manual setelah rilis yang mengubah isi:
//
//   node scripts/seo/indexnow.mjs --dry-run            hanya menampilkan jumlah halaman
//   node scripts/seo/indexnow.mjs --since 2026-12-26   hanya halaman yang berubah sejak tanggal itu
//
// Kepemilikan situs dibuktikan lewat berkas `public/<token>.txt`. Isinya memang publik, bukan rahasia.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ORIGIN = "https://rtiinstitute.id";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS = 10_000;
const PUBLIC_DIRECTORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public");

/** Token kepemilikan, dibaca dari nama berkasnya. Isi berkas harus sama dengan namanya. */
export function readOwnershipToken(directory = PUBLIC_DIRECTORY) {
  const files = readdirSync(directory).filter((name) => /^[a-f0-9]{32}\.txt$/.test(name));
  if (files.length !== 1) throw new Error(`Harus ada tepat satu berkas token IndexNow di public, ditemukan ${files.length}.`);
  const token = files[0].slice(0, -4);
  if (readFileSync(path.join(directory, files[0]), "utf8").trim() !== token) throw new Error("Isi berkas token IndexNow tidak sama dengan namanya.");
  return token;
}

export function parseSitemap(xml) {
  const decode = (value) => value.trim().replace(/&(amp|lt|gt|quot|apos);/g, (_, name) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[name]);
  return [...xml.matchAll(/<(?:url|sitemap)>([\s\S]*?)<\/(?:url|sitemap)>/g)].flatMap(([, entry]) => {
    const loc = entry.match(/<loc>([\s\S]*?)<\/loc>/)?.[1];
    const lastmod = entry.match(/<lastmod>([\s\S]*?)<\/lastmod>/)?.[1];
    return loc ? [{ loc: decode(loc), lastmod: lastmod?.trim() }] : [];
  });
}

/** Hanya URL situs ini. Dengan `since`, halaman tanpa lastmod dilewati karena perubahannya tidak diketahui. */
export function selectUrls(entries, { origin = ORIGIN, since } = {}) {
  const start = since ? Date.parse(since) : undefined;
  if (since && !/^\d{4}-\d{2}-\d{2}$/.test(since) || Number.isNaN(start)) throw new Error("--since harus berformat YYYY-MM-DD.");
  const urls = entries
    .filter(({ loc }) => URL.parse(loc)?.origin === origin)
    .filter(({ lastmod }) => start === undefined || (lastmod && Date.parse(lastmod) >= start))
    .map(({ loc }) => loc);
  return [...new Set(urls)];
}

async function getText(url) {
  const response = await fetch(url, { headers: { "User-Agent": "RTI-IndexNow/1.0" }, redirect: "error", signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${url} menjawab HTTP ${response.status}.`);
  return response.text();
}

async function main(argv) {
  const dryRun = argv.includes("--dry-run");
  const since = argv.includes("--since") ? argv[argv.indexOf("--since") + 1] || undefined : undefined;
  const token = readOwnershipToken();

  const sections = selectUrls(parseSitemap(await getText(`${ORIGIN}/sitemap.xml`)));
  const entries = [];
  for (const section of sections) entries.push(...parseSitemap(await getText(section)));
  const urls = selectUrls(entries, { since });
  console.log(`${urls.length} dari ${entries.length} halaman dipilih${since ? ` (berubah sejak ${since})` : ""}.`);
  if (urls.length > MAX_URLS) throw new Error(`Melebihi batas ${MAX_URLS} URL per pengiriman.`);
  if (!urls.length || dryRun) return;

  const keyLocation = `${ORIGIN}/${token}.txt`;
  if ((await getText(keyLocation)).trim() !== token) throw new Error("Berkas token di produksi belum sesuai. Deploy dulu, lalu ulangi.");
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(ORIGIN).host, key: token, keyLocation, urlList: urls }),
    signal: AbortSignal.timeout(30_000),
  });
  // 200: diterima. 202: diterima, token masih diperiksa. Keduanya bukan jaminan halaman akan diindeks.
  if (![200, 202].includes(response.status)) throw new Error(`IndexNow menolak: HTTP ${response.status} ${(await response.text()).slice(0, 300)}`);
  console.log(`IndexNow menerima ${urls.length} URL (HTTP ${response.status}).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
