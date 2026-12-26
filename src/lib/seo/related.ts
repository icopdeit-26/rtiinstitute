import { INSIGHT_ARTICLES_2027, type InsightArticle } from "@/data/insights-2027";
import { STRATEGIC_PAGES, type StrategicPage } from "@/data/strategic-pages";

const PUBLISHED = INSIGHT_ARTICLES_2027.filter((article) => article.status === "PUBLISHED");

/** Landing page yang mencantumkan program ini; yang paling fokus (daftar programnya paling pendek) didahulukan. */
export function strategicPagesForProgram(code: string, limit = 2): StrategicPage[] {
  return STRATEGIC_PAGES.filter((page) => page.programCodes.includes(code))
    .toSorted((a, b) => a.programCodes.length - b.programCodes.length)
    .slice(0, limit);
}

export function strategicPagesForArticle(slug: string, limit = 3): StrategicPage[] {
  return STRATEGIC_PAGES.filter((page) => page.insightSlugs.includes(slug)).slice(0, limit);
}

/** Artikel yang dirujuk landing page terkait lebih dulu, lalu artikel dari academy yang sama. */
export function articlesForProgram(program: { code: string; academyCode: string }, limit = 2): InsightArticle[] {
  const linked = new Set(strategicPagesForProgram(program.code, STRATEGIC_PAGES.length).flatMap((page) => page.insightSlugs));
  const score = (article: InsightArticle) => {
    const academy = article.relatedAcademyCodes.indexOf(program.academyCode);
    return (linked.has(article.slug) ? 10 : 0) + (academy < 0 ? 0 : 5 - academy);
  };
  return PUBLISHED.filter((article) => score(article) > 0).toSorted((a, b) => score(b) - score(a)).slice(0, limit);
}

/** Kedekatan artikel: landing page yang sama, pilar yang sama, lalu academy yang beririsan. */
export function relatedArticles(article: InsightArticle, limit = 4): InsightArticle[] {
  const pages = STRATEGIC_PAGES.filter((page) => page.insightSlugs.includes(article.slug));
  const score = (other: InsightArticle) =>
    pages.filter((page) => page.insightSlugs.includes(other.slug)).length * 4
    + (other.pillar === article.pillar ? 3 : 0)
    + other.relatedAcademyCodes.filter((code) => article.relatedAcademyCodes.includes(code)).length;
  return PUBLISHED.filter((other) => other.slug !== article.slug).toSorted((a, b) => score(b) - score(a)).slice(0, limit);
}

/** Program pada landing page terkait; dipakai sebelum pilihan umum per academy. */
export function programCodesForArticle(slug: string): string[] {
  return [...new Set(strategicPagesForArticle(slug, STRATEGIC_PAGES.length).flatMap((page) => page.programCodes))];
}
