import { useEffect, useMemo, useRef, useState } from "react";
import { formatTime, statusOf } from "../format";
import { useRouter } from "../router";
import { SUGGESTED_QUESTIONS, exampleBusiness, sameBusiness } from "../sample";
import { useStore } from "../state";
import { Bubbles, WaHeader, type Bubble } from "./Bubbles";

export function Chat() {
  const { navigate } = useRouter();
  const { business, conversations, liveId, typing, notice, clearNotice, ask } = useStore();
  const [text, setText] = useState("");
  const chipsRef = useRef<HTMLDivElement>(null);
  const live = conversations.find((conversation) => conversation.id === liveId);
  const example = sameBusiness(business, exampleBusiness);

  const messages = useMemo<Bubble[]>(
    () =>
      (live?.messages ?? []).map((message) => ({
        id: message.id,
        from: message.from,
        text: message.text,
        time: formatTime(message.at),
        handoff: message.handoff,
        source: message.source,
      })),
    [live],
  );

  const chips = example
    ? SUGGESTED_QUESTIONS.map((item) => ({ id: item.id, text: item.text }))
    : chipsFor(business);

  const send = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || typing) return;
    setText("");
    ask(trimmed);
  };

  const pending = live ? statusOf(live) === "pendiente" : false;

  useEffect(() => {
    if (chipsRef.current) chipsRef.current.scrollLeft = 0;
  }, [messages, typing]);

  return (
    <div className="chat-layout">
      <div className="chat-stage">
        <div className="chat-device">
          <div className="screen">
            <p className="chat-ribbon">
              {example ? "Ejemplo · " : ""}
              Solo responde con la ficha de {business.name}
            </p>
            <div className="wa-status" aria-hidden="true">
              <span>{formatTime(Date.now())}</span>
              <span>5G</span>
            </div>
            <WaHeader title={business.name || "Tu negocio"} subtitle={pending ? "te pasa con una persona" : "en línea"} />
            {messages.length === 0 && !typing && (
              <p className="empty-chat">Escribe como si fueras un cliente. El agente contesta con lo que cargaste.</p>
            )}
            <Bubbles
              messages={messages}
              mode="cliente"
              agentName={business.name || "El local"}
              typing={typing}
              disclaimer
            />
            {notice && (
              <div className="toast" role="status">
                <p>{notice}</p>
                <button
                  type="button"
                  onClick={() => {
                    clearNotice();
                    navigate(live ? `/bandeja/${live.id}` : "/bandeja");
                  }}
                >
                  Ver bandeja
                </button>
              </div>
            )}
            <form
              className="wa-compose"
              onSubmit={(event) => {
                event.preventDefault();
                send(text);
              }}
            >
              <p className="try-label">Prueba una pregunta</p>
              <div className="chips" ref={chipsRef}>
                {chips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    className="chip"
                    data-testid={`chip-${chip.id}`}
                    disabled={typing}
                    onClick={() => send(chip.text)}
                  >
                    {chip.text}
                  </button>
                ))}
              </div>
              <div className="wa-input">
                <input
                  data-testid="chat-input"
                  value={text}
                  placeholder="Escribe como si fueras el cliente…"
                  onChange={(event) => setText(event.target.value)}
                  disabled={typing}
                  aria-label="Mensaje del cliente"
                />
                <button className="send" type="submit" disabled={typing || !text.trim()} aria-label="Enviar">
                  <Arrow />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <aside className="ficha">
        <p className="eyebrow">Ficha que está usando</p>
        <h2>{business.name}</h2>
        <p className="muted">
          {business.category}
          {example ? " · ejemplo, no es un negocio real" : ""}
        </p>
        <dl>
          <div>
            <dt>Horario</dt>
            <dd>{business.hours || "Sin horario"}</dd>
          </div>
          <div>
            <dt>Ubicación</dt>
            <dd>{business.location || "Sin dirección"}</dd>
          </div>
        </dl>
        <p className="muted">
          {business.products.length} productos · {business.faqs.length} preguntas frecuentes
        </p>
        <button type="button" className="btn ghost" data-testid="edit-knowledge" onClick={() => navigate("/empezar?paso=1")}>
          Editar ficha
        </button>
        <p className="caption">
          La vista se parece a WhatsApp, que es donde escriben tus clientes. Esta demo no se conecta a WhatsApp.
        </p>
      </aside>
    </div>
  );
}

function chipsFor(business: { hours: string; location: string; notes: string; products: { name: string }[] }) {
  const chips: { id: string; text: string }[] = [];
  if (business.hours.trim()) chips.push({ id: "horas", text: "¿A qué hora abren?" });
  if (business.products[0]?.name) chips.push({ id: "prod", text: `¿Tienen ${business.products[0].name}?` });
  if (business.location.trim()) chips.push({ id: "lugar", text: "¿Dónde quedan?" });
  if (/delivery|envío|envio/i.test(business.notes)) chips.push({ id: "delivery", text: "¿Hacen delivery?" });
  chips.push({ id: "fuera", text: "¿Me pueden facturar a nombre de mi empresa?" });
  return chips.slice(0, 4);
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
