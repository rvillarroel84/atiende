import { answer } from "./engine";
import type { ChatMessage, Conversation, Knowledge } from "./types";

/** Ejemplo precargado. Todo es ilustrativo: no es un negocio real. */
export const exampleBusiness: Knowledge = {
  name: "Farmacia San Martín",
  category: "Farmacia",
  hours:
    "Lunes a sábado de 8:00 a 22:00. Domingos de 9:00 a 13:00. Feriados de 9:00 a 13:00.",
  location:
    "Av. San Martín, esquina 3er anillo, Santa Cruz de la Sierra. A media cuadra del mercado Los Pozos.",
  notes:
    "Hacemos delivery al 2do, 3er y 4to anillo. El envío dentro del 4to anillo cuesta Bs 10, con pedido mínimo de Bs 30, y llega en 40 a 60 minutos. No llegamos al 5to anillo. Aceptamos efectivo y QR de Banco Unión, BCP y billeteras. Los antibióticos se venden con receta. No damos consejo médico.",
  faqs: [
    {
      id: "faq-receta",
      q: "¿Necesito receta?",
      a: "Para antibióticos, sí. Analgésicos de venta libre, como el paracetamol, no necesitan receta",
    },
    {
      id: "faq-qr",
      q: "¿Aceptan QR?",
      a: "Sí. Aceptamos QR del Banco Unión, del BCP y de cualquier billetera, además de efectivo",
    },
    {
      id: "faq-feriado",
      q: "¿Atienden los feriados?",
      a: "Los feriados atendemos de 9:00 a 13:00",
    },
  ],
  products: [
    {
      id: "prod-para",
      name: "Paracetamol 500 mg",
      price: "Bs 12",
      detail: "Caja de 20 tabletas. Venta libre",
    },
    {
      id: "prod-ibu",
      name: "Ibuprofeno 400 mg",
      price: "Bs 15",
      detail: "Caja de 10 cápsulas. Venta libre",
    },
    {
      id: "prod-suero",
      name: "Suero de rehidratación oral",
      price: "Bs 8",
      detail: "Sobre para reponer líquidos",
    },
    {
      id: "prod-gel",
      name: "Alcohol en gel 250 ml",
      price: "Bs 18",
      detail: "Para llevar",
    },
    {
      id: "prod-vitc",
      name: "Vitamina C 1 g",
      price: "Bs 25",
      detail: "Tubo de 10 comprimidos efervescentes",
    },
    {
      id: "prod-tapsin",
      name: "Tapsin Día",
      price: "Bs 22",
      detail: "Sobre para el resfrío. No reemplaza una consulta",
    },
  ],
};

export const CATEGORIES = ["Farmacia", "Tienda", "Clínica", "Restaurante", "Academia", "Otro"] as const;

export const SUGGESTED_QUESTIONS = [
  { id: "domingo", text: "¿A qué hora abren el domingo?" },
  { id: "paracetamol", text: "¿Tienen paracetamol?" },
  { id: "delivery", text: "¿Hacen delivery al 4to anillo?" },
  { id: "fuera", text: "¿Hacen análisis de sangre?" },
] as const;

function reply(id: string, question: string, at: number): ChatMessage {
  const result = answer(question, exampleBusiness);
  return {
    id,
    from: "agente",
    text: result.text,
    at,
    source: result.source,
    handoff: result.handoff,
  };
}

/** Conversaciones ilustrativas para que la bandeja y el panel no arranquen vacíos. */
export function exampleConversations(now: number): Conversation[] {
  const hour = 60 * 60 * 1000;
  const anaAt = now - 3 * hour;
  const luisAt = now - 70 * 60 * 1000;
  const carlaAt = now - 25 * 60 * 1000;

  const anaQ = "¿A qué hora abren el domingo?";
  const luisQ = "¿Tienen paracetamol?";
  const carlaQ = "¿Me pueden facturar a nombre de mi empresa?";

  return [
    {
      id: "ej-ana",
      customerName: "Ana Quispe",
      example: true,
      createdAt: anaAt,
      updatedAt: anaAt + 4000,
      firstResponseMs: 4000,
      messages: [
        { id: "ej-ana-c", from: "cliente", text: anaQ, at: anaAt },
        reply("ej-ana-a", anaQ, anaAt + 4000),
      ],
    },
    {
      id: "ej-luis",
      customerName: "Luis Mercado",
      example: true,
      createdAt: luisAt,
      updatedAt: luisAt + 6000,
      firstResponseMs: 6000,
      messages: [
        { id: "ej-luis-c", from: "cliente", text: luisQ, at: luisAt },
        reply("ej-luis-a", luisQ, luisAt + 6000),
      ],
    },
    {
      id: "ej-carla",
      customerName: "Carla Rojas",
      example: true,
      createdAt: carlaAt,
      updatedAt: carlaAt + 3 * 60 * 1000,
      firstResponseMs: 5000,
      messages: [
        { id: "ej-carla-c", from: "cliente", text: carlaQ, at: carlaAt },
        reply("ej-carla-a", carlaQ, carlaAt + 5000),
        {
          id: "ej-carla-h",
          from: "persona",
          text: "Hola, Carla. Sí, facturamos. Páseme el NIT y la razón social por aquí y se lo dejamos listo.",
          at: carlaAt + 3 * 60 * 1000,
        },
      ],
    },
  ];
}

export function sameBusiness(a: Knowledge, b: Knowledge): boolean {
  const strip = (knowledge: Knowledge) => ({
    name: knowledge.name,
    category: knowledge.category,
    hours: knowledge.hours,
    location: knowledge.location,
    notes: knowledge.notes,
    faqs: knowledge.faqs.map((faq) => ({ q: faq.q, a: faq.a })),
    products: knowledge.products.map((product) => ({
      name: product.name,
      price: product.price,
      detail: product.detail,
    })),
  });
  return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
}
