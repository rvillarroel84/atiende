import { answer } from "./engine";
import type { Answer, ChatMessage, Knowledge } from "./types";

export type Engine = "gemini" | "local";
export type LiveAnswer = Answer & { engine: Engine };

const CLIENT_TIMEOUT_MS = 10_000;
const AI_ENABLED = import.meta.env?.VITE_AI !== "off";

type Fetcher = typeof fetch;

/**
 * Responde con el modelo (/api/answer) y, ante cualquier problema
 * (sin API, timeout, 429, error, respuesta rara), cae al motor local.
 * La demo nunca se rompe.
 */
export async function liveAnswer(
  question: string,
  knowledge: Knowledge,
  history: ChatMessage[],
  options: { enabled?: boolean; fetcher?: Fetcher; timeoutMs?: number } = {},
): Promise<LiveAnswer> {
  const { enabled = AI_ENABLED, fetcher = fetch, timeoutMs = CLIENT_TIMEOUT_MS } = options;
  const local = (): LiveAnswer => ({ ...answer(question, knowledge), engine: "local" });
  if (!enabled) return local();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher("/api/answer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        question,
        business: knowledge,
        history: history.slice(-6).map((m) => ({ from: m.from, text: m.text })),
      }),
    });
    if (!response.ok) return local();
    const data = (await response.json()) as { reply?: unknown; handoff?: unknown };
    if (typeof data.reply !== "string" || !data.reply.trim() || typeof data.handoff !== "boolean") return local();
    return {
      text: data.reply.trim(),
      handoff: data.handoff,
      confidence: 1,
      source: "gemini",
      engine: "gemini",
    };
  } catch {
    return local();
  } finally {
    clearTimeout(timer);
  }
}
