import { storageKey } from "./config";
import { exampleBusiness, exampleConversations } from "./sample";
import type { Knowledge, Persisted } from "./types";

export function initialState(now = Date.now()): Persisted {
  return {
    business: exampleBusiness,
    onboardingDone: false,
    conversations: exampleConversations(now),
    liveId: null,
  };
}

export function loadState(): Persisted {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return initialState();
    const parsed = JSON.parse(raw) as Persisted;
    if (!parsed?.business?.name || !Array.isArray(parsed.conversations)) return initialState();
    return parsed;
  } catch {
    return initialState();
  }
}

export function saveState(state: Persisted): void {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

export function blankBusiness(): Knowledge {
  return {
    name: "",
    category: "Tienda",
    hours: "",
    location: "",
    notes: "",
    faqs: [],
    products: [],
  };
}
