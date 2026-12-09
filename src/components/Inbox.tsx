import { useState } from "react";
import { formatRelative, formatTime, lastPreview, statusLabel, statusOf } from "../format";
import { useRouter } from "../router";
import { useStore } from "../state";
import { useMedia } from "../useMedia";
import type { ConversationStatus } from "../types";
import { Bubbles, type Bubble } from "./Bubbles";

const FILTERS: { id: "todas" | ConversationStatus; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "pendiente", label: "Pendiente" },
  { id: "resuelto", label: "Resuelto por IA" },
  { id: "atendido", label: "Atendido" },
];

export function Inbox({ conversationId }: { conversationId?: string }) {
  const wide = useMedia("(min-width: 960px)");
  const { navigate } = useRouter();
  const { business, conversations, replyAsHuman } = useStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("todas");
  const [draft, setDraft] = useState("");

  const ordered = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
  const visible = ordered.filter((conversation) => filter === "todas" || statusOf(conversation) === filter);
  const selected = ordered.find((conversation) => conversation.id === conversationId) ?? null;
  const showList = wide || !selected;
  const showThread = wide || Boolean(selected);

  const send = () => {
    if (!selected) return;
    replyAsHuman(selected.id, draft);
    setDraft("");
  };

  return (
    <div className={selected ? "inbox has-selection" : "inbox"}>
      {showList && (
        <section className="inbox-list" aria-label="Conversaciones">
          <header className="page-head tight">
            <div>
              <p className="eyebrow">Bandeja</p>
              <h1>Conversaciones</h1>
            </div>
          </header>
          <div className="filters" role="tablist">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                className={filter === item.id ? "chip on" : "chip"}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          {visible.length === 0 && <p className="muted pad">No hay conversaciones en este filtro.</p>}
          <ul>
            {visible.map((conversation) => {
              const status = statusOf(conversation);
              const active = conversation.id === selected?.id;
              return (
                <li key={conversation.id}>
                  <button
                    type="button"
                    className={active ? "conv on" : "conv"}
                    aria-label={`${conversation.customerName}, ${statusLabel(status)}`}
                    aria-current={active ? "true" : undefined}
                    onClick={() => navigate(`/bandeja/${conversation.id}`)}
                  >
                    <span className="conv-top">
                      <strong>{conversation.customerName}</strong>
                      <time>{formatRelative(conversation.updatedAt)}</time>
                    </span>
                    <span className="preview-text">{lastPreview(conversation)}</span>
                    <span className="conv-meta">
                      <span className={`pill ${status}`}>{statusLabel(status)}</span>
                      {conversation.example && <span className="tag">Ejemplo</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {showThread && (
        <section className="inbox-thread" aria-label="Conversación">
          {selected ? (
            <Thread
              conversationId={selected.id}
              name={selected.customerName}
              example={selected.example}
              status={statusOf(selected)}
              messages={selected.messages.map((message) => ({
                id: message.id,
                from: message.from,
                text: message.text,
                time: formatTime(message.at),
                handoff: message.handoff,
                source: message.source,
                engine: message.engine,
              }))}
              draft={draft}
              setDraft={setDraft}
              onSend={send}
              onBack={wide ? undefined : () => navigate("/bandeja")}
              businessName={business.name}
            />
          ) : (
            <div className="thread-empty">
              <h2>Elige una conversación</h2>
              <p>Las que la IA no puede cerrar aparecen como Pendiente para que las contestes tú.</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function Thread({
  name,
  example,
  status,
  messages,
  draft,
  setDraft,
  onSend,
  onBack,
  businessName,
}: {
  conversationId: string;
  name: string;
  example: boolean;
  status: ConversationStatus;
  messages: Bubble[];
  draft: string;
  setDraft: (value: string) => void;
  onSend: () => void;
  onBack?: () => void;
  businessName: string;
}) {
  return (
    <>
      <header className="thread-head">
        {onBack && (
          <button type="button" className="text-btn back" onClick={onBack}>
            Bandeja
          </button>
        )}
        <div>
          <strong>{name}</strong>
          {example && <span className="tag">Ejemplo</span>}
        </div>
        <span className={`pill ${status}`} data-testid="thread-status">
          {statusLabel(status)}
        </span>
      </header>
      <Bubbles messages={messages} mode="local" agentName={businessName} disclaimer />
      <form
        className="human-compose"
        onSubmit={(event) => {
          event.preventDefault();
          onSend();
        }}
      >
        <label htmlFor="reply-input">Responder como persona del local</label>
        <textarea
          id="reply-input"
          data-testid="reply-input"
          rows={3}
          value={draft}
          placeholder="Escribe la respuesta del equipo…"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSend();
            }
          }}
        />
        <div className="human-row">
          <p>Tu mensaje deja la conversación en Atendido.</p>
          <button type="submit" className="btn small" data-testid="reply-send" disabled={!draft.trim()}>
            Enviar respuesta
          </button>
        </div>
      </form>
    </>
  );
}
