import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, type QuizDetail } from "../api";

const KEYS = "ABCDEFGHIJ";

// Solo se ignoran los atajos mientras se escribe; una casilla marcada no debe bloquearlos.
const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement ||
  (t instanceof HTMLInputElement && t.type !== "checkbox" && t.type !== "radio");

function fmtTime(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Simulacro: sin feedback, respuestas modificables, marcas locales y temporizador. */
export default function ExamRunner({ initial }: { initial: QuizDetail }) {
  const quiz = initial;
  const navigate = useNavigate();
  const [idx, setIdx] = useState(() => {
    const first = quiz.items.findIndex((it) => it.question && !it.answer);
    return first === -1 ? 0 : first;
  });
  // Selección por pregunta (lo guardado en el servidor + cambios locales)
  const [sel, setSel] = useState<Record<number, number[]>>(() => {
    const m: Record<number, number[]> = {};
    for (const it of quiz.items) if (it.question && it.answer) m[it.question.id] = it.answer.selected_option_ids;
    return m;
  });
  // Las marcas se guardan junto a la respuesta ("no estaba seguro"), así sobreviven a salir y volver.
  const [marked, setMarked] = useState<Set<number>>(
    () => new Set(quiz.items.filter((it) => it.question && it.answer?.unsure).map((it) => it.question!.id)));
  const [error, setError] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const deadline = useRef<number | null>(quiz.seconds_left != null ? Date.now() + quiz.seconds_left * 1000 : null);
  const [left, setLeft] = useState<number | null>(quiz.seconds_left);
  const startedAt = useRef(Date.now());

  const item = quiz.items[idx];
  const question = item?.question ?? null;
  const answeredCount = quiz.items.filter((it) => it.question && (sel[it.question.id]?.length ?? 0) > 0).length;

  const finish = useCallback(async () => {
    if (finishing) return;
    setFinishing(true);
    try {
      await api.finishQuiz(quiz.id);
    } catch { /* si el servidor ya lo entregó por tiempo, igual vamos al resultado */ }
    navigate(`/quiz/${quiz.id}/result`, { replace: true });
  }, [finishing, navigate, quiz.id]);

  // Temporizador
  useEffect(() => {
    if (deadline.current == null) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((deadline.current! - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        clearInterval(t);
        finish();
      }
    }, 500);
    return () => clearInterval(t);
  }, [finish]);

  // "Marcada para revisar" se envía como "no estaba seguro": si aciertas una pregunta
  // marcada, no avanza en el repaso espaciado.
  const save = useCallback(async (qid: number, ids: number[], unsure: boolean) => {
    if (!ids.length) return;
    try {
      await api.answer(quiz.id, { question_id: qid, selected_option_ids: ids, unsure, time_ms: Date.now() - startedAt.current });
      startedAt.current = Date.now();
      setError("");
    } catch (e) {
      setError((e as Error).message);
      if ((e as Error).message.includes("tiempo")) navigate(`/quiz/${quiz.id}/result`, { replace: true });
    }
  }, [quiz.id, navigate]);

  const choose = useCallback((optId: number) => {
    if (!question) return;
    const cur = sel[question.id] ?? [];
    let next: number[];
    if (question.qtype === "multiple") {
      // Como en el examen: no se pueden elegir más alternativas de las pedidas.
      // Si ya están todas, la nueva reemplaza a la más antigua.
      next = cur.includes(optId) ? cur.filter((x) => x !== optId) : [...cur, optId].slice(-question.select_count);
    }
    else next = [optId];
    setSel({ ...sel, [question.id]: next });
    save(question.id, next, marked.has(question.id));
  }, [question, sel, save, marked]);

  const goTo = useCallback((j: number) => {
    if (j < 0 || j >= quiz.items.length) return;
    setIdx(j);
    setReviewing(false);
  }, [quiz.items.length]);

  const toggleMark = () => {
    if (!question) return;
    const n = new Set(marked);
    if (n.has(question.id)) n.delete(question.id); else n.add(question.id);
    setMarked(n);
    const ids = sel[question.id] ?? [];
    if (ids.length) save(question.id, ids, n.has(question.id));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (reviewing || !question || isTyping(e.target)) return;
      if (e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); goTo(idx + 1); return; }
      if (e.key === "ArrowLeft") { goTo(idx - 1); return; }
      const k = e.key.toUpperCase();
      const pos = /^[1-9]$/.test(k) ? Number(k) - 1 : KEYS.indexOf(k);
      if (pos >= 0 && pos < question.options.length) choose(question.options[pos].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reviewing, question, idx, goTo, choose]);

  const unanswered = quiz.items.filter((it) => it.question && !(sel[it.question.id]?.length)).length;
  const lowTime = left != null && left <= 300;
  const current = question ? sel[question.id] ?? [] : [];

  return (
    <div className="quiz-wrap stack" style={{ maxWidth: 860 }}>
      <div className="row spread small">
        <Link to={`/exams/${quiz.exam_id}`} title="El tiempo sigue corriendo">⏸ Salir (el tiempo sigue)</Link>
        <span className="muted">{quiz.exam_code} · Simulacro · {answeredCount}/{quiz.total} respondidas</span>
        {left != null ? (
          <span className={`badge ${lowTime ? "bad" : ""}`} style={{ fontSize: "1rem", padding: ".2rem .7rem" }}>⏱ {fmtTime(left)}</span>
        ) : <span className="badge gray">Sin límite de tiempo</span>}
      </div>

      {/* Navegador de preguntas */}
      <div className="card" style={{ padding: ".6rem" }}>
        <div className="row" style={{ gap: ".3rem" }}>
          {quiz.items.map((it, i) => {
            const qid = it.question?.id;
            const done = qid != null && (sel[qid]?.length ?? 0) > 0;
            const mk = qid != null && marked.has(qid);
            return (
              <button key={i} onClick={() => goTo(i)} title={mk ? "Marcada para revisar" : done ? "Respondida" : "Sin responder"}
                style={{
                  width: 34, height: 30, padding: 0, justifyContent: "center", fontSize: ".8rem",
                  background: done ? "var(--accent-soft)" : undefined,
                  borderColor: i === idx && !reviewing ? "var(--accent)" : mk ? "var(--warn)" : undefined,
                  borderWidth: i === idx && !reviewing || mk ? 2 : 1,
                  fontWeight: i === idx ? 700 : 400,
                }}>
                {i + 1}{mk ? "•" : ""}
              </button>
            );
          })}
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      {reviewing ? (
        <div className="card stack">
          <h2>Revisar antes de entregar</h2>
          <div className="row" style={{ gap: "1.5rem" }}>
            <div><div className="score-big" style={{ fontSize: "2rem" }}>{answeredCount}</div><div className="muted small">respondidas</div></div>
            <div><div className="score-big" style={{ fontSize: "2rem", color: unanswered ? "var(--bad)" : undefined }}>{unanswered}</div><div className="muted small">sin responder</div></div>
            <div><div className="score-big" style={{ fontSize: "2rem", color: marked.size ? "var(--warn)" : undefined }}>{marked.size}</div><div className="muted small">marcadas</div></div>
          </div>
          {unanswered > 0 && <div className="alert warn small">Las preguntas sin responder cuentan como incorrectas.</div>}
          {marked.size > 0 && (
            <div className="small">Marcadas: {quiz.items.map((it, i) => it.question && marked.has(it.question.id) ? (
              <button key={i} className="link" style={{ marginRight: ".5rem" }} onClick={() => goTo(i)}>#{i + 1}</button>) : null)}
            </div>
          )}
          <div className="row">
            <button onClick={() => setReviewing(false)}>← Volver a las preguntas</button>
            <button className="primary" disabled={finishing} onClick={finish}>Entregar simulacro</button>
          </div>
        </div>
      ) : !question ? (
        <div className="card muted">Esta pregunta fue eliminada. <button className="link" onClick={() => goTo(idx + 1)}>Siguiente</button></div>
      ) : (
        <div className="card stack">
          <div className="row spread">
            <span className="muted small">Pregunta {idx + 1} de {quiz.total}</span>
            <label className="row small" style={{ gap: ".35rem" }}>
              <input type="checkbox" checked={marked.has(question.id)} onChange={toggleMark} /> Marcar para revisar
            </label>
          </div>
          <div className="stem">{question.stem}</div>
          {question.qtype === "multiple" && <div className="badge">Elige {question.select_count}</div>}
          <div>
            {question.options.map((o, i) => (
              <button key={o.id} className={`opt ${current.includes(o.id) ? "selected" : ""}`} onClick={() => choose(o.id)}>
                <span className="key">{KEYS[i]}</span>
                <span>{o.text}</span>
              </button>
            ))}
          </div>
          <div className="row spread">
            <button disabled={idx === 0} onClick={() => goTo(idx - 1)}>← Anterior</button>
            {idx < quiz.total - 1 ? (
              <button className="primary" onClick={() => goTo(idx + 1)}>Siguiente → <span className="kbd">Enter</span></button>
            ) : (
              <button className="primary" onClick={() => setReviewing(true)}>Revisar y entregar</button>
            )}
          </div>
        </div>
      )}

      <div className="row spread small muted">
        <span>Sin feedback hasta entregar. Puedes cambiar respuestas. Atajos: A–J o 1–9 eligen, Enter/→ siguiente, ← anterior.</span>
        {!reviewing && <button className="link" onClick={() => setReviewing(true)}>Revisar y entregar</button>}
      </div>
    </div>
  );
}
