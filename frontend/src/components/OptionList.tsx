import type { OptionIn, QType } from "../api";
import { Icon } from "./TopBar";

/** Alternativas con la respuesta marcada (banco de preguntas y vista previa de importación). */
export default function OptionList({ qtype, options }: { qtype: QType; options: OptionIn[] }) {
  return (
    <>
      {options.map((o, i) => qtype === "yes_no" ? (
        <li key={i}>
          <b style={{ color: o.is_correct ? "var(--ok)" : "var(--warn)" }}>{o.is_correct ? "Sí" : "No"}</b> · {o.text}
          {o.explanation && <div className="muted">{o.explanation}</div>}
        </li>
      ) : (
        <li key={i} style={{ color: o.is_correct ? "var(--ok)" : undefined, fontWeight: o.is_correct ? 600 : 400 }}>
          {o.text} {o.is_correct && <Icon name="check" />}
        </li>
      ))}
    </>
  );
}
