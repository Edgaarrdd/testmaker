import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, type QuizDetail, type QuizSummary } from "../api";

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const color = (p: number) => (p >= 80 ? "var(--ok)" : p >= 60 ? "var(--warn)" : "var(--bad)");

export default function ResultPage() {
  const quizId = Number(useParams().quizId);
  const [summary, setSummary] = useState<QuizSummary | null>(null);
  const [detail, setDetail] = useState<QuizDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.summary(quizId), api.quiz(quizId)])
      .then(([s, d]) => { setSummary(s); setDetail(d); })
      .catch((e) => setError(e.message));
  }, [quizId]);

  if (error) return <div className="alert">{error}</div>;
  if (!summary || !detail) return <p className="muted">Cargando…</p>;

  const score = summary.score ?? 0;
  const isExam = summary.mode === "exam";
  const wrong = detail.items.filter((it) => it.question && (it.answer ? !it.answer.is_correct : isExam));
  const unsure = detail.items.filter((it) => it.question && it.answer?.is_correct && it.answer.unsure);

  return (
    <div className="quiz-wrap stack">
      <div className="small"><Link to={`/exams/${summary.exam_id}`}>← Volver a {summary.exam_code}</Link></div>
      <div className="card row" style={{ gap: "2rem" }}>
        {isExam && summary.scaled_score != null ? (
          <div>
            <div className="muted small">Puntaje estimado</div>
            <div className="score-big" style={{ color: summary.passed ? "var(--ok)" : "var(--bad)" }}>
              {summary.scaled_score}<span style={{ fontSize: "1.2rem", color: "var(--muted)" }}> / {summary.max_score}</span>
            </div>
            <div style={{ margin: ".3rem 0" }}>
              <span className={`badge ${summary.passed ? "ok" : "bad"}`}>
                {summary.passed ? "✓ Aprobado" : "✕ No aprobado"} (mínimo {summary.passing_score})
              </span>
            </div>
            <div className="muted small">
              {summary.points_possible != null && <>{fmt(summary.points_earned ?? 0)} de {summary.points_possible} puntos ({score}%) · </>}
              {summary.correct_count} de {summary.total} preguntas completamente correctas
              {summary.answered < summary.total && ` · ${summary.total - summary.answered} sin responder`}</div>
            {summary.points_possible != null && summary.points_possible > summary.total && (
              <div className="muted small">Con puntaje parcial: en las de "elige N" cada alternativa correcta suma un punto.</div>
            )}
            <div className="muted small" style={{ maxWidth: 260, marginTop: ".3rem" }}>
              Estimación proporcional: el examen real usa una escala propia de Microsoft.
            </div>
          </div>
        ) : (
          <div>
            <div className="score-big" style={{ color: color(score) }}>{score}%</div>
            <div className="muted small">{summary.correct_count} de {summary.answered} correctas
              {summary.answered < summary.total && ` (${summary.total - summary.answered} sin responder)`}</div>
          </div>
        )}
        <div style={{ flex: 1, minWidth: 260 }}>
          <h3>Por dominio</h3>
          {summary.by_topic.map((t) => (
            <div key={t.topic_id ?? 0} style={{ marginBottom: ".5rem" }}>
              <div className="row spread small"><span>{t.topic_name}</span><span>{fmt(t.correct)}/{fmt(t.total)} · {t.percent}%</span></div>
              <div className="bar"><div style={{ width: `${t.percent}%`, background: color(t.percent) }} /></div>
            </div>
          ))}
        </div>
      </div>

      {wrong.length > 0 && (
        <div className="stack">
          <h2>Para repasar ({wrong.length})</h2>
          {wrong.map((it) => (
            <div key={it.index} className="card stack">
              <div className="muted small">{it.question!.topic_name ?? "Sin tópico"}{!it.answer && <span className="badge warn" style={{ marginLeft: 6 }}>Sin responder</span>}</div>
              <div className="pre">{it.question!.stem}</div>
              <ul className="small" style={{ margin: 0, paddingLeft: "1.2rem" }}>
                {it.question!.options.map((o) => {
                  const ok = (it.solution?.correct_option_ids ?? it.answer?.correct_option_ids ?? []).includes(o.id);
                  const mine = it.answer?.selected_option_ids.includes(o.id) ?? false;
                  return (
                    <li key={o.id} style={{ color: ok ? "var(--ok)" : mine ? "var(--bad)" : undefined, fontWeight: ok || mine ? 600 : 400 }}>
                      {o.text} {ok ? "✓" : mine ? "✕ (tu respuesta)" : ""}
                    </li>
                  );
                })}
              </ul>
              {(it.solution?.explanation ?? it.answer?.explanation) && <div className="pre small muted">{it.solution?.explanation ?? it.answer?.explanation}</div>}
              <div className="small"><Link to={`/questions/${it.question!.id}/edit`}>Editar pregunta</Link></div>
            </div>
          ))}
        </div>
      )}
      {unsure.length > 0 && (
        <div className="card small">
          <b>Acertaste {unsure.length} sin estar seguro.</b> <span className="muted">Siguen en la misma caja de repaso hasta que las aciertes con seguridad.</span>
        </div>
      )}
      <div className="row">
        <Link to={`/exams/${summary.exam_id}`}><button className="primary">{isExam ? "Estudiar" : "Otra práctica"}</button></Link>
        <Link to={`/exams/${summary.exam_id}?tab=readiness`}><button>Ver preparación</button></Link>
        <Link to={`/exams/${summary.exam_id}?tab=history`}><button>Historial</button></Link>
      </div>
    </div>
  );
}
