"use client";

import { memo, useMemo } from "react";
import { AomiWidget } from "@aomi-labs/widget";
import "@aomi-labs/widget/styles.css";
import { base } from "viem/chains";
import type { AomiPublicConfig } from "@/lib/aomi/config";

const BASE_WALLETS = {
  evm: {
    chains: [base] as [typeof base],
    appName: "Mirrorline",
    rpcUrls: { [base.id]: "https://mainnet.base.org" },
  },
  solana: false as const,
};

const GUEST_FEATURES = { library: false, theme: false };

/**
 * Public guest embed. No auth provider is passed, so chat starts without an
 * API key or a wallet. The EVM wallet list is Base only and lives in the
 * widget sidebar, which the widget opens when a signature is required.
 */
export const AomiChat = memo(function AomiChat({
  theme,
  config,
}: {
  theme: "light" | "dark";
  config: AomiPublicConfig;
}) {
  const clientOptions = useMemo(
    () => (config.apiKey ? { apiKey: config.apiKey } : undefined),
    [config.apiKey],
  );

  return (
    <AomiWidget
      agent={config.agent}
      baseUrl={config.baseUrl}
      theme={theme}
      height="100%"
      width="100%"
      showSidebar
      showHeader
      walletPosition="footer"
      walletFamilies={["evm"]}
      wallets={BASE_WALLETS}
      clientOptions={clientOptions}
      features={GUEST_FEATURES}
    />
  );
});
