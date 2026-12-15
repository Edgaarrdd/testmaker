import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, MODE_LABEL, topicTree, type Exam, type QuizMode, type QuizSession, type ReviewSummary, type Topic } from "../api";

const COUNTS = [5, 10, 20, 40, 0];

const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });

function Stat({ value, label, tone, hint }: { value: number; label: string; tone: string; hint: string }) {
  return (
    <div title={hint} style={{ flex: 1, minWidth: 90, padding: ".6rem .75rem", borderRadius: 8, background: `var(--${tone}-soft, #eef0f3)` }}>
      <div style={{ fontSize: "1.5rem", fontWeight: 700, color: `var(--${tone}, var(--muted))`, lineHeight: 1.1 }}>{value}</div>
      <div className="small muted">{label}</div>
    </div>
  );
}

export default function StudyTab({ exam, topics }: { exam: Exam; topics: Topic[] }) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [count, setCount] = useState(10);
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<QuizSession[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [examCount, setExamCount] = useState(exam.question_count || 40);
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
      <div className="card stack">
        <h2>Todavía no hay preguntas</h2>
        <p className="muted">Importa un archivo o crea preguntas a mano para empezar a practicar.</p>
        <div className="row">
          <Link to={`/exams/${exam.id}?tab=import`}><button className="primary">Importar preguntas</button></Link>
          <Link to={`/exams/${exam.id}/questions/new`}><button>Crear pregunta</button></Link>
        </div>
      </div>
    );
  }

  const reviewCount = summary ? (count ? Math.min(count, summary.available) : summary.available) : 0;

  return (
    <div className="stack">
      {pending.length > 0 && (
        <div className="card">
          <h3>Sesiones sin terminar</h3>
          {pending.map((s) => (
            <div key={s.id} className="row spread" style={{ padding: ".3rem 0" }}>
              <span className="small">
                {MODE_LABEL[s.mode] ?? s.mode} · {new Date(s.started_at).toLocaleString("es-CL")} · {s.answered}/{s.total} respondidas
              </span>
              <Link to={`/quiz/${s.id}`}><button>Continuar</button></Link>
            </div>
          ))}
        </div>
      )}

      <div className="card stack" style={{ borderColor: "var(--ok)" }}>
        <div className="row spread">
          <h2 style={{ margin: 0 }}>Simulacro de examen</h2>
          <span className="badge ok">Como el real</span>
        </div>
        <p className="muted small" style={{ margin: 0 }}>
          Preguntas de todos los dominios repartidas según su peso oficial, con temporizador y sin ver
          si acertaste hasta entregar. Puedes cambiar respuestas y marcar para revisar. Al final verás un
          puntaje estimado sobre {exam.max_score} (aprobación {exam.passing_score}).
        </p>
        <div className="row" style={{ alignItems: "flex-end" }}>
          <label className="field">Preguntas
            <input type="number" min={5} max={exam.total_questions} value={examCount} style={{ width: 90 }}
              onChange={(e) => setExamCount(Number(e.target.value))} />
          </label>
          <label className="field">Minutos
            <input type="number" min={1} max={600} value={examMinutes} style={{ width: 90 }}
              onChange={(e) => setExamMinutes(Number(e.target.value))} />
          </label>
          <button className="primary" style={{ background: "var(--ok)", borderColor: "var(--ok)" }}
            disabled={examCount < 1} onClick={() => start("exam")}>Iniciar simulacro ⏱</button>
        </div>
        <div className="muted small">
          Tienes {exam.total_questions} preguntas en total. Puedes guardar la cantidad y duración por defecto en <b>Editar</b> (examen).
        </div>
      </div>

      <div className="card stack">
        <h2>¿Qué quieres estudiar?</h2>
        <p className="muted small" style={{ margin: 0 }}>Sin tópicos marcados se usan todos.</p>
        <div>
          {topicTree(topics.filter((t) => t.active)).map(({ topic, depth }) => (
            <label key={topic.id} className="row" style={{ gap: ".5rem", padding: `.2rem 0 .2rem ${depth * 24}px` }}>
              <input type="checkbox" checked={selected.has(topic.id)} onChange={() => toggle(topic.id)} />
              <span style={{ fontWeight: depth === 0 ? 600 : 400 }}>{topic.name}</span>
              {topic.weight_min != null && <span className="badge gray">{topic.weight_min}–{topic.weight_max}%</span>}
              {topic.question_count > 0 && <span className="muted small">{topic.question_count} preg.</span>}
            </label>
          ))}
        </div>
        <div className="row">
          <label className="field">Cantidad
            <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {COUNTS.map((c) => <option key={c} value={c}>{c === 0 ? "Todas" : c}</option>)}
            </select>
          </label>
          <label className="row small" style={{ alignSelf: "flex-end", gap: ".4rem" }}>
            <input type="checkbox" checked={onlyFlagged} onChange={(e) => setOnlyFlagged(e.target.checked)} />
            Solo preguntas marcadas 🚩
          </label>
        </div>
        {error && <div className="alert">{error}</div>}
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
        <div className="card stack" style={{ borderColor: "var(--accent)" }}>
          <div className="row spread">
            <h2 style={{ margin: 0 }}>Repaso adaptativo</h2>
            <span className="badge">Recomendado</span>
          </div>
          <p className="muted small" style={{ margin: 0 }}>
            Primero las que fallaste, luego las que ya toca repasar y después las nuevas, priorizando tus tópicos más débiles.
            Las que acertaste quedan postergadas hasta su fecha de repaso.
          </p>
          {summary && (
            <div className="row" style={{ gap: ".5rem", alignItems: "stretch" }}>
              <Stat value={summary.failed} label="Falladas" tone="bad" hint="Las fallaste la última vez (o acertaste sin estar seguro). Disponibles de inmediato." />
              <Stat value={summary.due} label="Toca repasar" tone="warn" hint="Las acertaste antes y ya llegó su fecha de repaso." />
              <Stat value={summary.new} label="Nuevas" tone="accent" hint="Nunca las has respondido." />
              <Stat value={summary.later} label="Postergadas" tone="ok" hint="Las acertaste; vuelven cuando les toque." />
            </div>
          )}
          {summary && summary.available === 0 ? (
            <div className="alert ok small">
              ¡Al día! No tienes preguntas pendientes en estos tópicos.
              {summary.next_review && <> La próxima vuelve el <b>{fmtDate(summary.next_review)}</b>.</>}
            </div>
          ) : (
            summary?.next_review && (
              <div className="muted small">Próxima postergada: {fmtDate(summary.next_review)}.</div>
            )
          )}
          <div>
            <button className="primary" disabled={!summary || summary.available === 0} onClick={() => start("review")}>
              Repasar {reviewCount > 0 ? `${reviewCount} preguntas` : ""} ▶
            </button>
          </div>
        </div>

        <div className="card stack">
          <h2 style={{ margin: 0 }}>Práctica libre</h2>
          <p className="muted small" style={{ margin: 0 }}>
            Preguntas al azar de los tópicos elegidos, incluidas las que ya dominas. Útil para un repaso general.
            Tus respuestas igual cuentan para el repaso adaptativo.
          </p>
          <div><button onClick={() => start("practice")}>Práctica libre ▶</button></div>
        </div>
      </div>
    </div>
  );
}
