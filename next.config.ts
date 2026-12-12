import type { NextConfig } from "next";

/** Origins the guest widget may call. Includes a custom NEXT_PUBLIC_AOMI_BASE_URL when set. */
export function aomiConnectSources(baseUrl = process.env.NEXT_PUBLIC_AOMI_BASE_URL): string[] {
  const sources = ["https://aomi.chat", "wss://aomi.chat"];
  const configured = baseUrl?.trim();
  if (!configured) return sources;
  try {
    const url = new URL(configured);
    if (url.protocol !== "https:" && url.protocol !== "http:") return sources;
    if (!sources.includes(url.origin)) sources.push(url.origin);
    const socket = `${url.protocol === "https:" ? "wss:" : "ws:"}//${url.host}`;
    if (!sources.includes(socket)) sources.push(socket);
  } catch {
    // An invalid optional origin stays off the policy. The default host remains allowed.
  }
  return sources;
}

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost", "0.0.0.0"],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data:",
              [
                "connect-src 'self'",
                "https://api.bitget.com",
                ...aomiConnectSources(),
                "https://mainnet.base.org",
                "https://*.walletconnect.com",
                "wss://*.walletconnect.com",
                "https://*.walletconnect.org",
                "wss://*.walletconnect.org",
                "https://rpc.walletconnect.org",
                "https://explorer-api.walletconnect.com",
                "https://api.web3modal.org",
                "https://pulse.walletconnect.org",
                "https://keys.coinbase.com",
                "wss://www.walletlink.org",
              ].join(" "),
              "frame-src 'self' https://verify.walletconnect.com https://verify.walletconnect.org https://secure.walletconnect.com",
              "worker-src 'self' blob:",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
