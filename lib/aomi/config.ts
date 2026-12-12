/**
 * Public Aomi embed settings. Blank values keep the widget in public guest
 * mode: https://aomi.chat, agent aomi/main, and no API key.
 *
 * Next inlines NEXT_PUBLIC_* only when each name is read literally.
 */
export type AomiPublicConfig = {
  baseUrl?: string;
  agent?: string;
  apiKey?: string;
};

function nonempty(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function readAomiPublicConfig(): AomiPublicConfig {
  return {
    baseUrl: nonempty(process.env.NEXT_PUBLIC_AOMI_BASE_URL),
    agent: nonempty(process.env.NEXT_PUBLIC_AOMI_AGENT),
    apiKey: nonempty(process.env.NEXT_PUBLIC_AOMI_API_KEY),
  };
}
