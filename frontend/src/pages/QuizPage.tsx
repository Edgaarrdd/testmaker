import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, MODE_LABEL, type QuizDetail } from "../api";
import ExamRunner from "../components/ExamRunner";

const KEYS = "ABCDEFGHIJ";

// Solo se ignoran los atajos mientras se escribe; una casilla marcada no debe bloquearlos.
const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement ||
  (t instanceof HTMLInputElement && t.type !== "checkbox" && t.type !== "radio");

export default function QuizPage() {
  const quizId = Number(useParams().quizId);
  const [quiz, setQuiz] = useState<QuizDetail | null>(null);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [unsure, setUnsure] = useState(false);
  const [error, setError] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const startedAt = useRef(Date.now());
  const navigate = useNavigate();

  useEffect(() => {
    api.quiz(quizId).then((q) => {
      if (q.status === "finished") { navigate(`/quiz/${q.id}/result`, { replace: true }); return; }
      setQuiz(q);
      const firstOpen = q.items.findIndex((it) => it.question && !it.answer);
      setIdx(firstOpen === -1 ? q.items.length - 1 : firstOpen);
    }).catch((e) => setError(e.message));
  }, [quizId, navigate]);

  const item = quiz?.items[idx];
  const question = item?.question ?? null;
  const answer = item?.answer ?? null;

  // Cambiar de pregunta limpia la selección en el mismo paso (sin esperar a un efecto),
  // para que una tecla presionada justo después no se pierda.
  const goTo = useCallback((j: number) => {
    setIdx(j);
    setSelected(new Set());
    setUnsure(false);
    setNoteOpen(false);
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    setNote(item?.question?.notes ?? "");
  }, [idx, quiz?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = useCallback((optId: number) => {
    if (!question || answer) return;
    if (question.qtype === "multiple") {
      const n = new Set(selected);
      if (n.has(optId)) n.delete(optId); else n.add(optId);
      setSelected(n);
    } else {
      setSelected(new Set([optId]));
    }
  }, [question, answer, selected]);

  const submit = useCallback(async () => {
    if (!quiz || !question || answer || selected.size === 0) return;
    try {
      const fb = await api.answer(quiz.id, {
        question_id: question.id, selected_option_ids: [...selected], unsure,
        time_ms: Date.now() - startedAt.current,
      });
      setQuiz({
        ...quiz,
        answered: quiz.answered + 1,
        correct_count: quiz.correct_count + (fb.is_correct ? 1 : 0),
        items: quiz.items.map((it, i) => (i === idx ? { ...it, answer: fb } : it)),
      });
    } catch (e) {
      setError((e as Error).message);
    }
  }, [quiz, question, answer, selected, unsure, idx]);

  const nextOpen = useCallback(() => {
    if (!quiz) return -1;
    for (let k = 1; k <= quiz.items.length; k++) {
      const j = (idx + k) % quiz.items.length;
      if (quiz.items[j].question && !quiz.items[j].answer) return j;
    }
    return -1;
  }, [quiz, idx]);

  const finish = useCallback(async () => {
    await api.finishQuiz(quizId);
    navigate(`/quiz/${quizId}/result`);
  }, [quizId, navigate]);

  const goNext = useCallback(() => {
    const j = nextOpen();
    if (j === -1) finish(); else goTo(j);
  }, [nextOpen, finish, goTo]);

  // Atajos: A-J / 1-9 eligen alternativa, Enter responde o avanza.
  useEffect(() => {
    if (quiz?.mode === "exam") return; // el simulacro maneja su propio teclado
    const onKey = (e: KeyboardEvent) => {
      if (noteOpen || isTyping(e.target)) return;
      if (!question) return;
      if (e.key === "Enter") { e.preventDefault(); if (answer) goNext(); else submit(); return; }
      const k = e.key.toUpperCase();
      const pos = /^[1-9]$/.test(k) ? Number(k) - 1 : KEYS.indexOf(k);
      if (pos >= 0 && pos < question.options.length) choose(question.options[pos].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question, answer, choose, submit, goNext, noteOpen, quiz?.mode]);

  const toggleFlag = async () => {
    if (!quiz || !question) return;
    const upd = await api.patchQuestion(question.id, { flagged: !question.flagged });
    setQuiz({ ...quiz, items: quiz.items.map((it, i) => (i === idx && it.question ? { ...it, question: { ...it.question, flagged: upd.flagged } } : it)) });
  };

  const saveNote = async () => {
    if (!quiz || !question) return;
    await api.patchQuestion(question.id, { notes: note || null });
    setQuiz({ ...quiz, items: quiz.items.map((it, i) => (i === idx && it.question ? { ...it, question: { ...it.question, notes: note || null } } : it)) });
    setNoteOpen(false);
  };

  if (error) return <div className="alert">{error}</div>;
  if (!quiz || !item) return <p className="muted">Cargando…</p>;
  if (quiz.mode === "exam") return <ExamRunner initial={quiz} />;

  const allDone = quiz.items.every((it) => !it.question || it.answer);
  const pct = (quiz.answered / quiz.total) * 100;

  return (
    <div className="quiz-wrap stack">
      <div className="row spread small">
        <Link to={`/exams/${quiz.exam_id}`}>⏸ Pausar y salir</Link>
        <span className="muted">
          {quiz.exam_code} · {MODE_LABEL[quiz.mode] ?? quiz.mode} · Pregunta {idx + 1} de {quiz.total} · {quiz.correct_count}/{quiz.answered} correctas
        </span>
      </div>
      <div className="progress"><div style={{ width: `${pct}%` }} /></div>

      {!question ? (
        <div className="card muted">Esta pregunta fue eliminada. <button className="link" onClick={goNext}>Siguiente</button></div>
      ) : (
        <div className="card stack">
          <div className="row spread">
            <span className="muted small">{question.topic_name ?? "Sin tópico"}</span>
            <div className="row" style={{ gap: ".4rem" }}>
              <button className="link" onClick={() => setNoteOpen(!noteOpen)} title="Notas">📝{question.notes ? " nota" : ""}</button>
              <button className="link" onClick={toggleFlag} title="Marcar para revisar" style={{ opacity: question.flagged ? 1 : 0.3 }}>🚩</button>
            </div>
          </div>
          <div className="stem">{question.stem}</div>
          {question.qtype === "multiple" && (
            <div className="badge">Elige {question.select_count}</div>
          )}
          <div>
            {question.options.map((o, i) => {
              let cls = "opt";
              if (answer) {
                if (answer.correct_option_ids.includes(o.id)) cls += " correct";
                else if (answer.selected_option_ids.includes(o.id)) cls += " wrong";
              } else if (selected.has(o.id)) cls += " selected";
              return (
                <button key={o.id} className={cls} disabled={!!answer} onClick={() => choose(o.id)}>
                  <span className="key">{KEYS[i]}</span>
                  <span>{o.text}</span>
                </button>
              );
            })}
          </div>

          {noteOpen && (
            <div className="stack">
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tu nota sobre esta pregunta…" />
              <div className="row"><button onClick={saveNote}>Guardar nota</button><button onClick={() => setNoteOpen(false)}>Cerrar</button></div>
            </div>
          )}

          {answer ? (
            <div className={`feedback ${answer.is_correct ? "" : "bad"}`}>
              <b>{answer.is_correct ? (answer.unsure ? "✓ Correcto (marcaste que no estabas seguro)" : "✓ Correcto") : "✕ Incorrecto"}</b>
              {answer.explanation && <div className="pre" style={{ marginTop: ".4rem" }}>{answer.explanation}</div>}
            </div>
          ) : (
            <label className="row small" style={{ gap: ".4rem" }}>
              <input type="checkbox" checked={unsure} onChange={(e) => setUnsure(e.target.checked)} />
              No estoy seguro
            </label>
          )}

          <div className="row spread">
            <div className="row">
              <button disabled={idx === 0} onClick={() => goTo(idx - 1)}>← Anterior</button>
              {!answer && <button disabled={idx >= quiz.total - 1} onClick={() => goTo(idx + 1)}>Saltar →</button>}
            </div>
            {answer ? (
              <button className="primary" onClick={goNext}>{allDone ? "Ver resultados" : "Siguiente"} <span className="kbd">Enter</span></button>
            ) : (
              <button className="primary" disabled={selected.size === 0} onClick={submit}>Responder <span className="kbd">Enter</span></button>
            )}
          </div>
        </div>
      )}

      <div className="row spread small muted">
        <span>Atajos: A–{KEYS[Math.max(0, (question?.options.length ?? 1) - 1)]} o 1–9 para elegir, Enter para responder/seguir.</span>
        {!allDone && quiz.answered > 0 && (
          <button className="link" onClick={() => { if (confirm("¿Terminar ahora? Solo cuentan las preguntas respondidas.")) finish(); }}>
            Terminar ahora
          </button>
        )}
      </div>
    </div>
  );
}
