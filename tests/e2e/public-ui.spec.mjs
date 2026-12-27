import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 820, 834, 1024, 1180, 1280, 1366, 1440, 1920];
const ROUTES = [
  "/", "/tentang", "/program", "/flagship", "/pathway", "/kalender", "/solusi-hrd-bank", "/in-house-training-perbankan",
  "/training-perbankan", "/hrd-planner", "/harga", "/regulasi", "/insight", "/kontak", "/tna", "/tna?tab=rfq",
  "/request-tema", "/trust-center", "/trainer", "/dokumen", "/privasi", "/terms", "/admin/login", "/admin/forgot-password",
];
const DETAIL_ROUTES = ["academy", "program", "flagship", "pathway", "solusi", "topik", "insight", "pelatihan", "layanan"];

/** Semua path dari sitemap index beserta sitemap per bagian. */
async function sitemapPaths(request) {
  const locations = async (path) =>
    [...(await (await request.get(path)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  const sections = await locations("/sitemap.xml");
  return (await Promise.all(sections.map(locations))).flat();
}

async function detailPaths(request) {
  const paths = await sitemapPaths(request);
  return DETAIL_ROUTES.map((kind) => paths.find((path) => path.startsWith(`/${kind}/`))).filter(Boolean);
}

/** Tutup banner persetujuan lewat pilihan esensial seperti pengunjung biasa. */
async function dismissConsent(page) {
  const essential = page.getByRole("button", { name: "Esensial", exact: true });
  await essential.waitFor({ state: "visible", timeout: 10_000 }).catch(() => {});
  if (await essential.isVisible()) {
    await essential.click();
    await expect(essential).toBeHidden();
  }
}

async function overflowing(page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= width + 1) return [];
    return [...document.querySelectorAll("body *")]
      .filter((element) => element.getBoundingClientRect().right > width + 1)
      .slice(0, 6)
      .map((element) => `${element.tagName}.${String(element.className).slice(0, 90)}`);
  });
}

test("setiap halaman publik responsif pada 15 lebar layar tanpa galat konsol", async ({ page, request }) => {
  test.setTimeout(900_000);
  const problems = [];
  let current = "";
  page.on("pageerror", (error) => problems.push(`${current}: pageerror ${error.message.slice(0, 200)}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`${current}: console ${message.text().slice(0, 200)}`);
  });
  const details = await detailPaths(request);
  expect(details.length).toBe(DETAIL_ROUTES.length);
  for (const route of [...ROUTES, ...details]) {
    current = route;
    await page.setViewportSize({ width: 1366, height: 900 });
    const response = await page.goto(route);
    if (response?.status() !== 200) problems.push(`${route}: status ${response?.status()}`);
    if (await page.locator("h1").count() !== 1) problems.push(`${route}: jumlah h1 ${await page.locator("h1").count()}`);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 1024 });
      const wide = await overflowing(page);
      if (route === "/") {
        // Diberi cadangan 15 px untuk scrollbar klasik, yang tidak tampak pada mode headless.
        const clipped = await page.locator("header > div").first().evaluate((bar) => {
          bar.style.paddingRight = `${parseFloat(getComputedStyle(bar).paddingRight) + 15}px`;
          const name = bar.querySelector("a[href='/'] span");
          const result = name.scrollWidth > name.clientWidth + 1;
          bar.style.paddingRight = "";
          return result;
        });
        if (clipped) problems.push(`${route} @${width}: nama merek terpotong`);
      }
      if (wide.length) problems.push(`${route} @${width}: overflow ${wide.join(" | ")}`);
    }
  }
  expect(problems.join("\n")).toBe("");
});

test("aksesibilitas WCAG 2.2 AA pada halaman utama", async ({ page, request }) => {
  test.setTimeout(400_000);
  const problems = [];
  for (const route of [...ROUTES, ...(await detailPaths(request))]) {
    for (const width of [390, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      for (const item of violations) {
        const samples = item.nodes.slice(0, 3).map((node) => `${node.target.join(" ")} ${node.html.slice(0, 160)} ${node.any[0]?.message?.slice(0, 160) ?? ""}`);
        problems.push(`${route} @${width} [${item.impact}] ${item.id} x${item.nodes.length}\n    ${samples.join("\n    ")}`);
      }
    }
  }
  expect(problems.join("\n")).toBe("");
});

test("mode gelap OS tidak menghasilkan teks terang di atas kartu terang", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark", ignoreHTTPSErrors: true, baseURL: "https://localhost:3443" });
  const page = await context.newPage();
  await page.goto("/kontak");
  const { violations } = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  expect(violations.flatMap((item) => item.nodes.map((node) => node.html.slice(0, 160)))).toEqual([]);
  await context.close();
});

test("tautan internal beranda, header, dan footer tidak rusak", async ({ page, request }) => {
  test.setTimeout(240_000);
  await page.goto("/");
  const collect = () => page.locator("a[href]").evaluateAll((links) => links
    .map((link) => new URL(link.href)).filter((url) => url.origin === location.origin).map((url) => url.pathname + url.search));
  const found = [];
  for (const menu of ["Program", "Academy", "Solusi Institusi"]) {
    await page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("button", { name: menu }).click();
    found.push(...await collect());
  }
  const paths = [...new Set(found)];
  expect(paths.length).toBeGreaterThan(60);
  const broken = [];
  for (const path of paths) {
    const response = await request.get(path);
    if (!response.ok()) broken.push(`${response.status()} ${path}`);
  }
  expect(broken).toEqual([]);
});

test("beranda memuat 12 seksi inti dan CTA yang benar @cross", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pelatihan Perbankan dan Pengembangan Kompetensi Profesional");
  await expect(page.getByText(/Belajar dengan Tujuan\.\s*Terapkan di Tempat Kerja\.\s*Tumbuh Bersama\./)).toBeVisible();
  for (const name of [
    "Temukan pelatihan yang sesuai", "Mulai dari kebutuhan institusi Anda", "Program unggulan",
    /^(Pelatihan mendatang|Rencana pelatihan 2027)$/, "Diskusikan kebutuhan Anda",
    "Cara kami mendukung pengembangan SDM", "Insight dan pembaruan regulasi",
    "Kenali kami sebelum bekerja sama", "Pertanyaan umum", /Mari susun rencana pelatihan/,
  ]) await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  await expect(page.getByRole("region", { name: "Cakupan katalog" })).toBeVisible();
  await dismissConsent(page);
  await page.screenshot({ path: `shots/${info.project.name}-home-top.jpg`, type: "jpeg", quality: 70 });
  // Gulir bertahap agar gambar lazy termuat sebelum tangkapan penuh.
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 700) { await page.evaluate((top) => window.scrollTo(0, top), y); await page.waitForTimeout(80); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `shots/${info.project.name}-home.jpg`, type: "jpeg", quality: 60, fullPage: true, scale: "css" });
  expect(await overflowing(page)).toEqual([]);
});

test("pencari program mengarahkan ke katalog terfilter @cross", async ({ page }) => {
  await page.goto("/");
  await dismissConsent(page);
  const finder = page.getByRole("search", { name: "Pencari program" });
  await finder.getByLabel("Tingkat pengalaman").selectOption("ADVANCED");
  await finder.getByLabel("Kata kunci program").fill("audit");
  await finder.getByRole("button", { name: "Cari program" }).click();
  await expect(page).toHaveURL(/\/program\?.*level=ADVANCED/);
  await expect(page.locator("main a[href^='/program/']").first()).toBeVisible();
});

test("navigasi menyesuaikan ukuran layar dan target sentuh minimal 44 px @cross", async ({ page }) => {
  await page.goto("/");
  await dismissConsent(page);
  const desktop = (page.viewportSize()?.width ?? 0) >= 1024;
  if (desktop) {
    await page.getByRole("button", { name: "Solusi Institusi" }).click();
    await expect(page.getByRole("link", { name: /Request Tema Khusus/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#header-services")).toBeHidden();
    return;
  }
  const bar = page.getByRole("navigation", { name: "Navigasi cepat mobile" });
  await expect(bar).toBeVisible();
  for (const control of [...await bar.locator("a,button").all(), page.getByRole("button", { name: "Buka menu navigasi" })]) {
    const box = await control.boundingBox();
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole("button", { name: "Buka menu navigasi" }).click();
  const menu = page.locator("#header-mobile");
  await expect(menu.getByRole("link", { name: "Diskusikan Kebutuhan Anda" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Portal Belajar" })).toHaveAttribute("href", /trainlive/);
});

test("WhatsApp memakai nomor CMS dan pesan sesuai program", async ({ page, request }) => {
  const path = (await detailPaths(request)).find((item) => item.startsWith("/program/"));
  await page.goto(path);
  const link = page.locator("main").getByRole("link", { name: "Konsultasi via WhatsApp" }).first();
  const url = new URL(await link.getAttribute("href"));
  expect(url.origin).toBe("https://wa.me");
  // Nomor di pesan harus sama dengan nomor yang ditampilkan CMS pada halaman kontak.
  const contact = await (await request.get("/kontak")).text();
  expect(contact).toContain(`wa.me${url.pathname}`);
  expect(url.searchParams.get("text")).toMatch(/^Halo RTI Institute, saya tertarik .+ mengenai .+\. Mohon informasi silabus, jadwal dan penawaran pelatihannya\.$/);
});

test("bilah mobile mengganti dan mengembalikan topik WhatsApp saat berpindah halaman", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://wa.me/**", (route) => route.abort());
  await page.goto((await detailPaths(request)).find((item) => item.startsWith("/program/")));
  await dismissConsent(page);
  const title = (await page.locator("main h1").innerText()).replace(/\s+/g, " ").trim();
  const bar = page.getByRole("navigation", { name: "Navigasi cepat mobile" });
  const link = bar.getByRole("link", { name: "WhatsApp" });
  const message = async () => new URL(await link.getAttribute("href")).searchParams.get("text");
  await link.click();
  expect(await message()).toContain(title);
  await bar.getByRole("link", { name: "Proposal" }).click();
  await expect(page).toHaveURL(/\/kontak/);
  await link.click();
  expect(await message()).not.toContain(title);
});

test("jangkar pada tautan beranda tersedia di halaman tujuan", async ({ page }) => {
  await page.goto("/");
  const targets = await page.locator("a[href*='#']").evaluateAll((links) => [...new Set(links
    .map((link) => new URL(link.href)).filter((url) => url.origin === location.origin && url.hash.length > 1).map((url) => url.pathname + url.search + url.hash))]);
  expect(targets.length).toBeGreaterThan(2);
  for (const target of targets) {
    await page.goto(target);
    await expect(page.locator(`[id="${target.split("#")[1]}"]`), target).toHaveCount(1);
  }
});

test("konsultasi singkat tervalidasi dan menerima nomor WhatsApp", async ({ page }) => {
  await page.goto("/kontak?topic=Uji%20otomatis%20GRC&need=REGULATORY#quick-inquiry");
  await dismissConsent(page);
  const section = page.locator("#quick-inquiry");
  const form = section.locator("form");
  await expect(form).toContainText("Uji otomatis GRC");
  await expect(form.getByLabel("Jenis kebutuhan")).toHaveValue("REGULATORY");
  await form.getByRole("button", { name: "Kirim permintaan" }).click();
  await expect(form.getByLabel("Nama")).toBeFocused();
  await form.getByLabel("Nama").fill("Penguji Otomatis");
  await form.getByLabel("Institusi").fill("Lembaga Sintetis");
  await form.getByLabel("Email atau nomor WhatsApp").fill("bukan kontak");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Kirim permintaan" }).click();
  await expect(form.getByRole("alert")).toContainText("email atau nomor WhatsApp");
  await expect(form.getByLabel("Email atau nomor WhatsApp")).toBeFocused();
  await form.getByLabel("Email atau nomor WhatsApp").fill("0812 0000 0000");
  await form.getByRole("button", { name: "Kirim permintaan" }).click();
  await expect(section.getByRole("status")).toContainText("Nomor referensi");
  await expect(section.getByRole("status")).toContainText("melalui WhatsApp");
});

test("landing page strategis memiliki metadata unik, canonical, dan data terstruktur valid", async ({ request }) => {
  const paths = (await sitemapPaths(request)).filter((path) => /^\/(pelatihan|layanan)\//.test(path));
  expect(paths.length).toBe(19);
  const titles = new Set();
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    expect(html, path).toMatch(new RegExp(`<link rel="canonical" href="https://[^"]+${path}"`));
    expect(html, path).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const types = blocks.flat().flatMap((block) => block["@type"]);
    for (const type of ["BreadcrumbList", "Service", "FAQPage"]) expect(types, `${path} ${type}`).toContain(type);
  }
  expect(titles.size).toBe(paths.length);
  expect((await request.get("/pelatihan/tidak-ada")).status()).toBe(404);
});

test("tangkapan layar halaman utama", async ({ page, request }) => {
  test.setTimeout(300_000);
  await page.goto("/");
  await dismissConsent(page);
  for (const route of ["/program", "/pelatihan/icofr", "/layanan/consulting-advisory", "/kontak", "/trust-center", "/privasi", "/tentang", "/harga", "/kalender", "/admin/login", ...(await detailPaths(request))]) {
    for (const [device, width, height] of [["hp", 390, 844], ["ipad", 820, 1180], ["desktop", 1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      await page.waitForLoadState("load");
      await page.screenshot({ path: `shots/${device}${route.replace(/\//g, "_").slice(0, 60)}.jpg`, type: "jpeg", quality: 65 });
    }
  }
});

test("program dan pusat unduhan menggunakan bahasa editorial baru", async ({ page }) => {
  await page.goto("/program/sbg-f01-fundamental-banking-funding");
  await expect(page.getByRole("heading", { name: "Apa yang Akan Dipelajari", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Silabus dan Jadwal Sesi", exact: true })).toBeVisible();
  await expect(page.getByText(/Hasil kerja: Funding Product Map & Pitch Script/)).toBeVisible();
  await page.goto("/dokumen");
  await expect(page.getByRole("heading", { level: 1, name: "Katalog dan Dokumen Pelatihan 2027" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Katalog Pelatihan Perbankan 2027 (PDF)", exact: true })).toBeVisible();
  await expect(page.getByText(/Edisi cetak berisi 306 program/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Lihat katalog terbaru", exact: true })).toHaveAttribute("href", "/program");
});
