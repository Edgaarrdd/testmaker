import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, topicTree, type Exam, type QuizSession, type Topic } from "../api";

const COUNTS = [5, 10, 20, 40, 0];

export default function StudyTab({ exam, topics }: { exam: Exam; topics: Topic[] }) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [count, setCount] = useState(10);
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<QuizSession[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.quizzes(exam.id).then((s) => setPending(s.filter((x) => x.status === "in_progress"))).catch(() => {});
  }, [exam.id]);

  const toggle = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const start = async () => {
    setError("");
    try {
      const q = await api.createQuiz({ exam_id: exam.id, topic_ids: [...selected], count, only_flagged: onlyFlagged });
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

  return (
    <div className="stack">
      {pending.length > 0 && (
        <div className="card">
          <h3>Sesiones sin terminar</h3>
          {pending.map((s) => (
            <div key={s.id} className="row spread" style={{ padding: ".3rem 0" }}>
              <span className="small">
                {new Date(s.started_at).toLocaleString("es-CL")} · {s.answered}/{s.total} respondidas
              </span>
              <Link to={`/quiz/${s.id}`}><button>Continuar</button></Link>
            </div>
          ))}
        </div>
      )}

      <div className="card stack">
        <h2>Modo práctica</h2>
        <p className="muted small" style={{ margin: 0 }}>
          Feedback y explicación después de cada pregunta. Sin tópicos marcados se usan todos.
        </p>
        <div>
          {topicTree(topics.filter((t) => t.active)).map(({ topic, depth }) => (
            <label key={topic.id} className="row" style={{ paddingLeft: depth * 24, gap: ".5rem", padding: `.2rem 0 .2rem ${depth * 24}px` }}>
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
        <div><button className="primary" onClick={start}>Empezar ▶</button></div>
      </div>
    </div>
  );
}
