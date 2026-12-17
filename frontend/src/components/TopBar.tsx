import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return <span className={`icon ${className}`} aria-hidden="true">{name}</span>;
}

/** Barra superior fija. Sin `back` muestra la marca; con `back` muestra el enlace de regreso. */
export default function TopBar({ back, center, right, progress }: {
  back?: { to: string; label: string };
  center?: ReactNode;
  right?: ReactNode;
  /** 0–100: barra de progreso fina bajo la cabecera (modo examen). */
  progress?: number;
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        {back ? (
          <Link to={back.to} className="back-link">
            <Icon name="arrow_back" />
            <span>{back.label}</span>
          </Link>
        ) : (
          <div className="row baseline" style={{ gap: "var(--g-md)" }}>
            <Link to="/" className="brand">
              <Icon name="menu_book" />
              <span className="brand-name">TestMaker</span>
            </Link>
            <span className="muted small hide-sm">Preparación de certificaciones</span>
          </div>
        )}
        {center && <div className="row tight">{center}</div>}
        <div className="row tight">
          {right}
          <ThemeToggle />
        </div>
      </div>
      {progress != null && (
        <div className="topbar-progress"><div style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} /></div>
      )}
    </header>
  );
}

/** Estructura de página: barra superior (por defecto, la de la marca) y contenido centrado. */
export function Page({ bar, children }: { bar?: ReactNode; children: ReactNode }) {
  return (
    <>
      {bar ?? <TopBar />}
      <main className="container">{children}</main>
    </>
  );
}
