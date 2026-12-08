import { brand } from "../config";

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button className="logo" type="button" onClick={onClick}>
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32">
          <path
            d="M7 11.2h12.4a2.2 2.2 0 0 1 2.2 2.2v6.1a2.2 2.2 0 0 1-2.2 2.2h-6.2L8.6 25v-3.3H7a2.2 2.2 0 0 1-2.2-2.2v-6.1A2.2 2.2 0 0 1 7 11.2z"
            fill="currentColor"
          />
          <circle cx="23.2" cy="9.2" r="3" fill="#E6A322" />
        </svg>
      </span>
      <span className="logo-word">{brand.name}</span>
    </button>
  );
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter((part) => /[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(part[0] ?? ""));
  const letters = (parts.length ? parts : name.trim().split(/\s+/)).slice(0, 2);
  return letters.map((part) => part[0]?.toUpperCase() ?? "").join("") || "A";
}
