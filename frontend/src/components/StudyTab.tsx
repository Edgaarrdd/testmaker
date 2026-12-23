import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "./TopBar";
import { api, MODE_LABEL, topicTree, type Exam, type QuizMode, type QuizSession, type ReviewSummary, type Topic } from "../api";

const COUNTS = [5, 10, 20, 40, 0];

const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });

export default function StudyTab({ exam, topics }: { exam: Exam; topics: Topic[] }) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [count, setCount] = useState(10);
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<QuizSession[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [examCount, setExamCount] = useState(exam.question_count || 37);
  const [examMinutes, setExamMinutes] = useState(exam.duration_minutes || 45);
  const navigate = useNavigate();

  useEffect(() => {
    api.quizzes(exam.id).then((s) => setPending(s.filter((x) => x.status === "in_progress"))).catch(() => {});
  }, [exam.id]);

  useEffect(() => {
    const t = setTimeout(() => {
      api.reviewSummary(exam.id, [...selected], onlyFlagged).then(setSummary).catch(() => setSummary(null));
    }, 150);
    return () => clearTimeout(t);
  }, [exam.id, selected, onlyFlagged]);

  const toggle = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const start = async (mode: QuizMode) => {
    setError("");
    try {
      const q = mode === "exam"
        ? await api.createQuiz({ exam_id: exam.id, mode, topic_ids: [], count: examCount, only_flagged: false, duration_minutes: examMinutes || null })
        : await api.createQuiz({ exam_id: exam.id, mode, topic_ids: [...selected], count, only_flagged: onlyFlagged });
      navigate(`/quiz/${q.id}`);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (exam.total_questions === 0) {
    return (
      <section className="card lg stack">
        <h2 style={{ margin: 0 }}>Todavía no hay preguntas</h2>
        <p className="muted" style={{ margin: 0 }}>Importa un archivo o crea preguntas a mano para empezar a practicar.</p>
        <div className="row tight">
          <Link to={`/exams/${exam.id}?tab=import`} className="btn primary"><Icon name="upload_file" />Importar preguntas</Link>
          <Link to={`/exams/${exam.id}/questions/new`} className="btn">Crear pregunta</Link>
        </div>
      </section>
    );
  }

  const reviewCount = summary ? (count ? Math.min(count, summary.available) : summary.available) : 0;
  const tree = topicTree(topics.filter((t) => t.active));

  return (
    <div className="stack-lg">
      {pending.length > 0 && (
        <section className="card stack" style={{ gap: "var(--g-sm)" }}>
          <h3 style={{ margin: 0 }}>Sesiones sin terminar</h3>
          {pending.map((s) => (
            <div key={s.id} className="row spread" style={{ marginTop: "var(--g-sm)" }}>
              <span className="small num">
                <span className="badge gray" style={{ marginRight: "var(--g-sm)" }}>{MODE_LABEL[s.mode] ?? s.mode}</span>
                {new Date(s.started_at).toLocaleString("es-CL")} · {s.answered}/{s.total} respondidas
              </span>
              <Link to={`/quiz/${s.id}`} className="btn sm">Continuar</Link>
            </div>
          ))}
        </section>
      )}

      <section className="card stack">
        <div style={{ maxWidth: 672 }}>
          <div className="row tight">
            <h2 style={{ margin: 0 }}>Simulacro de examen</h2>
            <span className="badge">Como el real</span>
          </div>
          <p className="muted" style={{ margin: "var(--g-xs) 0 0" }}>
            Preguntas de todos los dominios repartidas según su peso oficial, con temporizador y sin ver
            si acertaste hasta entregar. Puedes cambiar respuestas y marcar para revisar. Al final verás un
            puntaje estimado sobre {exam.max_score} (aprobación {exam.passing_score}).
          </p>
        </div>
        <div className="row" style={{ alignItems: "flex-end", gap: "var(--g-lg)" }}>
          <label className="field">Preguntas
            <input type="number" min={5} max={exam.total_questions} value={examCount} style={{ width: 96 }}
              onChange={(e) => setExamCount(Number(e.target.value))} />
          </label>
          <label className="field">Minutos
            <input type="number" min={1} max={600} value={examMinutes} style={{ width: 96 }}
              onChange={(e) => setExamMinutes(Number(e.target.value))} />
          </label>
          <button className="primary wide" disabled={examCount < 1} onClick={() => start("exam")}>
            <Icon name="timer" />Iniciar simulacro
          </button>
        </div>
        <div className="small muted">
          Tienes {exam.total_questions} preguntas en total. La cantidad y duración por defecto se guardan en <b>Editar</b>.
        </div>
      </section>

      {error && <div className="alert">{error}</div>}

      <div className="grid-2">
        <article className="card card-col">
          <div className="stack" style={{ gap: "var(--g-md)" }}>
            <div className="row spread tight">
              <h2 style={{ margin: 0 }}>Repaso adaptativo</h2>
              <span className="badge">Recomendado</span>
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              Primero las que fallaste, luego las que toca repasar y después las nuevas, priorizando tus tópicos más débiles.
            </p>
            {summary && (
              <div className="grid-4" style={{ gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--g-sm)" }}>
                <div className="stat bad" title="Las fallaste la última vez (o acertaste sin estar seguro). Disponibles de inmediato."><span className="label">Falladas</span><span className="value">{summary.failed}</span></div>
                <div className="stat warn" title="Las acertaste antes y ya llegó su fecha de repaso."><span className="label">Toca repasar</span><span className="value">{summary.due}</span></div>
                <div className="stat" title="Nunca las has respondido."><span className="label">Nuevas</span><span className="value">{summary.new}</span></div>
                <div className="stat ok" title="Las acertaste; vuelven cuando les toque."><span className="label">Postergadas</span><span className="value">{summary.later}</span></div>
              </div>
            )}
            {summary && summary.available === 0 && (
              <div className="alert ok small">¡Al día! No tienes preguntas pendientes en estos tópicos.</div>
            )}
          </div>
          <footer className="card-foot">
            <span className="small muted">{summary?.next_review ? `Próxima: ${fmtDate(summary.next_review)}` : ""}</span>
            <button className="primary" disabled={!summary || summary.available === 0} onClick={() => start("review")}>
              {reviewCount > 0 ? `Repasar ${reviewCount} ${reviewCount === 1 ? "pregunta" : "preguntas"}` : "Repasar"}
            </button>
          </footer>
        </article>

        <article className="card card-col">
          <div className="stack" style={{ gap: "var(--g-md)" }}>
            <h2 style={{ margin: 0 }}>Práctica libre</h2>
            <p className="small muted" style={{ margin: 0 }}>
              Preguntas al azar de los tópicos elegidos, incluidas las que ya dominas. Útil para un repaso general;
              tus respuestas igual cuentan para el repaso adaptativo.
            </p>
          </div>
          <footer className="card-foot">
            <span className="small muted">Sin límite de tiempo</span>
            <button onClick={() => start("practice")}>Iniciar práctica libre</button>
          </footer>
        </article>
      </div>

      <section className="card stack">
        <div>
          <h2 style={{ margin: 0 }}>¿Qué quieres estudiar?</h2>
          <p className="small muted" style={{ margin: "var(--g-xs) 0 0" }}>
            Afecta al repaso adaptativo y a la práctica libre. Sin tópicos marcados se usan todos los dominios del examen.
          </p>
        </div>
        <div>
          {tree.map(({ topic, depth }) => (
            <label key={topic.id} className="topic-row" style={depth === 0
              ? { padding: "var(--g-sm) 0" }
              : { marginLeft: 8 + (depth - 1) * 24, padding: "var(--g-xs) 0 var(--g-xs) 24px", borderLeft: "1px solid var(--outline-variant)" }}>
              <span className="row tight" style={{ flexWrap: "nowrap" }}>
                <input type="checkbox" checked={selected.has(topic.id)} onChange={() => toggle(topic.id)} />
                <span style={{ fontWeight: depth === 0 ? 600 : 400 }}>{topic.name}</span>
                {topic.weight_min != null && <span className="badge gray mono-sm">{topic.weight_min}–{topic.weight_max ?? topic.weight_min}%</span>}
              </span>
              {topic.question_count > 0 && <span className="mono-sm muted" style={{ whiteSpace: "nowrap" }}>{topic.question_count} preg.</span>}
            </label>
          ))}
        </div>
        <div className="row divider-top" style={{ alignItems: "flex-end", gap: "var(--g-lg)" }}>
          <label className="field">Cantidad
            <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {COUNTS.map((c) => <option key={c} value={c}>{c === 0 ? "Todas" : c}</option>)}
            </select>
          </label>
          <label className="check small" style={{ paddingBottom: "var(--g-sm)" }}>
            <input type="checkbox" checked={onlyFlagged} onChange={(e) => setOnlyFlagged(e.target.checked)} />
            Solo preguntas marcadas <Icon name="flag" className="text-secondary" />
          </label>
        </div>
      </section>
    </div>
  );
}
