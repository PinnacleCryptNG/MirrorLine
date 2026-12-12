const COMPOSER_INPUT = '[data-testid="aomi-composer-input"]';
const SEND_BUTTON = '[data-testid="aomi-send"]';

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

export function countMatchingMessages(texts: readonly string[], snippet: string): number {
  return texts.reduce((count, text) => count + (text.includes(snippet) ? 1 : 0), 0);
}

function writeComposer(editor: HTMLElement, text: string) {
  editor.focus();
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(editor);
  selection?.removeAllRanges();
  selection?.addRange(range);
  const inserted = document.execCommand("insertText", false, text);
  if (!inserted || !editor.textContent?.includes(text.slice(0, 24))) {
    editor.replaceChildren(document.createTextNode(text));
    editor.dispatchEvent(
      new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }),
    );
  }
}

/**
 * Puts `text` into the mounted Aomi composer and submits it once the send
 * control is enabled. The widget owns the guest session and the network call.
 */
export async function deliverAomiPrompt(text: string, signal: AbortSignal): Promise<"sent"> {
  const deadline = Date.now() + 25_000;
  const snippet = text.slice(0, 48);
  let drafted = false;
  let baseline: number | null = null;

  while (Date.now() < deadline) {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");

    const root = document.querySelector("[data-ask-aomi-chat]");
    const texts = [...(root?.querySelectorAll("[data-testid='aomi-user-message']") ?? [])].map(
      (node) => node.textContent ?? "",
    );
    const matches = countMatchingMessages(texts, snippet);
    if (root && baseline === null) baseline = matches;
    if (baseline !== null && matches > baseline) return "sent";

    const editor = root?.querySelector<HTMLElement>(COMPOSER_INPUT);
    const ready = editor && editor.getAttribute("contenteditable") !== "false";
    if (editor && ready && !drafted) {
      writeComposer(editor, text);
      drafted = (editor.textContent ?? "").includes(snippet);
    }

    const send = root?.querySelector<HTMLButtonElement>(SEND_BUTTON);
    const stillDrafting = (editor?.textContent ?? "").includes(snippet);
    if (drafted && stillDrafting && send && !send.disabled) {
      // requestSubmit uses a stale form handler after the draft changes.
      // The send button reads the live composer. Retry until the user turn appears.
      send.click();
      await delay(350, signal);
      continue;
    }

    await delay(80, signal);
  }

  throw new Error("Aomi's composer did not accept the message in time.");
}
