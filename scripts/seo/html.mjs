// Pembaca HTML minimal untuk audit SEO. Masukannya HTML hasil render React, sehingga
// pemindaian tag sederhana sudah cukup dan tidak perlu dependensi tambahan.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#x27": "'", "#39": "'" };

export function decodeEntities(value) {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+[0-9]*);/gi, (match, name) => {
    const key = name.toLowerCase();
    if (ENTITIES[key] !== undefined) return ENTITIES[key];
    if (key.startsWith("#x")) return String.fromCodePoint(Number.parseInt(key.slice(2), 16));
    if (key.startsWith("#")) return String.fromCodePoint(Number.parseInt(key.slice(1), 10));
    return match;
  });
}

export function attributes(tag) {
  const result = {};
  const body = tag.replace(/^<\/?[a-z0-9-]+/i, "").replace(/\/?>$/, "");
  for (const match of body.matchAll(/([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    result[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return result;
}

export function textOf(html) {
  return decodeEntities(
    html
      .replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

export function parsePage(html) {
  const visible = html.replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, " ");
  const metas = (html.match(/<meta\b[^>]*>/gi) ?? []).map(attributes);
  const links = (html.match(/<link\b[^>]*>/gi) ?? []).map(attributes);
  const meta = (key) =>
    metas.find((item) => (item.name ?? item.property ?? "").toLowerCase() === key)?.content?.trim() ?? null;
  const mainHtml = visible.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? visible;

  const jsonLd = [];
  const jsonLdErrors = [];
  for (const match of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(match[1]);
      jsonLd.push(...(Array.isArray(parsed) ? parsed : [parsed]));
    } catch (error) {
      jsonLdErrors.push(error.message);
    }
  }

  const anchors = (scope) =>
    [...scope.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)].map((match) => {
      const attrs = attributes(match[0].match(/^<a\b[^>]*>/i)[0]);
      const imageAlt = (match[1].match(/<img\b[^>]*>/gi) ?? []).map((tag) => attributes(tag).alt ?? "").join(" ");
      return {
        href: attrs.href ?? "",
        rel: attrs.rel ?? "",
        text: (attrs["aria-label"] || textOf(match[1]) || imageAlt).trim(),
      };
    });

  return {
    lang: attributes(html.match(/<html\b[^>]*>/i)?.[0] ?? "<html>").lang ?? null,
    titles: [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)]
      .map((match) => textOf(match[1]))
      // <title> di dalam ikon SVG bukan judul halaman.
      .slice(0, 1),
    description: meta("description"),
    robots: metas
      .filter((item) => ["robots", "googlebot"].includes((item.name ?? "").toLowerCase()))
      .map((item) => item.content ?? "")
      .join(", "),
    viewport: meta("viewport"),
    canonicals: links.filter((item) => item.rel === "canonical").map((item) => item.href),
    alternates: links.filter((item) => item.rel === "alternate" && item.hreflang),
    og: {
      title: meta("og:title"),
      description: meta("og:description"),
      image: meta("og:image"),
      url: meta("og:url"),
      type: meta("og:type"),
    },
    twitterCard: meta("twitter:card"),
    headings: [...visible.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((match) => ({
      level: Number(match[1]),
      text: textOf(match[2]),
    })),
    images: (visible.match(/<img\b[^>]*>/gi) ?? []).map(attributes),
    anchors: anchors(visible),
    mainAnchors: anchors(mainHtml),
    mainText: textOf(mainHtml),
    jsonLd,
    jsonLdErrors,
  };
}
