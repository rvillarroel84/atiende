import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// Base path del sitio (Vite `base`), sin barra final: "" en la raíz, "/atiende" en GitHub Pages.
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, "");

function stripBase(pathname: string): string {
  if (BASE && (pathname === BASE || pathname.startsWith(`${BASE}/`))) {
    const rest = pathname.slice(BASE.length);
    return rest === "" ? "/" : rest;
  }
  return pathname;
}

function withBase(to: string): string {
  return `${BASE}${to}`;
}

type RouterValue = {
  path: string;
  search: string;
  navigate: (to: string) => void;
};

const RouterContext = createContext<RouterValue | null>(null);

export function Router({ children }: { children: ReactNode }) {
  const read = () => stripBase(window.location.pathname) + window.location.search;
  const [href, setHref] = useState(read);

  useEffect(() => {
    const onPop = () => setHref(read());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = (to: string) => {
    const next = to.startsWith("/") ? to : `/${to}`;
    window.history.pushState({}, "", withBase(next));
    setHref(next);
  };

  const url = new URL(href, window.location.origin);
  const value = { path: url.pathname, search: url.search, navigate };
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const value = useContext(RouterContext);
  if (!value) throw new Error("useRouter fuera del proveedor");
  return value;
}
