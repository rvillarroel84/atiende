import { useEffect, useState } from "react";
import { CATEGORIES, exampleBusiness, sameBusiness } from "../sample";
import { useRouter } from "../router";
import { useStore } from "../state";
import { uid } from "../format";
import type { Knowledge } from "../types";
import { Logo } from "./Logo";

const KNOWN = CATEGORIES.filter((category) => category !== "Otro");

export function Onboarding({ search }: { search: string }) {
  const { navigate } = useRouter();
  const { business, saveBusiness } = useStore();
  const [draft, setDraft] = useState<Knowledge>(business);
  const requested = Number(new URLSearchParams(search).get("paso") || "1");
  const step = requested === 2 || requested === 3 ? requested : 1;
  const example = sameBusiness(draft, exampleBusiness);
  const other = !KNOWN.includes(draft.category as (typeof KNOWN)[number]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const go = (next: number) => navigate(`/empezar?paso=${next}`);

  const finish = () => {
    saveBusiness(draft);
    navigate("/chat");
  };

  return (
    <div className="onboarding">
      <header className="lnav">
        <Logo onClick={() => navigate("/")} />
        <button type="button" className="btn ghost small" onClick={() => navigate("/")}>
          Salir
        </button>
      </header>

      <div className="ob-wrap">
        <aside className="ob-aside">
          <p className="eyebrow">Paso {step} de 3</p>
          <h2>La ficha con la que va a responder.</h2>
          <p>
            {example
              ? "Dejamos cargada una farmacia de Santa Cruz para que la demo funcione sin escribir nada."
              : "Estás armando la ficha de tu local. El agente solo va a usar lo que dejes aquí."}
          </p>
          <div className="mini-card">
            <strong>{draft.name || "Tu negocio"}</strong>
            <span>{draft.category || "Rubro"}</span>
            <span>{draft.location || "Todavía sin dirección"}</span>
          </div>
        </aside>

        <form
          className="ob-card"
          onSubmit={(event) => {
            event.preventDefault();
            if (step < 3) go(step + 1);
            else finish();
          }}
        >
          <ol className="progress" aria-label="Pasos">
            {["Negocio", "Horario", "Respuestas"].map((label, index) => {
              const number = index + 1;
              const state = number === step ? "on" : number < step ? "done" : "";
              return (
                <li key={label} className={state}>
                  <span>{number}</span>
                  {label}
                </li>
              );
            })}
          </ol>

          {step === 1 && (
            <section>
              <p className="eyebrow">Tu negocio</p>
              <h1>¿Cómo se llama y de qué rubro es?</h1>
              <p className="help">Con esto el agente sabe cómo presentarse.</p>
              <label htmlFor="business-name">Nombre del negocio</label>
              <input
                id="business-name"
                data-testid="business-name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Ej. Farmacia San Martín"
                required
              />
              {example && (
                <p className="example-banner" data-testid="example-note">
                  Ejemplo precargado · Farmacia San Martín, Santa Cruz de la Sierra. Puedes cambiarlo o seguir así.
                </p>
              )}
              <fieldset>
                <legend>Rubro</legend>
                <div className="choices">
                  {KNOWN.map((category) => (
                    <button
                      key={category}
                      type="button"
                      className="choice"
                      aria-pressed={draft.category === category}
                      onClick={() => setDraft({ ...draft, category })}
                    >
                      {category}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="choice"
                    aria-pressed={other}
                    onClick={() => setDraft({ ...draft, category: other ? draft.category : "" })}
                  >
                    Otro
                  </button>
                </div>
                {other && (
                  <input
                    aria-label="Rubro"
                    value={draft.category}
                    placeholder="Escribe el rubro"
                    onChange={(event) => setDraft({ ...draft, category: event.target.value })}
                  />
                )}
              </fieldset>
            </section>
          )}

          {step === 2 && (
            <section>
              <p className="eyebrow">Dónde y cuándo</p>
              <h1>Horario y ubicación</h1>
              <p className="help">Cuando pregunten la hora o cómo llegar, el agente contesta con este texto, tal cual.</p>
              <label htmlFor="hours">Horarios</label>
              <textarea
                id="hours"
                data-testid="hours"
                rows={4}
                value={draft.hours}
                onChange={(event) => setDraft({ ...draft, hours: event.target.value })}
                placeholder="Lunes a sábado de 8:00 a 22:00. Domingos de 9:00 a 13:00."
              />
              <label htmlFor="location">Ubicación</label>
              <textarea
                id="location"
                data-testid="location"
                rows={3}
                value={draft.location}
                onChange={(event) => setDraft({ ...draft, location: event.target.value })}
                placeholder="Calle, zona o anillo, ciudad y una referencia."
              />
            </section>
          )}

          {step === 3 && (
            <section>
              <p className="eyebrow">Lo que responde</p>
              <h1>Preguntas, precios y lo demás</h1>
              <p className="help">
                El agente solo usa lo que está en esta pantalla. Si un cliente pregunta otra cosa, lo pasa con una persona.
              </p>

              <div className="editor-head">
                <h2>Preguntas frecuentes</h2>
                <button
                  type="button"
                  className="btn ghost small"
                  onClick={() => setDraft({ ...draft, faqs: [...draft.faqs, { id: uid(), q: "", a: "" }] })}
                >
                  Agregar pregunta
                </button>
              </div>
              <div data-testid="faq-list">
                {draft.faqs.map((faq) => (
                  <div className="editor-row" key={faq.id}>
                    <label>
                      Pregunta
                      <input
                        value={faq.q}
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            faqs: draft.faqs.map((item) => (item.id === faq.id ? { ...item, q: event.target.value } : item)),
                          })
                        }
                      />
                    </label>
                    <label>
                      Respuesta
                      <textarea
                        rows={2}
                        value={faq.a}
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            faqs: draft.faqs.map((item) => (item.id === faq.id ? { ...item, a: event.target.value } : item)),
                          })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => setDraft({ ...draft, faqs: draft.faqs.filter((item) => item.id !== faq.id) })}
                    >
                      Quitar
                    </button>
                  </div>
                ))}
              </div>

              <div className="editor-head">
                <h2>Productos y precios</h2>
                <button
                  type="button"
                  className="btn ghost small"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      products: [...draft.products, { id: uid(), name: "", price: "", detail: "" }],
                    })
                  }
                >
                  Agregar producto
                </button>
              </div>
              <div data-testid="product-list">
                {draft.products.map((product) => (
                  <div className="editor-row" key={product.id}>
                    <div className="two">
                      <label>
                        Producto
                        <input
                          value={product.name}
                          onChange={(event) =>
                            setDraft({
                              ...draft,
                              products: draft.products.map((item) =>
                                item.id === product.id ? { ...item, name: event.target.value } : item,
                              ),
                            })
                          }
                        />
                      </label>
                      <label>
                        Precio
                        <input
                          value={product.price}
                          onChange={(event) =>
                            setDraft({
                              ...draft,
                              products: draft.products.map((item) =>
                                item.id === product.id ? { ...item, price: event.target.value } : item,
                              ),
                            })
                          }
                          placeholder="Bs 12"
                        />
                      </label>
                    </div>
                    <label>
                      Detalle
                      <input
                        value={product.detail}
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            products: draft.products.map((item) =>
                              item.id === product.id ? { ...item, detail: event.target.value } : item,
                            ),
                          })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() =>
                        setDraft({ ...draft, products: draft.products.filter((item) => item.id !== product.id) })
                      }
                    >
                      Quitar
                    </button>
                  </div>
                ))}
              </div>

              <label htmlFor="notes">Otra información</label>
              <textarea
                id="notes"
                data-testid="notes"
                rows={5}
                value={draft.notes}
                onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                placeholder="Delivery, formas de pago, lo que no venden, lo que hay que avisar."
              />
            </section>
          )}

          <div className="ob-actions">
            <button
              type="button"
              className="btn ghost"
              onClick={() => (step === 1 ? navigate("/") : go(step - 1))}
            >
              Atrás
            </button>
            <button type="submit" className="btn" data-testid="onboarding-next" disabled={step === 1 && !draft.name.trim()}>
              {step < 3 ? "Seguir" : "Ver mi agente"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
