import type { Conversation, ConversationStatus } from "./types";
import { STATUS_LABEL } from "./types";

export function uid(): string {
  return crypto.randomUUID();
}

export function statusOf(conversation: Conversation): ConversationStatus {
  let status: ConversationStatus = "resuelto";
  for (const message of conversation.messages) {
    if (message.from === "agente") {
      status = message.handoff ? "pendiente" : status === "atendido" ? "atendido" : "resuelto";
    }
    if (message.from === "persona") status = "atendido";
  }
  return status;
}

export function statusLabel(status: ConversationStatus): string {
  return STATUS_LABEL[status];
}

export function formatTime(ts: number): string {
  return new Intl.DateTimeFormat("es-BO", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(ts);
}

export function formatRelative(ts: number, now = Date.now()): string {
  const diff = Math.max(0, now - ts);
  if (diff < 60_000) return "ahora";
  if (diff < 3_600_000) {
    const min = Math.floor(diff / 60_000);
    return min === 1 ? "hace 1 min" : `hace ${min} min`;
  }
  if (diff < 86_400_000) {
    const hours = Math.floor(diff / 3_600_000);
    return hours === 1 ? "hace 1 h" : `hace ${hours} h`;
  }
  return new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "short" }).format(ts);
}

export function formatDuration(ms: number | null): string {
  if (ms == null) return "—";
  if (ms < 60_000) return `${Math.max(1, Math.round(ms / 1000))} s`;
  const minutes = Math.round(ms / 60_000);
  return minutes === 1 ? "1 min" : `${minutes} min`;
}

export function lastPreview(conversation: Conversation): string {
  const last = conversation.messages[conversation.messages.length - 1];
  if (!last) return "Sin mensajes";
  return last.text;
}

export type Metrics = {
  total: number;
  resolvedPct: number;
  avgResponseMs: number | null;
};

export function metricsOf(conversations: Conversation[]): Metrics {
  const total = conversations.length;
  const resolved = conversations.filter((conversation) => statusOf(conversation) === "resuelto").length;
  const times = conversations
    .map((conversation) => conversation.firstResponseMs)
    .filter((value): value is number => value != null);
  const avg = times.length ? times.reduce((sum, value) => sum + value, 0) / times.length : null;
  return {
    total,
    resolvedPct: total ? Math.round((resolved / total) * 100) : 0,
    avgResponseMs: avg,
  };
}
