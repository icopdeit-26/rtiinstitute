import { describe, expect, it } from "vitest";
import { buildLeadFormView } from "@/lib/leads/lead-detail";
import { parseInquiryContact } from "@/lib/leads/inquiry-needs";

describe("quick inquiry contact", () => {
  it("accepts email or WhatsApp numbers in the formats people type", () => {
    expect(parseInquiryContact(" HRD@Bank.co.id ")).toEqual({ email: "hrd@bank.co.id", whatsapp: "" });
    for (const value of ["0812-3456-7890", "+62 812 3456 7890", "81234567890", "6281234567890"]) {
      expect(parseInquiryContact(value)).toEqual({ email: "", whatsapp: "+6281234567890" });
    }
    expect(parseInquiryContact("+65 8123 4567")).toEqual({ email: "", whatsapp: "+6581234567" });
  });

  it("rejects values that cannot be used to reply", () => {
    for (const value of ["", "budi", "budi@", "a@b", "0812", "0812345678901234567", "a b@bank.co.id", "a@bank.co.id,b@bank.co.id", "x".repeat(300)]) {
      expect(parseInquiryContact(value)).toBeNull();
    }
  });

  it("shows need, message, and origin with readable labels in the CRM", () => {
    const fields = buildLeadFormView({
      requestType: "QUICK_INQUIRY", requestCode: "REQ-1", topicTitle: "Pelatihan ICoFR",
      needType: "In-house training", message: "Untuk 25 orang", formSource: "landing_icofr",
    }, []).groups.flatMap((group) => group.fields);
    expect(fields).toContainEqual({ label: "Jenis kebutuhan", value: "In-house training" });
    expect(fields).toContainEqual({ label: "Pesan", value: "Untuk 25 orang" });
    expect(fields).toContainEqual({ label: "Halaman asal formulir", value: "landing_icofr" });
  });
});
