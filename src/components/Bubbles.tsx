import { useEffect, useRef } from "react";
import type { Sender } from "../types";
import { initials } from "./Logo";

export type Bubble = {
  id: string;
  from: Sender;
  text: string;
  time?: string;
  handoff?: boolean;
  source?: string;
  engine?: "gemini" | "local";
};

export function Bubbles({
  messages,
  mode,
  agentName,
  typing,
  disclaimer = false,
}: {
  messages: Bubble[];
  mode: "cliente" | "local";
  agentName: string;
  typing?: boolean;
  disclaimer?: boolean;
}) {
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, typing]);

  return (
    <div
      className="wa-log"
      ref={logRef}
      role="log"
      aria-live="polite"
      data-testid={mode === "cliente" ? "chat-log" : "thread-log"}
    >
      {disclaimer && (
        <p className="system-note">Conversación de ejemplo en este navegador. Nadie más la recibe.</p>
      )}
      {messages.map((message) => {
        const mine = mode === "cliente" ? message.from === "cliente" : message.from !== "cliente";
        const persona = message.from === "persona" ? " persona" : "";
        const who =
          message.from === "persona"
            ? mode === "cliente"
              ? "Persona del local"
              : "Tú"
            : message.from === "agente"
              ? mode === "cliente"
                ? agentName
                : "Atiende · IA"
              : null;
        return (
          <div key={message.id} className={mine ? "msg-row mine" : "msg-row"}>
            <div className={mine ? `bubble out${persona}` : `bubble in${persona}`}>
              {who && message.from !== "cliente" && <span className="who">{who}</span>}
              <p>{message.text}</p>
              <span className="meta">
                {message.time && <time>{message.time}</time>}
                {mine && (
                  <span className="ticks" aria-hidden="true">
                    ✓✓
                  </span>
                )}
              </span>
            </div>
            {message.handoff && (
              <p className="system-note handoff-note">Pasado a una persona · queda en Pendiente</p>
            )}
            {mode === "local" && message.from === "agente" && message.source && !message.handoff && (
              <p className="source-note">
                {message.engine === "gemini"
                  ? "IA · Gemini"
                  : message.engine === "local"
                    ? `Usó: ${message.source} · básico`
                    : `Usó: ${message.source}`}
              </p>
            )}
          </div>
        );
      })}
      {typing && (
        <div className="msg-row">
          <div className="bubble in typing" aria-label="El agente está escribiendo">
            <span className="dots">
              <span />
              <span />
              <span />
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function WaHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="wa-head">
      <span className="avatar" aria-hidden="true">
        {initials(title)}
      </span>
      <span>
        <strong>{title}</strong>
        <em className={subtitle === "en línea" ? "online" : undefined}>{subtitle}</em>
      </span>
    </header>
  );
}
