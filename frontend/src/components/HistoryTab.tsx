import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./TopBar";
import { api, MODE_LABEL, type Exam, type QuizSession } from "../api";

export default function HistoryTab({ exam }: { exam: Exam }) {
  const [items, setItems] = useState<QuizSession[] | null>(null);
  const load = () => api.quizzes(exam.id).then(setItems);
  useEffect(() => { load(); }, [exam.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (s: QuizSession) => {
    if (!confirm("¿Eliminar esta sesión? Las estadísticas por pregunta se mantienen.")) return;
    await api.deleteQuiz(s.id);
    load();
  };

  if (!items) return <p className="muted">Cargando…</p>;
  if (!items.length) return <div className="card muted">Aún no has rendido cuestionarios de este examen.</div>;

  return (
    <div className="card flat">
      <table>
        <thead><tr><th>Fecha</th><th>Modo</th><th>Respondidas</th><th>Puntaje</th><th></th></tr></thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id}>
              <td className="small">{new Date(s.started_at).toLocaleString("es-CL")}</td>
              <td className="small">{MODE_LABEL[s.mode] ?? s.mode}</td>
              <td className="small">{s.answered}/{s.total}</td>
              <td>
                {s.status === "finished" ? (
                  s.mode === "exam" && s.scaled_score != null
                    ? <span className={`badge ${s.passed ? "ok" : "bad"}`}>{s.scaled_score}/{s.max_score}</span>
                    : <span className={`badge ${(s.score ?? 0) >= 70 ? "ok" : "bad"}`}>{s.score}%</span>
                ) : <span className="badge warn">En curso</span>}
              </td>
              <td>
                <div className="row" style={{ gap: ".4rem", flexWrap: "nowrap" }}>
                  {s.status === "finished"
                    ? <Link to={`/quiz/${s.id}/result`} className="btn sm">Ver</Link>
                    : <Link to={`/quiz/${s.id}`} className="btn sm">Continuar</Link>}
                  <button className="danger sm icon-btn" title="Eliminar" aria-label="Eliminar sesión" onClick={() => remove(s)}><Icon name="close" /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
