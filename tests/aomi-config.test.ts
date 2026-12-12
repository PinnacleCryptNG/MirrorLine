import { describe, expect, it } from "vitest";
import { readAomiPublicConfig } from "@/lib/aomi/config";
import { AOMI_STARTER_PROMPTS } from "@/lib/aomi/prompts";

describe("Aomi guest embed", () => {
  it("leaves public guest settings unset when the optional env vars are blank", () => {
    const previous = {
      baseUrl: process.env.NEXT_PUBLIC_AOMI_BASE_URL,
      agent: process.env.NEXT_PUBLIC_AOMI_AGENT,
      apiKey: process.env.NEXT_PUBLIC_AOMI_API_KEY,
    };
    process.env.NEXT_PUBLIC_AOMI_BASE_URL = "  ";
    process.env.NEXT_PUBLIC_AOMI_AGENT = "";
    delete process.env.NEXT_PUBLIC_AOMI_API_KEY;

    expect(readAomiPublicConfig()).toEqual({
      baseUrl: undefined,
      agent: undefined,
      apiKey: undefined,
    });

    process.env.NEXT_PUBLIC_AOMI_BASE_URL = previous.baseUrl;
    process.env.NEXT_PUBLIC_AOMI_AGENT = previous.agent;
    if (previous.apiKey === undefined) delete process.env.NEXT_PUBLIC_AOMI_API_KEY;
    else process.env.NEXT_PUBLIC_AOMI_API_KEY = previous.apiKey;
  });

  it("ships five Base starter prompts that are real messages", () => {
    expect(AOMI_STARTER_PROMPTS).toHaveLength(5);
    for (const prompt of AOMI_STARTER_PROMPTS) {
      expect(prompt.label.length).toBeGreaterThan(0);
      expect(prompt.message.length).toBeGreaterThan(40);
      expect(prompt.message.toLowerCase()).toContain("base");
    }
  });
});
