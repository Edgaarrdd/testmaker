import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, type QuizDetail, type QuizSummary } from "../api";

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
  const wrong = detail.items.filter((it) => it.question && it.answer && !it.answer.is_correct);
  const unsure = detail.items.filter((it) => it.question && it.answer?.is_correct && it.answer.unsure);

  return (
    <div className="quiz-wrap stack">
      <div className="small"><Link to={`/exams/${summary.exam_id}`}>← Volver a {summary.exam_code}</Link></div>
      <div className="card row" style={{ gap: "2rem" }}>
        <div>
          <div className="score-big" style={{ color: color(score) }}>{score}%</div>
          <div className="muted small">{summary.correct_count} de {summary.answered} correctas
            {summary.answered < summary.total && ` (${summary.total - summary.answered} sin responder)`}</div>
        </div>
        <div style={{ flex: 1, minWidth: 260 }}>
          <h3>Por dominio</h3>
          {summary.by_topic.map((t) => (
            <div key={t.topic_id ?? 0} style={{ marginBottom: ".5rem" }}>
              <div className="row spread small"><span>{t.topic_name}</span><span>{t.correct}/{t.total} · {t.percent}%</span></div>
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
              <div className="muted small">{it.question!.topic_name ?? "Sin tópico"}</div>
              <div className="pre">{it.question!.stem}</div>
              <ul className="small" style={{ margin: 0, paddingLeft: "1.2rem" }}>
                {it.question!.options.map((o) => {
                  const ok = it.answer!.correct_option_ids.includes(o.id);
                  const mine = it.answer!.selected_option_ids.includes(o.id);
                  return (
                    <li key={o.id} style={{ color: ok ? "var(--ok)" : mine ? "var(--bad)" : undefined, fontWeight: ok || mine ? 600 : 400 }}>
                      {o.text} {ok ? "✓" : mine ? "✕ (tu respuesta)" : ""}
                    </li>
                  );
                })}
              </ul>
              {it.answer!.explanation && <div className="pre small muted">{it.answer!.explanation}</div>}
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
        <Link to={`/exams/${summary.exam_id}`}><button className="primary">Otra práctica</button></Link>
        <Link to={`/exams/${summary.exam_id}?tab=history`}><button>Historial</button></Link>
      </div>
    </div>
  );
}
