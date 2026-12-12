export type AomiStarterPrompt = {
  id: string;
  label: string;
  message: string;
};

/**
 * One-click messages for Mirrorline's investigation desk. Each string is sent
 * to Aomi as a guest chat turn on Base. They ask for a read or a simulation,
 * and they do not ask Aomi to broadcast a transaction.
 */
export const AOMI_STARTER_PROMPTS: readonly AomiStarterPrompt[] = [
  {
    id: "base-gas",
    label: "Base gas & status",
    message:
      "On Base (chain ID 8453), what is the current gas price and is the network healthy? Reply with the latest base fee and a one-line status. Do not ask me to connect a wallet or sign anything.",
  },
  {
    id: "inspect-usdc",
    label: "Inspect a Base contract",
    message:
      "Inspect the canonical USDC contract on Base, 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913. Summarize the token, the chain, and whether this address matches Base USDC. Read only — do not broadcast a transaction.",
  },
  {
    id: "simulate-transfer",
    label: "Simulate a transfer",
    message:
      "Simulate a transfer of 1 USDC on Base (chain ID 8453) from 0x0000000000000000000000000000000000000001 to 0x0000000000000000000000000000000000000002. Do not broadcast it and do not ask me to sign. Tell me whether the simulation would revert and why.",
  },
  {
    id: "review-safety",
    label: "Review before signing",
    message:
      "Before I sign anything on Base, explain how you review a transaction for safety: the calls, the recipient, chain ID 8453, the simulation, and what would make you refuse to broadcast. Do not ask me to connect a wallet yet.",
  },
  {
    id: "base-balance",
    label: "Check a Base balance",
    message:
      "Check the ETH balance of vitalik.eth on Base (chain ID 8453). This is a read-only balance check. Do not ask me to connect a wallet or sign a transaction.",
  },
];
