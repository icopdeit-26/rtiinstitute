import { describe, expect, it } from "vitest";
import masterData from "../../prisma/data/master-catalog-2027.json";
import { ACADEMY_SEARCH_TITLES, TOPIC_SEARCH_SNIPPETS, academySearchDescription } from "@/data/search-snippets";

describe("academy and topic search snippets", () => {
  it("cover every published academy and topic", () => {
    expect(Object.keys(ACADEMY_SEARCH_TITLES).sort()).toEqual(masterData.academies.map((item) => item.code).sort());
    expect(Object.keys(TOPIC_SEARCH_SNIPPETS).sort()).toEqual(masterData.hotTopics.map((item) => item.slug).sort());
  });

  it("stay unique and short enough to be shown in full with the brand name", () => {
    const titles = [...Object.values(ACADEMY_SEARCH_TITLES), ...Object.values(TOPIC_SEARCH_SNIPPETS).map((item) => item.title)];
    expect(new Set(titles).size).toBe(titles.length);
    for (const title of titles) expect(`${title} | RTI Institute`.length, title).toBeLessThanOrEqual(60);

    const descriptions = [
      ...Object.values(TOPIC_SEARCH_SNIPPETS).map((item) => item.description),
      ...masterData.academies.map((item) => academySearchDescription(item.focusId, 44)),
    ];
    for (const description of descriptions) expect(description.length, description).toBeLessThanOrEqual(160);
  });
});
