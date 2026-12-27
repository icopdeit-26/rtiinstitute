import { describe, expect, it } from "vitest";
import { INSIGHT_DRAFTS } from "@/data/insight-drafts";
import { getPublishedInsightBySlug, INSIGHT_ARTICLES_2027 } from "@/data/insights-2027";
import { duplicateGroups, integrationStatus, reviewDueAt } from "@/lib/seo/admin-report";
import { joinId, lowerFirst, programFaqs } from "@/lib/seo/program-copy";
import { articlesForProgram, programCodesForArticle, relatedArticles, strategicPagesForArticle, strategicPagesForProgram } from "@/lib/seo/related";

describe("related content", () => {
  it("prefers the most focused landing page and its articles for a program", () => {
    expect(strategicPagesForProgram("IAC-14").map((page) => page.slug)).toEqual(["icofr", "pendampingan-icofr"]);
    expect(strategicPagesForProgram("TIDAK-ADA")).toEqual([]);
    expect(articlesForProgram({ code: "IAC-14", academyCode: "IAC" })[0].slug).toBe("program-audit-internal-berbasis-risiko-dan-icofr-bank");
  });

  it("ranks related articles by topic instead of returning the same list everywhere", () => {
    const lists = INSIGHT_ARTICLES_2027.map((article) => relatedArticles(article).map(({ slug }) => slug));
    INSIGHT_ARTICLES_2027.forEach((article, index) => expect(lists[index]).not.toContain(article.slug));
    expect(new Set(lists.map((list) => list.join())).size).toBeGreaterThan(6);
    const slug = "pelatihan-cybersecurity-awareness-dan-bcm-perbankan";
    expect(strategicPagesForArticle(slug).map((page) => page.slug)).toContain("cybersecurity-perbankan");
    expect(programCodesForArticle(slug)).toContain("DTC-17");
  });
});

describe("program FAQ", () => {
  const program = {
    titleId: "Continuous Auditing", days: 2, target: "SKAI, data analyst", prerequisite: "Pengalaman 3 tahun", topics: ["Konsep", "KRI"],
    caseStudy: "Pemantauan override", deliverables: ["Continuous Audit Plan"], evaluation: "Pre/post-test", regulatoryRelevance: "POJK 1/POJK.03/2019",
    formats: ["INHOUSE"], nextProgram: { code: "IAC-13", titleId: "Continuous Control Monitoring" },
  };

  it("answers from catalog fields and keeps acronyms intact", () => {
    const faqs = programFaqs(program);
    expect(faqs).toHaveLength(5);
    expect(faqs[0].answer).toBe("Peserta yang dituju: SKAI, data analyst. Pengalaman 3 tahun.");
    expect(faqs[2].answer).toBe("Peserta menyusun Continuous Audit Plan. Cara penilaian: Pre/post-test.");
    expect(faqs[1].answer).toBe("Selama 2 hari, peserta membahas konsep dan KRI. Studi kasusnya: pemantauan override.");
    expect(faqs[4].answer).toContain("Continuous Control Monitoring (IAC-13)");
  });

  it("keeps product names, abbreviations and formal terms capitalised", () => {
    for (const term of ["VaR & sensitivitas", "PivotTable", "Power BI", "Permendagri 79/2022", "Business Impact Analysis", "POJK 12/2024"]) expect(lowerFirst(term)).toBe(term);
    expect(lowerFirst("Pemantauan KRI harian")).toBe("pemantauan KRI harian");
    expect(joinId(["kredit, pasar", "RCSA", "ICAAP"])).toBe("kredit, pasar; RCSA; dan ICAAP");
  });

  it("omits questions the catalog cannot answer", () => {
    expect(programFaqs({ ...program, deliverables: [], regulatoryRelevance: " ", nextProgram: null })).toHaveLength(2);
  });
});

describe("editorial drafts and SEO report helpers", () => {
  it("never exposes drafts through the public article list", () => {
    for (const draft of INSIGHT_DRAFTS) {
      expect(draft.status).toBe("DRAFT");
      expect(getPublishedInsightBySlug(draft.slug)).toBeUndefined();
      expect(draft.references.length).toBeGreaterThan(0);
      expect(draft.seoDescription.length).toBeLessThanOrEqual(165);
    }
  });

  it("reports integrations as connected only when their configuration is valid", () => {
    expect(integrationStatus({}).every(({ connected }) => !connected)).toBe(true);
    expect(integrationStatus({ NEXT_PUBLIC_GA_MEASUREMENT_ID: "UA-1" })[1].connected).toBe(false);
    expect(integrationStatus({ NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: "token" })[0].connected).toBe(true);
  });

  it("groups exact duplicates and schedules the next review", () => {
    expect(duplicateGroups(["Risiko", "risiko ", "Audit"], (item) => item)).toEqual([["Risiko", "risiko "]]);
    expect(reviewDueAt("2026-11-22").toISOString().slice(0, 10)).toBe("2027-05-21");
  });
});
