import { useEffect } from "react";
import { brand } from "./config";
import { Chat } from "./components/Chat";
import { Inbox } from "./components/Inbox";
import { Landing } from "./components/Landing";
import { Onboarding } from "./components/Onboarding";
import { Panel } from "./components/Panel";
import { Plans } from "./components/Plans";
import { Shell } from "./components/Shell";
import { useRouter } from "./router";

export function App() {
  const { path, search } = useRouter();

  useEffect(() => {
    document.title = `${brand.name} · ${brand.line}`;
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path, search]);

  if (path === "/") return <Landing />;
  if (path === "/empezar") return <Onboarding search={search} />;

  let screen = (
    <div className="page">
      <h1>Esta pantalla no existe.</h1>
      <p className="help">Vuelve al inicio para probar {brand.name}.</p>
    </div>
  );
  if (path === "/chat") screen = <Chat />;
  if (path === "/bandeja") screen = <Inbox />;
  if (path.startsWith("/bandeja/")) screen = <Inbox conversationId={decodeURIComponent(path.slice("/bandeja/".length))} />;
  if (path === "/panel") screen = <Panel />;
  if (path === "/planes") screen = <Plans />;

  return <Shell path={path}>{screen}</Shell>;
}
