import { useState } from "react";
import type { Exam, ExamIn } from "../api";

const EMPTY: ExamIn = {
  code: "", name: "", provider: "", passing_score: 700, max_score: 1000,
  duration_minutes: null, question_count: null, outline_version: "", target_date: null,
};

const numOrNull = (v: string) => (v === "" ? null : Number(v));

export default function ExamForm({ initial, onSubmit, onCancel, submitLabel }: {
  initial?: Exam;
  onSubmit: (d: ExamIn) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}) {
  const [d, setD] = useState<ExamIn>(() => {
    if (!initial) return EMPTY;
    const out = { ...EMPTY };
    for (const k of Object.keys(EMPTY) as (keyof ExamIn)[]) (out as Record<string, unknown>)[k] = initial[k];
    return out;
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof ExamIn>(k: K, v: ExamIn[K]) => setD({ ...d, [k]: v });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSubmit({
        ...d,
        provider: d.provider || null,
        outline_version: d.outline_version || null,
        target_date: d.target_date || null,
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card stack" onSubmit={submit}>
      {error && <div className="alert">{error}</div>}
      <div className="grid">
        <label className="field">Código *
          <input required value={d.code} onChange={(e) => set("code", e.target.value)} placeholder="MD-102" />
        </label>
        <label className="field">Nombre *
          <input required value={d.name} onChange={(e) => set("name", e.target.value)} placeholder="Endpoint Administrator" />
        </label>
        <label className="field">Proveedor
          <input value={d.provider ?? ""} onChange={(e) => set("provider", e.target.value)} placeholder="Microsoft / AWS" />
        </label>
        <label className="field">Fecha objetivo para rendirlo
          <input type="date" value={d.target_date ?? ""} onChange={(e) => set("target_date", e.target.value || null)} />
        </label>
        <label className="field">Puntaje de aprobación
          <input type="number" value={d.passing_score} onChange={(e) => set("passing_score", Number(e.target.value))} />
        </label>
        <label className="field">Puntaje máximo
          <input type="number" value={d.max_score} onChange={(e) => set("max_score", Number(e.target.value))} />
        </label>
        <label className="field">Duración (min)
          <input type="number" value={d.duration_minutes ?? ""} onChange={(e) => set("duration_minutes", numOrNull(e.target.value))} />
        </label>
        <label className="field">N.º de preguntas del examen real
          <input type="number" value={d.question_count ?? ""} onChange={(e) => set("question_count", numOrNull(e.target.value))} />
        </label>
      </div>
      <label className="field">Versión del temario
        <input value={d.outline_version ?? ""} onChange={(e) => set("outline_version", e.target.value)} placeholder="Skills measured as of ..." />
      </label>
      <div className="row">
        <button className="primary" disabled={busy}>{submitLabel}</button>
        <button type="button" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}
