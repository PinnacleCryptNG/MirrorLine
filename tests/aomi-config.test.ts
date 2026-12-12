import { describe, expect, it } from "vitest";
import { readAomiPublicConfig } from "@/lib/aomi/config";
import { countMatchingMessages } from "@/lib/aomi/deliver-prompt";
import { AOMI_STARTER_PROMPTS } from "@/lib/aomi/prompts";
import nextConfig, { aomiConnectSources } from "@/next.config";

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

  it("allows a configured Aomi origin in connect-src without dropping the default host", async () => {
    expect(aomiConnectSources("  ")).toEqual(["https://aomi.chat", "wss://aomi.chat"]);
    expect(aomiConnectSources("https://aomi.example.com/agent")).toEqual([
      "https://aomi.chat",
      "wss://aomi.chat",
      "https://aomi.example.com",
      "wss://aomi.example.com",
    ]);
    expect(aomiConnectSources("javascript:alert(1)")).toEqual(["https://aomi.chat", "wss://aomi.chat"]);

    const previous = process.env.NEXT_PUBLIC_AOMI_BASE_URL;
    process.env.NEXT_PUBLIC_AOMI_BASE_URL = "https://desk.example/aomi";
    try {
      const headersList = await nextConfig.headers!();
      const csp = headersList
        .find((rule) => rule.source === "/:path*")
        ?.headers.find((header) => header.key === "Content-Security-Policy")?.value;
      expect(csp).toContain("https://desk.example");
      expect(csp).toContain("wss://desk.example");
      expect(csp).toContain("https://aomi.chat");
    } finally {
      if (previous === undefined) delete process.env.NEXT_PUBLIC_AOMI_BASE_URL;
      else process.env.NEXT_PUBLIC_AOMI_BASE_URL = previous;
    }
  });

  it("treats a repeated starter as sent only after a new matching message", () => {
    const first = "On Base (chain ID 8453), what is the current gas price";
    const prior = [first];
    const baseline = countMatchingMessages(prior, first.slice(0, 48));
    expect(countMatchingMessages(prior, first.slice(0, 48))).toBe(baseline);
    expect(countMatchingMessages([...prior, first], first.slice(0, 48))).toBeGreaterThan(baseline);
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
