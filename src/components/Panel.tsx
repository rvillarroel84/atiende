import { useState } from "react";
import { formatDuration, formatRelative, metricsOf, statusLabel, statusOf } from "../format";
import { useRouter } from "../router";
import { sameBusiness, exampleBusiness } from "../sample";
import { useStore } from "../state";

export function Panel() {
  const { navigate } = useRouter();
  const { business, conversations, reset } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const metrics = metricsOf(conversations);
  const example = sameBusiness(business, exampleBusiness);
  const recent = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Panel</p>
          <h1>{business.name}</h1>
          <p className="help">
            {example
              ? "Cifras de esta demo, guardadas en este navegador. La farmacia y las conversaciones marcadas son ejemplos."
              : "Cifras de las conversaciones de esta demo, guardadas solo en este navegador."}
          </p>
        </div>
        <button type="button" className="btn" onClick={() => navigate("/chat")}>
          Probar el agente
        </button>
      </header>

      <section className="metrics" aria-label="Métricas">
        <article>
          <p>Conversaciones</p>
          <strong>{metrics.total}</strong>
          <span>En la bandeja de esta demo</span>
        </article>
        <article>
          <p>Resueltas por IA</p>
          <strong>{metrics.resolvedPct}%</strong>
          <span>Cerradas sin pasar a una persona</span>
        </article>
        <article>
          <p>Tiempo de respuesta</p>
          <strong>{formatDuration(metrics.avgResponseMs)}</strong>
          <span>Hasta la primera respuesta, de la IA o de una persona</span>
        </article>
      </section>

      <section className="recent">
        <div className="editor-head">
          <h2>Últimas conversaciones</h2>
          <button type="button" className="text-btn" onClick={() => navigate("/bandeja")}>
            Ver bandeja
          </button>
        </div>
        <ul>
          {recent.map((conversation) => {
            const status = statusOf(conversation);
            return (
              <li key={conversation.id}>
                <button type="button" onClick={() => navigate(`/bandeja/${conversation.id}`)}>
                  <strong>{conversation.customerName}</strong>
                  <span className={`pill ${status}`}>{statusLabel(status)}</span>
                  <time>{formatRelative(conversation.updatedAt)}</time>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel-links">
        <button type="button" className="btn ghost" onClick={() => navigate("/planes")}>
          Ver planes de ejemplo
        </button>
        <button type="button" className="btn ghost" onClick={() => navigate("/empezar?paso=1")}>
          Editar ficha
        </button>
        {confirmReset ? (
          <div className="reset-box">
            <p>Se borran los cambios de este navegador y vuelve la farmacia de ejemplo.</p>
            <button
              type="button"
              className="btn small"
              onClick={() => {
                reset();
                setConfirmReset(false);
              }}
            >
              Restaurar ejemplo
            </button>
            <button type="button" className="btn ghost small" onClick={() => setConfirmReset(false)}>
              Cancelar
            </button>
          </div>
        ) : (
          <button type="button" className="text-btn" onClick={() => setConfirmReset(true)}>
            Restaurar datos de ejemplo
          </button>
        )}
      </section>
    </div>
  );
}
