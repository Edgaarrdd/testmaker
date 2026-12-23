import type { AnswerFeedback, QuizItem } from "../api";
import { Icon } from "./TopBar";

export type Statement = { id: number; text: string };
type Notes = Record<number, string>;

/** Respuestas por afirmación: true = Sí, false = No, sin clave = sin responder. */
export type YesNo = Record<number, boolean>;

export const toYesNo = (a: Pick<AnswerFeedback, "selected_option_ids" | "no_option_ids"> | null | undefined): YesNo => {
  const m: YesNo = {};
  a?.selected_option_ids.forEach((id) => { m[id] = true; });
  a?.no_option_ids.forEach((id) => { m[id] = false; });
  return m;
};

export const fromYesNo = (v: YesNo) => ({
  selected_option_ids: Object.keys(v).map(Number).filter((id) => v[id]),
  no_option_ids: Object.keys(v).map(Number).filter((id) => !v[id]),
});

/** Afirmaciones acertadas de una pregunta Sí/No ya corregida. */
export const yesNoHits = (it: QuizItem) => {
  const correct = it.solution?.correct_option_ids ?? it.answer?.correct_option_ids ?? [];
  const v = toYesNo(it.answer);
  return it.question!.options.filter((o) => v[o.id] === correct.includes(o.id)).length;
};

/**
 * Atajos: S / N responden la siguiente afirmación pendiente; 1–9 cambian la de ese número.
 * Devuelve null si la tecla no hace nada.
 */
export function yesNoKey(key: string, options: Statement[], v: YesNo): YesNo | null {
  const k = key.toUpperCase();
  if (k === "S" || k === "N") {
    const next = options.find((o) => v[o.id] === undefined);
    return next ? { ...v, [next.id]: k === "S" } : null;
  }
  const o = /^[1-9]$/.test(k) ? options[Number(k) - 1] : undefined;
  return o ? { ...v, [o.id]: !v[o.id] } : null;
}

/** Tabla de afirmaciones con Sí / No. Con `correctIds` muestra la corrección y no se puede editar. */
export default function YesNoTable({ options, value, onChange, correctIds, notes }: {
  options: Statement[]; value: YesNo; onChange?: (v: YesNo) => void; correctIds?: number[]; notes?: Notes;
}) {
  return (
    <div className="yn">
      {options.map((o, i) => {
        const said = value[o.id];
        const right = correctIds ? correctIds.includes(o.id) : undefined;
        const hit = right !== undefined && said === right;
        return (
          <div key={o.id} className={`yn-row ${right === undefined ? "" : hit ? "ok" : "bad"}`}>
            <span className="yn-num mono-sm">{i + 1}</span>
            <div className="yn-text">
              <span id={`yn-${o.id}`}>{o.text}</span>
              {right !== undefined && (
                <span className="yn-note small">
                  <b><Icon name={hit ? "check_circle" : "cancel"} /> {hit
                    ? `Bien: ${right ? "Sí" : "No"}.`
                    : `${said === undefined ? "Sin responder" : `Respondiste ${said ? "Sí" : "No"}`}; era ${right ? "Sí" : "No"}.`}</b>
                  {notes?.[o.id] && <> {notes[o.id]}</>}
                </span>
              )}
            </div>
            <div className="yn-choice" role="radiogroup" aria-labelledby={`yn-${o.id}`}>
              {([true, false] as const).map((b) => (
                <button key={String(b)} type="button" role="radio" aria-checked={said === b} disabled={right !== undefined}
                  className={said === b ? "on" : ""} onClick={() => onChange?.({ ...value, [o.id]: b })}>
                  {b ? "Sí" : "No"}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
