import { useEffect, useState } from "react";
import { Icon } from "./TopBar";

type Theme = "light" | "dark";

const KEY = "theme";
const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function saved(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "light" ? v : null;
  } catch {
    return null;
  }
}

/** Botón sol/luna. La elección se guarda; sin elección se sigue el tema del sistema. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(current);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Mientras no haya elección guardada, acompaña los cambios del sistema.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => { if (!saved()) setTheme(e.matches ? "dark" : "light"); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(KEY, next); } catch { /* modo privado: solo por esta sesión */ }
    setTheme(next);
  };

  const label = theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  return (
    <button type="button" className="icon-btn theme-toggle" onClick={toggle} title={label} aria-label={label}>
      <Icon name={theme === "dark" ? "light_mode" : "dark_mode"} />
    </button>
  );
}
