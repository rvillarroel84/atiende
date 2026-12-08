import type { ReactNode } from "react";
import { statusOf } from "../format";
import { useRouter } from "../router";
import { useStore } from "../state";
import { Logo } from "./Logo";

const NAV = [
  { href: "/chat", label: "Vista previa", testId: "nav-chat", icon: ChatIcon },
  { href: "/bandeja", label: "Bandeja", testId: "nav-bandeja", icon: InboxIcon },
  { href: "/panel", label: "Panel", testId: "nav-panel", icon: ChartIcon },
  { href: "/planes", label: "Planes", testId: "nav-planes", icon: TagIcon },
];

export function Shell({ path, children }: { path: string; children: ReactNode }) {
  const { navigate } = useRouter();
  const { business, conversations } = useStore();
  const pending = conversations.filter((conversation) => statusOf(conversation) === "pendiente").length;
  const chat = path.startsWith("/chat");

  return (
    <div className={chat ? "shell is-chat-route" : "shell"}>
      <aside className="sidebar">
        <Logo onClick={() => navigate("/")} />
        <p className="side-biz">
          <strong>{business.name}</strong>
          <span>{business.category}</span>
        </p>
        <nav>
          {NAV.map((item) => {
            const active = path === item.href || path.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <button
                key={item.href}
                type="button"
                className={active ? "side-link on" : "side-link"}
                data-testid={item.testId}
                aria-current={active ? "page" : undefined}
                onClick={() => navigate(item.href)}
              >
                <Icon />
                {item.label}
                {item.href === "/bandeja" && pending > 0 && <span className="nav-count">{pending}</span>}
              </button>
            );
          })}
        </nav>
        <p className="side-foot">Prototipo · datos de ejemplo</p>
      </aside>
      <div className="shell-body">
        <header className="topbar">
          <Logo onClick={() => navigate("/")} />
          <span className="topbar-biz">{business.name}</span>
        </header>
        <main className={chat ? "shell-main is-chat" : "shell-main"}>{children}</main>
        <nav className="tabbar" aria-label="Secciones">
          {NAV.map((item) => {
            const active = path === item.href || path.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <button
                key={item.href}
                type="button"
                className={active ? "tab on" : "tab"}
                data-testid={`${item.testId}-tab`}
                aria-current={active ? "page" : undefined}
                onClick={() => navigate(item.href)}
              >
                <span className="tab-icon">
                  <Icon />
                  {item.href === "/bandeja" && pending > 0 && <span className="nav-count">{pending}</span>}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M5 6.5h14v9H8l-3 2.5V6.5z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function InboxIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M4 13l2.2-7h11.6L20 13v5H4v-5z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M4 13h4l1.2 2h5.6L16 13h4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M5 19V10M12 19V5M19 19v-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M4 12V5h7l8 8-7 7-8-8z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="8.5" cy="8.5" r="1" fill="currentColor" />
    </svg>
  );
}
