import { useState } from "react";
import { brand } from "../config";

const PLANS = [
  {
    id: "esencial",
    name: "Esencial",
    price: "199",
    who: "Un local que quiere dejar de repetir lo mismo",
    items: ["1 local", "Agente con la ficha del negocio", "Bandeja para lo que la IA no sabe", "Hasta 400 conversaciones al mes"],
  },
  {
    id: "negocio",
    name: "Negocio",
    price: "399",
    featured: true,
    who: "Para mostrar cómo se vería el día a día",
    items: [
      "1 local",
      "Preguntas y productos sin tope en la ficha",
      "Panel con las 3 métricas",
      "Hasta 2.000 conversaciones al mes",
      "2 personas en la bandeja",
    ],
  },
  {
    id: "cadena",
    name: "Cadena",
    price: "799",
    who: "Varios locales con la misma forma de atender",
    items: ["Hasta 5 locales", "La misma base de respuestas", "Hasta 8.000 conversaciones al mes", "Una bandeja por local"],
  },
];

export function Plans() {
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = PLANS.find((plan) => plan.id === picked);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Planes</p>
          <h1>Precios de ejemplo, en bolivianos.</h1>
          <p className="help">Para conversar con un primer cliente. No es una oferta cerrada.</p>
        </div>
      </header>

      <div className="callout" role="note">
        <strong>Estos montos son un ejemplo.</strong>
        <p>En esta demo no se cobra, no se pide tarjeta y no queda ningún plan contratado. Los precios están en Bs solo para verse como se mostrarían.</p>
      </div>

      <div className="plan-grid">
        {PLANS.map((plan) => (
          <article key={plan.id} className={plan.featured ? "plan featured" : "plan"}>
            <header>
              {plan.featured && <span className="tag solid">Sugerido para la demo</span>}
              <h2>{plan.name}</h2>
              <p className="plan-price">
                <span>Bs</span> {plan.price}
              </p>
              <p className="plan-period">al mes · ejemplo</p>
              <p className="muted">{plan.who}</p>
            </header>
            <ul>
              {plan.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button type="button" className={plan.featured ? "btn" : "btn ghost"} onClick={() => setPicked(plan.id)}>
              Me interesa este ejemplo
            </button>
          </article>
        ))}
      </div>

      {chosen && (
        <div className="callout follow" role="status">
          <strong>
            {chosen.name} quedaría en Bs {chosen.price} al mes, como ejemplo.
          </strong>
          <p>
            Aquí no se puede contratar. Si estás viendo la demo con alguien de {brand.name}, sigue la conversación
            por fuera de esta pantalla.
          </p>
        </div>
      )}

      <p className="caption center">
        Fuera de este prototipo: WhatsApp real, cobros, usuarios con clave y más de un local en serio. Esto muestra la atención, la bandeja y los números.
      </p>
    </div>
  );
}
