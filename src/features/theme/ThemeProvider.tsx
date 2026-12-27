"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { THEME_COLORS, type Theme } from "./theme";

export type { Theme };
const ThemeContext = createContext<{ theme: Theme; toggle: (origin?: Element) => void } | null>(null);

// El atributo de <html> es la única fuente: lo fija el servidor o el script previo al primer pintado.
const current = (): Theme => document.documentElement.dataset.theme === "dark" ? "dark" : "light";
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", THEME_COLORS[theme]));
}
function choose(theme: Theme) {
  apply(theme);
  // Preferencia de apariencia, sin datos personales ni conexión a Supabase.
  document.cookie = `propi-theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}
function toggle(origin?: Element) {
  const next: Theme = current() === "dark" ? "light" : "dark";
  const root = document.documentElement;
  if (!origin || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    choose(next);
    return;
  }
  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2, y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.dataset.themeSwitch = "";
  const transition = document.startViewTransition(() => choose(next));
  transition.ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    { duration: 420, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" },
  )).catch(() => { /* El cambio ya se aplicó; solo se omitió la animación. */ });
  transition.finished.catch(() => {}).finally(() => { delete root.dataset.themeSwitch; });
}

export function ThemeProvider({ initialTheme, children }: { initialTheme: Theme; children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, current, () => initialTheme);
  useEffect(() => {
    // Sin una elección guardada, acompaña los cambios del sistema.
    const media = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => { if (!/(^|; )propi-theme=/.test(document.cookie)) apply(media.matches ? "dark" : "light"); };
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, []);
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("Falta el proveedor de apariencia.");
  return value;
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const label = theme === "dark" ? "Activar modo claro" : "Activar modo oscuro";
  return (
    <button className="icon-btn theme-toggle" type="button" onClick={(event: MouseEvent<HTMLButtonElement>) => toggle(event.currentTarget)}
      aria-label={label} aria-pressed={theme === "dark"} title={label}>
      <Sun className="theme-sun" size={18} aria-hidden="true" />
      <Moon className="theme-moon" size={18} aria-hidden="true" />
    </button>
  );
}
