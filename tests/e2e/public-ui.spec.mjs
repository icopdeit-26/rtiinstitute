import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WIDTHS = [320, 360, 390, 414, 430, 768, 820, 1024, 1180, 1366, 1440, 1920];
const ROUTES = [
  "/", "/tentang", "/program", "/flagship", "/pathway", "/kalender", "/solusi-hrd-bank", "/in-house-training-perbankan",
  "/training-perbankan", "/hrd-planner", "/harga", "/regulasi", "/insight", "/kontak", "/tna", "/tna?tab=rfq",
  "/request-tema", "/trust-center", "/trainer", "/dokumen", "/privasi", "/terms", "/admin/login", "/admin/forgot-password",
];
const DETAIL_ROUTES = ["academy", "program", "flagship", "pathway", "solusi", "topik", "insight"];

async function detailPaths(request) {
  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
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

test("setiap halaman publik responsif pada 12 lebar layar tanpa galat konsol", async ({ page, request }) => {
  test.setTimeout(600_000);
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
  await page.getByRole("button", { name: /Program Training/ }).click();
  const paths = await page.locator("a[href]").evaluateAll((links) => [...new Set(links
    .map((link) => new URL(link.href)).filter((url) => url.origin === location.origin).map((url) => url.pathname + url.search))]);
  expect(paths.length).toBeGreaterThan(40);
  const broken = [];
  for (const path of paths) {
    const response = await request.get(path);
    if (!response.ok()) broken.push(`${response.status()} ${path}`);
  }
  expect(broken).toEqual([]);
});

test("beranda memuat 12 seksi inti dan CTA yang benar @cross", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Building Capabilities\.\s*Transforming Organizations\./);
  for (const name of [
    "Temukan perjalanan belajar yang tepat", "Bidang keahlian", "Program unggulan",
    /^(Pelatihan mendatang|Rencana pelatihan 2027)$/, "Konsultasikan kebutuhan training Anda",
    "Solusi korporat untuk seluruh siklus pengembangan SDM", "Insight dan pembaruan regulasi",
    "Dapat diperiksa sebelum Anda memilih", "Pertanyaan umum", /Next Capability/,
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
    await page.getByRole("button", { name: "Layanan" }).click();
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
  await expect(menu.getByRole("link", { name: "Hubungi RTI" })).toBeVisible();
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
  await bar.getByRole("link", { name: "Konsultasi" }).click();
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

test("konsultasi singkat tervalidasi dan tersimpan", async ({ page }) => {
  await page.goto("/kontak?topic=Uji%20otomatis%20GRC#quick-inquiry");
  await dismissConsent(page);
  const form = page.locator("#quick-inquiry form");
  await expect(form.getByLabel("Topik training")).toHaveValue("Uji otomatis GRC");
  await form.getByRole("button", { name: "Ajukan konsultasi" }).click();
  await expect(form.getByLabel("Nama")).toBeFocused();
  await form.getByLabel("Nama").fill("Penguji Otomatis");
  await form.getByLabel("Institusi").fill("Lembaga Sintetis");
  await form.getByLabel("Email aktif").fill("uji@example.com");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Ajukan konsultasi" }).click();
  await expect(page.getByRole("status")).toContainText("Nomor referensi");
});

test("tangkapan layar halaman utama", async ({ page, request }) => {
  test.setTimeout(300_000);
  await page.goto("/");
  await dismissConsent(page);
  for (const route of ["/program", "/kontak", "/trust-center", "/privasi", "/tentang", "/harga", "/kalender", "/admin/login", ...(await detailPaths(request))]) {
    for (const [device, width, height] of [["hp", 390, 844], ["ipad", 820, 1180], ["desktop", 1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      await page.waitForLoadState("load");
      await page.screenshot({ path: `shots/${device}${route.replace(/\//g, "_").slice(0, 60)}.jpg`, type: "jpeg", quality: 65 });
    }
  }
});
