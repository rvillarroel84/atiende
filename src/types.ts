export type Faq = {
  id: string;
  q: string;
  a: string;
};

export type Product = {
  id: string;
  name: string;
  price: string;
  detail: string;
};

/** Lo que el agente tiene permitido usar para responder. */
export type Knowledge = {
  name: string;
  category: string;
  hours: string;
  location: string;
  notes: string;
  faqs: Faq[];
  products: Product[];
};

export type Answer = {
  text: string;
  handoff: boolean;
  confidence: number;
  /** De qué parte de la ficha salió la respuesta. Vacío si no hubo coincidencia. */
  source: string;
};

export type Sender = "cliente" | "agente" | "persona";

export type ChatMessage = {
  id: string;
  from: Sender;
  text: string;
  at: number;
  source?: string;
  /** Qué motor respondió: el modelo (gemini) o el motor local. */
  engine?: "gemini" | "local";
  handoff?: boolean;
};

export type ConversationStatus = "resuelto" | "pendiente" | "atendido";

export type Conversation = {
  id: string;
  customerName: string;
  example: boolean;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  /** Milisegundos hasta la primera respuesta. */
  firstResponseMs: number | null;
};

export type Persisted = {
  business: Knowledge;
  onboardingDone: boolean;
  conversations: Conversation[];
  liveId: string | null;
};

export const STATUS_LABEL: Record<ConversationStatus, string> = {
  resuelto: "Resuelto por IA",
  pendiente: "Pendiente",
  atendido: "Atendido",
};
