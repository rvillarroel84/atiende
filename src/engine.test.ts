import assert from "node:assert/strict";
import { POST, GET } from "../api/answer";
import { liveAnswer } from "./ai";
import { answer } from "./engine";
import { exampleBusiness, exampleConversations } from "./sample";
import { statusOf } from "./format";
import type { Knowledge } from "./types";

let failed = 0;

function check(name: string, cond: boolean, detail?: unknown): void {
  if (!cond) {
    failed += 1;
    console.error("FAIL", name, detail ?? "");
  } else {
    console.log("ok", name);
  }
}

const sunday = answer("¿A qué hora abren el domingo?", exampleBusiness);
check("domingo no deriva", sunday.handoff === false, sunday);
check("domingo menciona 9:00", sunday.text.includes("9:00 a 13:00"), sunday.text);
check("domingo no inventa otro horario", !sunday.text.includes("5to"), sunday.text);

const para = answer("¿Tienen paracetamol?", exampleBusiness);
check("paracetamol no deriva", para.handoff === false, para);
check("paracetamol precio", para.text.includes("Bs 12"), para.text);
check("paracetamol nombre", para.text.toLowerCase().includes("paracetamol"), para.text);

const alias = answer("¿Tienen acetaminofén?", exampleBusiness);
check("acetaminofen equivale a paracetamol", alias.handoff === false && alias.text.includes("Bs 12"), alias);

const delivery = answer("¿Hacen delivery al 4to anillo?", exampleBusiness);
check("delivery no deriva", delivery.handoff === false, delivery);
check("delivery menciona 4to", delivery.text.includes("4to anillo"), delivery.text);
check("delivery menciona Bs 10", delivery.text.includes("Bs 10"), delivery.text);

const fifth = answer("¿Llegan al 5to anillo?", exampleBusiness);
check("5to anillo no afirma que sí llegan", fifth.handoff === false && !fifth.text.startsWith("Sí"), fifth);
check("5to anillo dice que no", fifth.text.toLowerCase().includes("no llegamos"), fifth.text);

const labs = answer("¿Hacen análisis de sangre?", exampleBusiness);
check("analisis deriva", labs.handoff === true, labs);
check("analisis avisa persona", labs.text.includes("persona"), labs.text);

const morfina = answer("¿Tienen morfina?", exampleBusiness);
check("morfina deriva", morfina.handoff === true, morfina);

const dose = answer("¿Qué dosis de paracetamol le doy a mi bebé?", exampleBusiness);
check("dosis deriva y no vende", dose.handoff === true && !dose.text.includes("Bs 12"), dose);

const invoice = answer("¿Me pueden facturar a nombre de mi empresa?", exampleBusiness);
check("factura deriva", invoice.handoff === true, invoice);

const qr = answer("¿Aceptan QR?", exampleBusiness);
check("qr no deriva", qr.handoff === false && qr.text.toLowerCase().includes("qr"), qr);

const where = answer("¿Dónde quedan?", exampleBusiness);
check("ubicacion", where.handoff === false && where.text.includes("3er anillo"), where);

const hello = answer("Hola", exampleBusiness);
check("saludo", hello.handoff === false && hello.text.includes("Farmacia San Martín"), hello);

const ibu = answer("¿Cuánto cuesta el ibuprofeno?", exampleBusiness);
check("ibuprofeno", ibu.handoff === false && ibu.text.includes("Bs 15"), ibu);

const cafe: Knowledge = {
  name: "Café Central",
  category: "Restaurante",
  hours: "Lunes a viernes de 8:00 a 18:00. Sábados de 9:00 a 13:00.",
  location: "Calle Libertad 100, Cochabamba.",
  notes: "No hacemos delivery. El café es de los Yungas.",
  faqs: [],
  products: [{ id: "c1", name: "Café con leche", price: "Bs 14", detail: "Taza grande" }],
};

const cafeMiss = answer("¿Tienen paracetamol?", cafe);
check("otro negocio no hereda la farmacia", cafeMiss.handoff === true, cafeMiss);

const cafeSat = answer("¿A qué hora abren el sábado?", cafe);
check("otro negocio usa su horario", cafeSat.handoff === false && cafeSat.text.includes("9:00 a 13:00"), cafeSat.text);

const cafeDrink = answer("¿Tienen café con leche?", cafe);
check("otro negocio usa su producto", cafeDrink.handoff === false && cafeDrink.text.includes("Bs 14"), cafeDrink.text);

const cafeNo = answer("¿Hacen delivery?", cafe);
check("nota negativa no arranca con sí", cafeNo.handoff === false && !cafeNo.text.startsWith("Sí"), cafeNo.text);

const threads = exampleConversations(Date.now());
check("ana resuelta", statusOf(threads[0]) === "resuelto", statusOf(threads[0]));
check("luis resuelto", statusOf(threads[1]) === "resuelto", statusOf(threads[1]));
check("carla atendida", statusOf(threads[2]) === "atendido", statusOf(threads[2]));
check("carla paso a persona", threads[2].messages.some((message) => message.handoff), threads[2]);

// --- Modelo con respaldo local (src/ai.ts y api/answer.ts) ---
const KEY_FOR_TESTS = "test-key-not-real";
const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const asFetch = (fn: (url: string, init?: RequestInit) => Promise<Response>) => fn as unknown as typeof fetch;

async function modelTests(): Promise<void> {
  const history = [
    { id: "1", from: "cliente" as const, text: "hola", at: 1 },
    { id: "2", from: "agente" as const, text: "Buenas", at: 2 },
  ];
  const q = "¿Tienen paracetamol?";
  const localRef = answer(q, exampleBusiness);

  const ok = await liveAnswer(q, exampleBusiness, history, {
    fetcher: asFetch(async () => jsonResponse({ reply: "Sí, paracetamol a Bs 12.", handoff: false, source: "gemini" })),
  });
  check("modelo ok usa gemini", ok.engine === "gemini" && ok.source === "gemini" && !ok.handoff, ok);

  const modelHandoff = await liveAnswer(q, exampleBusiness, history, {
    fetcher: asFetch(async () => jsonResponse({ reply: "Se lo paso a una persona.", handoff: true })),
  });
  check("modelo handoff se respeta", modelHandoff.engine === "gemini" && modelHandoff.handoff === true, modelHandoff);

  const rate = await liveAnswer(q, exampleBusiness, history, { fetcher: asFetch(async () => jsonResponse({ error: "rate_limited" }, 429)) });
  check("429 cae al motor local", rate.engine === "local" && rate.text === localRef.text, rate);

  const broken = await liveAnswer(q, exampleBusiness, history, { fetcher: asFetch(async () => { throw new Error("red caída"); }) });
  check("error de red cae al motor local", broken.engine === "local" && broken.text === localRef.text, broken);

  const garbage = await liveAnswer(q, exampleBusiness, history, { fetcher: asFetch(async () => jsonResponse({ nope: 1 })) });
  check("respuesta rara cae al motor local", garbage.engine === "local", garbage);

  const slow = await liveAnswer(q, exampleBusiness, history, {
    timeoutMs: 30,
    fetcher: asFetch((_url, init) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(new Error("abort")));
    })),
  });
  check("timeout cae al motor local", slow.engine === "local", slow);

  let called = 0;
  const off = await liveAnswer(q, exampleBusiness, history, { enabled: false, fetcher: asFetch(async () => { called += 1; return jsonResponse({}); }) });
  check("sin API (Pages) no llama y usa local", off.engine === "local" && called === 0, off);

  // Función serverless, con Gemini simulado
  process.env.GEMINI_API_KEY = KEY_FOR_TESTS;
  const realFetch = globalThis.fetch;
  let upstreamBody = "";
  let upstreamKey = "";
  globalThis.fetch = asFetch(async (_url, init) => {
    upstreamBody = String(init?.body ?? "");
    upstreamKey = new Headers(init?.headers).get("x-goog-api-key") ?? "";
    return jsonResponse({ candidates: [{ content: { parts: [{ text: JSON.stringify({ reply: "Listo.", handoff: false }) }] } }] });
  });
  const call = (body: unknown, ip: string, method = "POST") =>
    method === "POST"
      ? POST(new Request("http://x/api/answer", { method, headers: { "x-forwarded-for": ip }, body: typeof body === "string" ? body : JSON.stringify(body) }))
      : GET();
  try {
    const good = await call({ question: q, business: exampleBusiness, history }, "1.1.1.1");
    const goodJson = (await good.json()) as Record<string, unknown>;
    check("api responde gemini", good.status === 200 && goodJson.source === "gemini" && goodJson.handoff === false, goodJson);
    check("api manda la clave solo al proveedor", upstreamKey === KEY_FOR_TESTS && !JSON.stringify(goodJson).includes(KEY_FOR_TESTS), goodJson);
    check("api usa maxOutputTokens 250 y ficha", upstreamBody.includes('"maxOutputTokens":250') && upstreamBody.includes("Farmacia"), upstreamBody.slice(0, 200));

    const long = await call({ question: "a".repeat(501), business: exampleBusiness }, "2.2.2.2");
    check("api rechaza pregunta larga", long.status === 400, long.status);
    const get = await call({}, "2.2.2.2", "GET");
    check("api solo POST", get.status === 405, get.status);

    let last = 200;
    for (let i = 0; i < 21; i += 1) last = (await call({ question: q, business: exampleBusiness }, "3.3.3.3")).status;
    check("api limita a 20 por 10 min (429)", last === 429, last);

    globalThis.fetch = asFetch(async () => jsonResponse({ error: "boom" }, 500));
    const down = await call({ question: q, business: exampleBusiness }, "4.4.4.4");
    check("api devuelve 502 si Gemini falla", down.status === 502, down.status);
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.GEMINI_API_KEY;
  }
}

await modelTests();

if (failed) {
  console.error(`${failed} pruebas fallaron`);
  process.exit(1);
}
console.log("todas las pruebas pasaron");
