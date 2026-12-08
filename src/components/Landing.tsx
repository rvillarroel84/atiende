import { useEffect, useMemo, useState } from "react";
import { brand } from "../config";
import { answer } from "../engine";
import { exampleBusiness } from "../sample";
import { useRouter } from "../router";
import { useStore } from "../state";
import { Bubbles, WaHeader, type Bubble } from "./Bubbles";
import { Logo } from "./Logo";

export function Landing() {
  const { navigate } = useRouter();
  const { onboardingDone } = useStore();

  return (
    <div className="landing">
      <header className="lnav">
        <Logo onClick={() => navigate("/")} />
        <nav className="lnav-links">
          <a href="#como">Cómo funciona</a>
          <button type="button" onClick={() => navigate("/planes")}>
            Planes
          </button>
          <button type="button" className="btn small" onClick={() => navigate("/empezar?paso=1")}>
            Probar
          </button>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Atención al cliente para negocios de Bolivia</p>
          <h1>
            Tu negocio responde <em>solo</em>,
            <br /> a cualquier hora.
          </h1>
          <p className="lede">{brand.lede}</p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn"
              data-testid="cta-probar"
              onClick={() => navigate("/empezar?paso=1")}
            >
              Pruébalo con tu negocio
            </button>
            {onboardingDone ? (
              <button type="button" className="btn ghost" onClick={() => navigate("/chat")}>
                Entrar a la vista previa
              </button>
            ) : (
              <button type="button" className="btn ghost" onClick={() => navigate("/planes")}>
                Ver planes de ejemplo
              </button>
            )}
          </div>
          <ul className="pills">
            <li>24 horas</li>
            <li>En español</li>
            <li>Pasa a una persona</li>
            <li>Sin instalar nada</li>
          </ul>
        </div>
        <DemoPhone />
      </section>

      <section className="band" id="como">
        <div className="band-inner">
          <p className="eyebrow">Cómo funciona</p>
          <h2>Tres pasos y ya está atendiendo.</h2>
          <ol className="steps-grid">
            <li>
              <span>1</span>
              <h3>Cargas tu local</h3>
              <p>Nombre, rubro, horario, dirección, precios y las preguntas que ya te hacen todos los días.</p>
            </li>
            <li>
              <span>2</span>
              <h3>Responde con eso</h3>
              <p>No inventa. Si el dato no está en tu ficha, no lo dice: lo deja para una persona.</p>
            </li>
            <li>
              <span>3</span>
              <h3>Tú ves la bandeja</h3>
              <p>Lo resuelto por la IA queda cerrado. Lo pendiente te espera para contestarlo con tu nombre.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="rubros">
        <p>Pensado para el rubro que ya atiendes</p>
        <ul>
          <li>Farmacias</li>
          <li>Tiendas</li>
          <li>Clínicas</li>
          <li>Restaurantes</li>
          <li>Academias</li>
        </ul>
      </section>

      <section className="closing">
        <h2>Pruébalo con la farmacia de ejemplo, o con los datos de tu local.</h2>
        <button type="button" className="btn" onClick={() => navigate("/empezar?paso=1")}>
          Pruébalo con tu negocio
        </button>
      </section>

      <footer className="lfoot">
        <Logo onClick={() => navigate("/")} />
        <p>
          Prototipo de demostración. La farmacia, las conversaciones y los precios en bolivianos son ejemplos.{" "}
          {brand.name} no se conecta a WhatsApp, no cobra y no envía mensajes a nadie.
        </p>
      </footer>
    </div>
  );
}

function DemoPhone() {
  const script = useMemo<Bubble[]>(() => {
    const first = "¿A qué hora abren el domingo?";
    const second = "¿Tienen paracetamol?";
    const hours = answer(first, exampleBusiness);
    const product = answer(second, exampleBusiness);
    return [
      { id: "d1", from: "cliente", text: first, time: "21:14" },
      { id: "d2", from: "agente", text: hours.text, time: "21:14" },
      { id: "d3", from: "cliente", text: second, time: "21:14" },
      { id: "d4", from: "agente", text: product.text, time: "21:14" },
    ];
  }, []);

  const reduce = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const [count, setCount] = useState(reduce ? script.length : 1);

  useEffect(() => {
    if (reduce) return;
    let shown = 1;
    let timer = 0;
    const tick = () => {
      shown += 1;
      if (shown > script.length) {
        timer = window.setTimeout(() => {
          shown = 1;
          setCount(1);
          timer = window.setTimeout(tick, 700);
        }, 8000);
        return;
      }
      setCount(shown);
      timer = window.setTimeout(tick, shown % 2 === 0 ? 1500 : 800);
    };
    timer = window.setTimeout(tick, 600);
    return () => window.clearTimeout(timer);
  }, [reduce, script.length]);

  return (
    <figure className="hero-phone">
      <div className="bezel">
        <div className="screen">
          <div className="wa-status" aria-hidden="true">
            <span>21:14</span>
            <span>5G</span>
          </div>
          <WaHeader title={exampleBusiness.name} subtitle="en línea" />
          <Bubbles messages={script.slice(0, count)} mode="cliente" agentName={exampleBusiness.name} />
        </div>
      </div>
      <figcaption>Ejemplo animado · Farmacia San Martín, Santa Cruz</figcaption>
    </figure>
  );
}
