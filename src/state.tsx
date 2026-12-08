import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { answer } from "./engine";
import { uid } from "./format";
import { initialState, loadState, saveState } from "./storage";
import type { Conversation, Knowledge, Persisted } from "./types";

const REPLY_DELAY_MS = 900;

type Store = {
  business: Knowledge;
  onboardingDone: boolean;
  liveId: string | null;
  conversations: Conversation[];
  typing: boolean;
  notice: string | null;
  clearNotice: () => void;
  ask: (text: string) => void;
  replyAsHuman: (conversationId: string, text: string) => void;
  saveBusiness: (business: Knowledge) => void;
  reset: () => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Persisted>(() => loadState());
  const [typing, setTyping] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const dataRef = useRef(data);
  const lock = useRef(false);
  dataRef.current = data;

  const commit = (next: Persisted) => {
    dataRef.current = next;
    saveState(next);
    setData(next);
  };

  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || lock.current) return;
    lock.current = true;
    setTyping(true);
    setNotice(null);

    const knowledge = dataRef.current.business;
    const result = answer(trimmed, knowledge);
    const askedAt = Date.now();
    const prev = dataRef.current;
    const existing =
      prev.liveId && prev.conversations.some((conversation) => conversation.id === prev.liveId)
        ? prev.liveId
        : null;
    const id = existing ?? uid();
    const customer = { id: uid(), from: "cliente" as const, text: trimmed, at: askedAt };
    const conversations = existing
      ? prev.conversations.map((conversation) =>
          conversation.id === id
            ? { ...conversation, messages: [...conversation.messages, customer], updatedAt: askedAt }
            : conversation,
        )
      : [
          {
            id,
            customerName: "Cliente de prueba",
            example: false,
            messages: [customer],
            createdAt: askedAt,
            updatedAt: askedAt,
            firstResponseMs: null,
          },
          ...prev.conversations,
        ];
    commit({ ...prev, liveId: id, conversations });

    window.setTimeout(() => {
      const at = Date.now();
      const current = dataRef.current;
      commit({
        ...current,
        conversations: current.conversations.map((conversation) => {
          if (conversation.id !== id) return conversation;
          return {
            ...conversation,
            updatedAt: at,
            firstResponseMs: conversation.firstResponseMs ?? Math.max(1000, at - askedAt),
            messages: [
              ...conversation.messages,
              {
                id: uid(),
                from: "agente" as const,
                text: result.text,
                at,
                source: result.source,
                handoff: result.handoff,
              },
            ],
          };
        }),
      });
      lock.current = false;
      setTyping(false);
      if (result.handoff) {
        setNotice("Listo. Esta conversación quedó en la bandeja como Pendiente.");
      }
    }, REPLY_DELAY_MS);
  };

  const replyAsHuman = (conversationId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const at = Date.now();
    const current = dataRef.current;
    commit({
      ...current,
      conversations: current.conversations.map((conversation) => {
        if (conversation.id !== conversationId) return conversation;
        const firstCustomer = conversation.messages.find((message) => message.from === "cliente");
        return {
          ...conversation,
          updatedAt: at,
          firstResponseMs:
            conversation.firstResponseMs ?? (firstCustomer ? Math.max(1000, at - firstCustomer.at) : 1000),
          messages: [...conversation.messages, { id: uid(), from: "persona" as const, text: trimmed, at }],
        };
      }),
    });
  };

  const saveBusiness = (business: Knowledge) => {
    commit({
      ...dataRef.current,
      onboardingDone: true,
      business: {
        ...business,
        name: business.name.trim(),
        category: business.category.trim() || "Otro",
        hours: business.hours.trim(),
        location: business.location.trim(),
        notes: business.notes.trim(),
      },
    });
  };

  const reset = () => {
    lock.current = false;
    setTyping(false);
    setNotice(null);
    commit(initialState());
  };

  const value: Store = {
    business: data.business,
    onboardingDone: data.onboardingDone,
    liveId: data.liveId,
    conversations: data.conversations,
    typing,
    notice,
    clearNotice: () => setNotice(null),
    ask,
    replyAsHuman,
    saveBusiness,
    reset,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore fuera del proveedor");
  return value;
}
