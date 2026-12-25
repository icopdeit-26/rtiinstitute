import { describe, expect, it } from "vitest";
import { buildInterestMessage, buildWhatsAppUrl, formatWhatsAppNumber } from "@/lib/utils";

describe("buildInterestMessage", () => {
  it("names the program or service being viewed", () => {
    expect(buildInterestMessage("RTI Institute", "  Integrated GRC\n Masterclass ")).toBe(
      "Halo RTI Institute, saya tertarik mendapatkan informasi lebih lanjut mengenai Integrated GRC Masterclass. Mohon informasi silabus, jadwal dan penawaran pelatihannya.",
    );
  });

  it("falls back to a general consultation and bounds long subjects", () => {
    expect(buildInterestMessage("RTI Institute", "  ")).toContain("berkonsultasi");
    expect(buildInterestMessage("RTI Institute", "x".repeat(500)).length).toBeLessThan(320);
  });

  it("survives WhatsApp URL encoding", () => {
    const url = new URL(buildWhatsAppUrl("0811 1143 989", buildInterestMessage("RTI Institute", "CASA & Funding")));
    expect(url.pathname).toBe("/628111143989");
    expect(url.searchParams.get("text")).toContain("CASA & Funding");
  });
});

describe("formatWhatsAppNumber", () => {
  it("shows the same number the link uses", () => {
    expect(formatWhatsAppNumber("6287883336017")).toBe("+62 878 8333 6017");
    expect(formatWhatsAppNumber("0811 1143 989")).toBe("+62 811 1143 989");
  });
});
