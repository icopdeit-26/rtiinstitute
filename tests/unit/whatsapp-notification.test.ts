import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SITE_SETTINGS, retireLegacyContactNumbers } from "@/lib/cms/settings";
import { getWhatsAppConfig, sendLeadWhatsApp } from "@/lib/leads/whatsapp";

const environment = { RTI_WHATSAPP_ACCESS_TOKEN: "t".repeat(40), RTI_WHATSAPP_PHONE_NUMBER_ID: "106540352242922" };
const message = { to: "6287883336017", kind: "RFQ" as const, referenceCode: "RFQ-2026-ABC" };

afterEach(() => vi.unstubAllGlobals());

describe("WhatsApp lead notification", () => {
  it("stays inactive until both credentials are valid", () => {
    expect(getWhatsAppConfig({})).toBeNull();
    expect(getWhatsAppConfig({ ...environment, RTI_WHATSAPP_PHONE_NUMBER_ID: "../me" })).toBeNull();
    expect(getWhatsAppConfig(environment)?.endpoint).toBe("https://graph.facebook.com/v26.0/106540352242922/messages");
  });

  it("sends the approved template with only the form type and reference", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendLeadWhatsApp(getWhatsAppConfig(environment)!, message)).toEqual({ failure: null, retryable: false });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ to: "6287883336017", type: "template", template: { name: "rti_formulir_baru", language: { code: "id" } } });
    expect(body.template.components[0].parameters.map((item: { text: string }) => item.text)).toEqual(["RFQ", "RFQ-2026-ABC"]);
  });

  it("retries throttling and outages but not rejected templates or tokens", async () => {
    const config = getWhatsAppConfig(environment)!;
    const reply = (status: number, code: number) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: { code } }, { status })));
    reply(400, 131056);
    expect((await sendLeadWhatsApp(config, message)).retryable).toBe(true);
    reply(400, 132001);
    expect(await sendLeadWhatsApp(config, message)).toEqual({ failure: "whatsapp_http_400_132001", retryable: false });
    reply(401, 190);
    expect((await sendLeadWhatsApp(config, message)).retryable).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network")));
    expect(await sendLeadWhatsApp(config, message)).toEqual({ failure: "whatsapp_unavailable", retryable: true });
  });
});

describe("retireLegacyContactNumbers", () => {
  const contact = DEFAULT_SITE_SETTINGS.contact;
  it("replaces the stored legacy numbers", () => {
    expect(retireLegacyContactNumbers({
      ...contact, consultationPhoneDisplay: "0811 1143 989", whatsappNumber: "628111143989", whatsappDisplay: "wa.me/628111143989",
    })).toMatchObject({ consultationPhoneDisplay: "0878 8333 6017", whatsappNumber: "6287883336017", whatsappDisplay: "wa.me/6287883336017" });
  });
  it("keeps any other number chosen in the CMS", () => {
    const custom = { ...contact, consultationPhoneDisplay: "021 555 0100", whatsappNumber: "628120000000", whatsappDisplay: "wa.me/628120000000" };
    expect(retireLegacyContactNumbers(custom)).toEqual(custom);
  });
});
