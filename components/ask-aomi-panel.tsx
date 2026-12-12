"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { readAomiPublicConfig } from "@/lib/aomi/config";
import { deliverAomiPrompt } from "@/lib/aomi/deliver-prompt";
import { AOMI_STARTER_PROMPTS } from "@/lib/aomi/prompts";

const AomiChat = dynamic(() => import("@/components/aomi-chat").then((mod) => mod.AomiChat), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center px-6 text-sm text-[var(--text-secondary)]">
      Opening Aomi…
    </div>
  ),
});

function StarterPrompts({
  onAsk,
  compact = false,
}: {
  onAsk: (message: string) => void;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Aomi starter prompts">
      {AOMI_STARTER_PROMPTS.map((prompt) => (
        <button
          key={prompt.id}
          type="button"
          data-testid={`ask-aomi-prompt-${prompt.id}`}
          onClick={() => onAsk(prompt.message)}
          className={`rounded-full border border-[var(--border)] bg-[var(--bg-primary)] text-left font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)] ${
            compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
          }`}
        >
          {prompt.label}
        </button>
      ))}
    </div>
  );
}

export function AskAomiPanel({ theme }: { theme: "light" | "dark" }) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const sentKey = useRef<number | null>(null);
  const config = useMemo(() => readAomiPublicConfig(), []);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [prompt, setPrompt] = useState<{ key: number; text: string } | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "replied" | "error">("idle");
  const [statusDetail, setStatusDetail] = useState<string | null>(null);

  function ask(message?: string) {
    if (message) {
      setPrompt({ key: Date.now(), text: message });
      setStatus("sending");
      setStatusDetail(null);
    }
    setMounted(true);
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    const openDrawer = () => ask();
    window.addEventListener("mirrorline-open-aomi", openDrawer);
    return () => window.removeEventListener("mirrorline-open-aomi", openDrawer);
  }, []);

  useEffect(() => {
    if (!open || !prompt || sentKey.current === prompt.key) return;
    const key = prompt.key;
    const controller = new AbortController();
    deliverAomiPrompt(prompt.text, controller.signal)
      .then(() => {
        if (controller.signal.aborted) return;
        sentKey.current = key;
        setStatus("sent");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setStatus("error");
        setStatusDetail(error instanceof Error ? error.message : "Could not send that prompt.");
      });
    return () => controller.abort();
  }, [open, prompt]);

  useEffect(() => {
    if (!open || status !== "sent") return;
    const root = document.querySelector("[data-ask-aomi-chat]");
    if (!root) return;
    const markReplied = () => {
      const stop = root.querySelector("[data-testid='aomi-stop']");
      const text = [...root.querySelectorAll("[data-testid='aomi-assistant-message']")]
        .map((node) => node.textContent ?? "")
        .join(" ");
      if (!stop && text.length > 40) setStatus("replied");
    };
    markReplied();
    const observer = new MutationObserver(markReplied);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [open, status]);

  return (
    <>
      <section
        aria-labelledby={titleId}
        className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-4 shadow-sm sm:px-5"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[var(--accent)] dark:text-[#86C495]">
              ASK AOMI · BASE
            </p>
            <h2 id={titleId} className="mt-1 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Check on-chain state before you act
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
              Ask in plain language to inspect Base, read a balance, or simulate a transfer. Guest
              chat needs no API key and no wallet. Connect a wallet in Aomi’s sidebar only when a
              transaction is ready to sign.
            </p>
          </div>
          <button
            type="button"
            data-testid="ask-aomi-open"
            onClick={() => ask()}
            className="h-10 shrink-0 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            Ask Aomi
          </button>
        </div>
        <div className="mt-4">
          <StarterPrompts onAsk={ask} />
        </div>
      </section>

      {mounted ? (
        <div
          className={open ? "fixed inset-0 z-[80]" : "hidden"}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ask-aomi-drawer-title"
          data-testid="ask-aomi-drawer"
        >
          <button
            type="button"
            aria-label="Close Ask Aomi"
            className="absolute inset-0 bg-[#121513]/45"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex h-dvh w-full max-w-full flex-col border-l border-[var(--border)] bg-[var(--bg-card)] shadow-2xl md:w-[min(1040px,calc(100vw-4rem))]">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[var(--accent)] dark:text-[#86C495]">
                  BASE · GUEST
                </p>
                <h2 id="ask-aomi-drawer-title" className="text-base font-semibold tracking-tight">
                  Ask Aomi
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Public guest mode. The sidebar wallet is for signing on Base, not for starting
                  the chat.
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Ask Aomi"
                className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            <div className="border-b border-[var(--border)] px-4 py-3 sm:px-5">
              <StarterPrompts onAsk={ask} compact />
              <p
                role="status"
                data-testid="ask-aomi-status"
                className="mt-2 min-h-4 text-[11px] text-[var(--text-muted)]"
              >
                {status === "sending"
                  ? "Sending to Aomi…"
                  : status === "sent"
                    ? "Sent. Waiting for Aomi’s reply."
                    : status === "replied"
                      ? "Aomi replied."
                      : status === "error"
                        ? statusDetail
                        : "Choose a starter or type in the composer."}
              </p>
            </div>

            <div data-ask-aomi-chat className="min-h-0 flex-1">
              <AomiChat theme={theme} config={config} />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
