import { useEffect, useState } from "react";
import { api, type AttemptsInfo, type Exam } from "../api";
import { Icon } from "./TopBar";

export const fmtDay = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });

const todayISO = () => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
};

/** Registro del resultado REAL del examen de certificación (no de los simulacros). */
export default function CertificationResult({ exam, onChange, open, onOpenChange: setOpen }: {
  exam: Exam;
  onChange: () => void;
  /** El formulario se abre desde el botón "Registrar resultado" de la cabecera del examen. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [info, setInfo] = useState<AttemptsInfo | null>(null);
  const [showList, setShowList] = useState(false);
  const [takenOn, setTakenOn] = useState(todayISO());
  const [passed, setPassed] = useState<boolean | null>(null);
  const [score, setScore] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const load = () => api.attempts(exam.id).then(setInfo).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [exam.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const onScore = (v: string) => {
    setScore(v);
    const n = Number(v);
    if (v !== "" && !Number.isNaN(n)) setPassed(n >= exam.passing_score); // sugiere el resultado
  };

  const save = async () => {
    if (passed === null) { setError("Indica si aprobaste o no."); return; }
    setBusy(true); setError("");
    try {
      const r = await api.addAttempt(exam.id, {
        taken_on: takenOn, passed, score: score === "" ? null : Number(score), notes: notes.trim() || null,
      });
      setInfo(r);
      setOpen(false);
      setPassed(null); setScore(""); setNotes("");
      if (passed) setCelebrate(true);
      onChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    if (!confirm("¿Eliminar este registro de intento?")) return;
    await api.deleteAttempt(id);
    setCelebrate(false);
    await load();
    onChange();
  };

  if (!info) return error ? <div className="alert">{error}</div> : null;
  const failed = info.attempts.filter((a) => !a.passed);
  const passedAttempt = [...info.attempts].reverse().find((a) => a.passed);

  const list = info.attempts.length > 0 && (
    <div className="small" style={{ marginTop: "var(--g-md)" }}>
      <button className="link" onClick={() => setShowList(!showList)}>
        {showList ? "Ocultar" : "Ver"} intentos registrados ({info.attempts.length})
      </button>
      {showList && (
        <table style={{ marginTop: "var(--g-sm)" }}>
          <tbody>
            {[...info.attempts].reverse().map((a) => (
              <tr key={a.id}>
                <td>{fmtDay(a.taken_on)}</td>
                <td><span className={`badge ${a.passed ? "ok" : "bad"}`}>{a.passed ? "Aprobado" : "No aprobado"}</span></td>
                <td>{a.score != null ? `${a.score}/${exam.max_score}` : <span className="muted">sin puntaje</span>}</td>
                <td className="muted">{a.notes}</td>
                <td><button className="danger icon-btn" title="Eliminar" aria-label="Eliminar intento" onClick={() => remove(a.id)}><Icon name="close" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  const form = open && (
    <div className="card stack enter" style={{ marginTop: info.attempts.length ? "var(--g-md)" : 0 }}>
      <h2 style={{ margin: 0 }}>¿Cómo te fue en el examen {exam.code}?</h2>
      <div className="row" role="radiogroup" aria-label="Resultado">
        <button role="radio" aria-checked={passed === true} onClick={() => setPassed(true)} style={{
          padding: "var(--g-md) var(--g-xl)", borderWidth: 2, borderColor: "var(--primary)",
          background: passed === true ? "var(--primary)" : undefined, color: passed === true ? "var(--on-primary)" : "var(--primary)",
        }}><Icon name="check_circle" />Aprobado</button>
        <button role="radio" aria-checked={passed === false} onClick={() => setPassed(false)} style={{
          padding: "var(--g-md) var(--g-xl)", borderWidth: 2, borderColor: "var(--error)",
          background: passed === false ? "var(--error)" : undefined, color: passed === false ? "var(--on-error)" : "var(--error)",
        }}><Icon name="cancel" />No aprobado</button>
      </div>
      <div className="row" style={{ alignItems: "flex-end" }}>
        <label className="field">Fecha del examen
          <input type="date" value={takenOn} max={todayISO()} onChange={(e) => setTakenOn(e.target.value)} />
        </label>
        <label className="field">Puntaje oficial (opcional)
          <input type="number" min={0} max={exam.max_score} placeholder={`p. ej. 845`} style={{ width: 140 }}
            value={score} onChange={(e) => onScore(e.target.value)} />
        </label>
        <label className="field" style={{ flex: 1, minWidth: 200 }}>Notas (opcional)
          <input value={notes} placeholder="Ej.: preguntas de Purview, mucho de redes…" onChange={(e) => setNotes(e.target.value)} />
        </label>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="row">
        <button className="primary" disabled={busy || passed === null} onClick={save}>Guardar resultado</button>
        <button onClick={() => { setOpen(false); setError(""); }}>Cancelar</button>
      </div>
    </div>
  );

  if (info.passed_on && passedAttempt) {
    return (
      <div className="card" style={{ borderColor: "var(--primary-line)", background: "var(--primary-soft)" }}>
        <div className="row" style={{ flexWrap: "nowrap", alignItems: "flex-start" }}>
          <Icon name="workspace_premium" className="text-primary" />
          <div>
            <div className="text-primary" style={{ fontFamily: "var(--font-display)", fontSize: 22, lineHeight: "28px", fontWeight: 600 }}>
              {celebrate ? "¡Felicitaciones! " : ""}Certificación aprobada
            </div>
            <div className="small num">
              {exam.code} · {fmtDay(passedAttempt.taken_on)}
              {passedAttempt.score != null && <> · <b>{passedAttempt.score}/{exam.max_score}</b></>}
              {failed.length > 0 && <span className="muted"> · aprobada en el intento {info.attempts.indexOf(passedAttempt) + 1}</span>}
            </div>
          </div>
        </div>
        {list}
      </div>
    );
  }

  if (failed.length === 0 && !open) return null;

  return (
    <div>
      {failed.length > 0 ? (
        <div className="card" style={{ borderColor: "transparent", background: "var(--secondary-container)", color: "var(--on-secondary-container)" }}>
          <div className="row spread">
            <div className="small" style={{ maxWidth: 640 }}>
              <b>Último intento: no aprobado</b> el {fmtDay(failed[failed.length - 1].taken_on)}
              {failed[failed.length - 1].score != null && <> ({failed[failed.length - 1].score}/{exam.max_score})</>}.
              {info.next_retake_on && <> Puedes volver a rendirlo desde el <b>{fmtDay(info.next_retake_on)}</b></>}
              {info.attempts_left_in_year != null && <> · te quedan {info.attempts_left_in_year} intentos en la ventana de 12 meses</>}.
              <div style={{ opacity: .85, marginTop: "var(--g-xs)" }}>Revisa los dominios más débiles en Preparación y repásalos antes del próximo intento.</div>
            </div>
          </div>
          {list}
        </div>
      ) : null}
      {form}
    </div>
  );
}
