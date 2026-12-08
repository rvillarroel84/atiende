import type { Answer, Faq, Knowledge, Product } from "./types";

/**
 * Motor local de respuestas.
 *
 * Interfaz estable para enchufar un LLM después, sin cambiar la pantalla:
 *   answer(question, knowledge) -> { text, handoff, confidence, source }
 *
 * Hoy no llama a ningún servicio. Solo usa la ficha cargada: si no hay
 * coincidencia suficiente, pasa la conversación a una persona.
 */

const THRESHOLD = 0.46;

const STOP = new Set([
  "a", "al", "algo", "alguna", "algunas", "alguno", "algunos", "ante", "aqui",
  "asi", "aunque", "bien", "cada", "como", "con", "contra", "cual", "cuando",
  "de", "del", "desde", "donde", "dos", "el", "ella", "ellas", "ellos", "en",
  "entre", "era", "es", "esa", "ese", "eso", "esta", "este", "esto", "favor",
  "fue", "ha", "han", "hasta", "hay", "la", "las", "le", "les", "lo", "los",
  "mas", "me", "mi", "mis", "mucha", "muy", "ni", "no", "nos", "o", "para",
  "pero", "poco", "por", "porfa", "porque", "que", "quien", "se", "ser", "si",
  "sido", "sin", "sobre", "su", "sus", "te", "tiene", "tienen", "todo", "tu",
  "un", "una", "uno", "y", "ya", "me", "les", "nos", "hacer", "hacen", "hace",
  "puede", "pueden", "podrian", "quisiera", "sabe", "saben", "dicen", "info",
  "consulta", "porfavor",
]);

type Kind = "hours" | "location" | "notes" | "faq" | "product";

type Chunk = {
  kind: Kind;
  text: string;
  extra: string;
  faq?: Faq;
  product?: Product;
};

const PRIORITY: Record<Kind, number> = {
  product: 5,
  faq: 4,
  hours: 3,
  location: 2,
  notes: 1,
};

export function answer(question: string, knowledge: Knowledge): Answer {
  const raw = question.trim();
  const normalized = norm(raw);

  if (normalized.length < 2) {
    return say("¿Me escribe su consulta, por favor?", false, 1, "Saludo");
  }

  if (wantsHuman(normalized)) {
    return say(
      `Con gusto. Le paso con una persona de ${knowledge.name}. En un momentito le escriben por aquí.`,
      true,
      1,
      "Persona",
    );
  }

  if (isGreeting(normalized)) {
    return say(
      `Buenas, le atiende ${knowledge.name}. ¿En qué le puedo ayudar?`,
      false,
      1,
      "Saludo",
    );
  }

  if (isThanks(normalized)) {
    return say("Con gusto. Aquí estamos cuando nos necesite.", false, 1, "Saludo");
  }

  if (isClinical(normalized)) {
    return handoff(knowledge, 0);
  }

  const qTokens = tokens(raw);
  const parts = chunks(knowledge);
  let best: { score: number; chunk: Chunk } | null = null;

  for (const chunk of parts) {
    const score = scoreChunk(normalized, qTokens, chunk);
    if (
      !best ||
      score > best.score + 0.02 ||
      (Math.abs(score - best.score) <= 0.02 && PRIORITY[chunk.kind] > PRIORITY[best.chunk.kind])
    ) {
      best = { score, chunk };
    }
  }

  if (!best || best.score < THRESHOLD) {
    return handoff(knowledge, best?.score ?? 0);
  }

  return phrase(raw, knowledge, best.chunk, best.score);
}

function handoff(knowledge: Knowledge, confidence: number): Answer {
  return say(
    `Esa consulta no está en la información de ${knowledge.name}, así que se la paso a una persona del local. En un momentito le escriben por aquí.`,
    true,
    confidence,
    "Persona",
  );
}

function say(text: string, handoffFlag: boolean, confidence: number, source: string): Answer {
  return { text, handoff: handoffFlag, confidence, source };
}

function phrase(question: string, knowledge: Knowledge, chunk: Chunk, confidence: number): Answer {
  if (chunk.kind === "hours") {
    return say(phraseHours(question, knowledge), false, confidence, "Horario");
  }
  if (chunk.kind === "location") {
    const place = tidy(knowledge.location);
    return say(
      place
        ? `Estamos en ${place}. ¿Le ayudo con algo más?`
        : handoff(knowledge, confidence).text,
      !place,
      confidence,
      "Ubicación",
    );
  }
  if (chunk.kind === "product" && chunk.product) {
    return say(phraseProduct(chunk.product), false, confidence, "Productos");
  }
  if (chunk.kind === "faq" && chunk.faq) {
    return say(phraseFaq(chunk.faq), false, confidence, "Preguntas frecuentes");
  }
  const bit = relevantSentences(knowledge.notes, question);
  if (!bit) return handoff(knowledge, confidence);
  return say(`Le comento: ${bit}. ¿Le ayudo con algo más?`, false, confidence, "Notas del negocio");
}

function phraseHours(question: string, knowledge: Knowledge): string {
  const day = DAYS.find((d) => norm(question).includes(d));
  const full = tidy(knowledge.hours);
  if (day) {
    const sentence = splitSentences(knowledge.hours).find((s) => norm(s).includes(day));
    if (sentence) {
      const clean = tidy(sentence);
      if (/no abrimos|cerrado/.test(norm(clean))) {
        return `Le comento: ${clean}.`;
      }
      return `Claro que sí. ${clean}. ¿Le ayudo con algo más?`;
    }
  }
  return `Con gusto. El horario de ${knowledge.name} es: ${full}. ¿Le ayudo con algo más?`;
}

function phraseProduct(product: Product): string {
  const name = tidy(product.name);
  const price = tidy(product.price);
  const detail = tidy(product.detail);
  const priceBit = price ? ` Está a ${price}.` : "";
  const detailBit = detail ? ` ${detail}.` : "";
  return `Sí, tenemos ${name}.${priceBit}${detailBit} ¿Le ayudo con algo más?`;
}

function phraseFaq(faq: Faq): string {
  const text = tidy(faq.a);
  if (/^no\b/.test(norm(text))) return `${text}.`;
  return `Con gusto. ${text}.`;
}

function chunks(knowledge: Knowledge): Chunk[] {
  const list: Chunk[] = [];
  if (knowledge.hours.trim()) {
    list.push({
      kind: "hours",
      text: knowledge.hours,
      extra: "horario hora horas abren abre cierran apertura cierre atencion abierto domingo sabado feriado feriados",
    });
  }
  if (knowledge.location.trim()) {
    list.push({
      kind: "location",
      text: knowledge.location,
      extra: "direccion ubicacion donde queda quedan anillo zona referencia llegar mapa local",
    });
  }
  if (knowledge.notes.trim()) {
    list.push({
      kind: "notes",
      text: knowledge.notes,
      extra: "delivery envio domicilio reparto pedido qr pago pagos efectivo billetera tarjeta",
    });
  }
  for (const faq of knowledge.faqs) {
    if (!faq.q.trim() && !faq.a.trim()) continue;
    list.push({ kind: "faq", text: `${faq.q}. ${faq.a}`, extra: "", faq });
  }
  for (const product of knowledge.products) {
    if (!product.name.trim()) continue;
    list.push({
      kind: "product",
      text: `${product.name}. ${product.price}. ${product.detail}`,
      extra: aliasesFor(product.name),
      product,
    });
  }
  return list;
}

function scoreChunk(normalizedQuestion: string, qTokens: string[], chunk: Chunk): number {
  const docTokens = tokens(`${chunk.text} ${chunk.extra}`);
  let score = coverage(qTokens, docTokens);
  const intent = detectIntent(normalizedQuestion);
  if (intent && intent === chunk.kind) score += 0.34;
  if (chunk.kind === "product" && chunk.product && nameHits(qTokens, chunk.product.name, chunk.extra)) {
    score += 0.42;
  }
  if (chunk.kind === "faq" && chunk.faq) {
    score += 0.32 * coverage(qTokens, tokens(chunk.faq.q));
  }
  return score;
}

function nameHits(qTokens: string[], name: string, extra: string): boolean {
  const nameTokens = tokens(`${name} ${extra}`).filter((t) => t.length > 3);
  return nameTokens.some((t) => qTokens.some((q) => share(q, t)));
}

function detectIntent(n: string): Kind | null {
  if (hasAny(n, ["delivery", "envio", "envios", "domicilio", "reparto", "llevan", "llevar"])) return "notes";
  if (hasAny(n, ["qr", "efectivo", "tarjeta", "billetera", "transferencia", "pago", "pagan", "pagar"])) return "notes";
  if (hasAny(n, ["horario", "hora", "horas", "abren", "abre", "cierran", "cierra", "abierto", "feriado", "feriados", "domingo", "lunes", "sabado"])) {
    return "hours";
  }
  if (hasAny(n, ["donde", "direccion", "ubicacion", "quedan", "queda", "llegar", "zona", "mapa"])) return "location";
  return null;
}

const DAYS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "feriado", "feriados"];

function wantsHuman(n: string): boolean {
  return /hablar con (una persona|alguien|un humano)|con una persona|asesor|queja|reclamo/.test(n);
}

function isGreeting(n: string): boolean {
  if (!/^(hola|buenas|buenos dias|buenas tardes|buenas noches|buen dia|que tal|alo|hey)\b/.test(n)) {
    return false;
  }
  const rest = n.replace(/^(hola|buenas|buenos dias|buenas tardes|buenas noches|buen dia|que tal|alo|hey)\b/, "");
  return tokens(rest).length === 0;
}

function isThanks(n: string): boolean {
  return /^(gracias|muchas gracias|mil gracias|ok gracias)[.!]?$/.test(n);
}

function isClinical(n: string): boolean {
  return (
    n.includes("dosis") ||
    n.includes("embarazo") ||
    n.includes("embarazada") ||
    n.includes("diagnostico") ||
    n.includes("puedo tomar") ||
    n.includes("le doy") ||
    n.includes("puedo dar") ||
    n.includes("automed")
  );
}

function relevantSentences(text: string, question: string): string {
  const qTokens = tokens(question);
  const ranked = splitSentences(text)
    .map((sentence) => ({
      sentence: tidy(sentence),
      score: coverage(qTokens, tokens(sentence)),
    }))
    .filter((item) => item.sentence)
    .sort((a, b) => b.score - a.score);
  const picked = ranked.filter((item) => item.score > 0).slice(0, 2);
  const chosen = (picked.length ? picked : ranked.slice(0, 1)).map((item) => item.sentence);
  return chosen.join(". ");
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=\.)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function coverage(query: string[], doc: string[]): number {
  if (!query.length || !doc.length) return 0;
  let hits = 0;
  for (const token of query) {
    if (doc.some((other) => share(token, other))) hits += 1;
  }
  return hits / query.length;
}

function share(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length < 5 || b.length < 5) return false;
  if (a.startsWith(b) || b.startsWith(a)) return true;
  let i = 0;
  const max = Math.min(a.length, b.length);
  while (i < max && a[i] === b[i]) i += 1;
  return i >= 6;
}

function tokens(value: string): string[] {
  return norm(value)
    .split(" ")
    .filter((token) => token.length > 1 && !STOP.has(token));
}

function norm(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tidy(value: string): string {
  return value.trim().replace(/[.。\s]+$/g, "").trim();
}

function hasAny(text: string, words: string[]): boolean {
  return words.some((word) => new RegExp(`(^|\\s)${word}(\\s|$)`).test(text));
}

function aliasesFor(name: string): string {
  const n = norm(name);
  if (n.includes("paracetamol")) return "acetaminofen";
  if (n.includes("acetaminofen")) return "paracetamol";
  return "";
}
