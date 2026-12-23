import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, type QuizDetail } from "../api";
import TopBar, { Icon } from "./TopBar";
import YesNoTable, { fromYesNo, toYesNo, yesNoKey, type YesNo } from "./YesNoTable";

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
  // Preguntas Sí/No: respuesta por afirmación
  const [yn, setYn] = useState<Record<number, YesNo>>(() => {
    const m: Record<number, YesNo> = {};
    for (const it of quiz.items) if (it.question?.qtype === "yes_no" && it.answer) m[it.question.id] = toYesNo(it.answer);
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
  // Una Sí/No cuenta como respondida cuando todas sus afirmaciones tienen respuesta.
  const isDone = (q: QuizDetail["items"][number]["question"]) => !!q && (q.qtype === "yes_no"
    ? q.options.every((o) => yn[q.id]?.[o.id] !== undefined)
    : (sel[q.id]?.length ?? 0) > 0);
  const answeredCount = quiz.items.filter((it) => isDone(it.question)).length;
  // Los guardados van de a uno y en orden: varias respuestas seguidas no se pisan entre sí.
  const queue = useRef<Promise<void>>(Promise.resolve());

  const finish = useCallback(async () => {
    if (finishing) return;
    setFinishing(true);
    try {
      await queue.current;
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
  const save = useCallback((qid: number, ids: number[], unsure: boolean, noIds: number[] = []) => {
    if (!ids.length && !noIds.length) return;
    const time_ms = Date.now() - startedAt.current;
    startedAt.current = Date.now();
    queue.current = queue.current.then(async () => {
      try {
        await api.answer(quiz.id, { question_id: qid, selected_option_ids: ids, no_option_ids: noIds, unsure, time_ms });
        setError("");
      } catch (e) {
        setError((e as Error).message);
        if ((e as Error).message.includes("tiempo")) navigate(`/quiz/${quiz.id}/result`, { replace: true });
      }
    });
  }, [quiz.id, navigate]);

  const saveYesNo = useCallback((qid: number, v: YesNo, unsure: boolean) => {
    const a = fromYesNo(v);
    save(qid, a.selected_option_ids, unsure, a.no_option_ids);
  }, [save]);

  const answerYesNo = useCallback((v: YesNo) => {
    if (!question) return;
    setYn((all) => ({ ...all, [question.id]: v }));
    saveYesNo(question.id, v, marked.has(question.id));
  }, [question, saveYesNo, marked]);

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
    if (question.qtype === "yes_no") { saveYesNo(question.id, yn[question.id] ?? {}, n.has(question.id)); return; }
    const ids = sel[question.id] ?? [];
    if (ids.length) save(question.id, ids, n.has(question.id));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (reviewing || !question || isTyping(e.target)) return;
      if (e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); goTo(idx + 1); return; }
      if (e.key === "ArrowLeft") { goTo(idx - 1); return; }
      if (question.qtype === "yes_no") {
        const v = yesNoKey(e.key, question.options, yn[question.id] ?? {});
        if (v) answerYesNo(v);
        return;
      }
      const k = e.key.toUpperCase();
      const pos = /^[1-9]$/.test(k) ? Number(k) - 1 : KEYS.indexOf(k);
      if (pos >= 0 && pos < question.options.length) choose(question.options[pos].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reviewing, question, idx, goTo, choose, yn, answerYesNo]);

  const unanswered = quiz.items.filter((it) => it.question && !isDone(it.question)).length;
  const lowTime = left != null && left <= 300;
  const current = question ? sel[question.id] ?? [] : [];

  const bar = (
    <TopBar
      back={{ to: `/exams/${quiz.exam_id}`, label: "Salir del simulacro" }}
      center={<>
        <span className="badge code">{quiz.exam_code}</span>
        <span className="hide-sm" style={{ fontWeight: 600 }}>Simulacro de examen</span>
      </>}
      right={<>
        {left != null ? (
          <span className={`timer ${lowTime ? "low" : ""}`} role="timer" aria-label="Tiempo restante">
            <Icon name="timer" /><span className="mono">{fmtTime(left)}</span>
          </span>
        ) : <span className="badge gray hide-sm">Sin límite de tiempo</span>}
        <button className="primary" disabled={finishing} onClick={() => setReviewing(true)}>Finalizar y corregir</button>
      </>}
      progress={(answeredCount / quiz.total) * 100}
    />
  );

  return (
    <>
      {bar}
      <main className="container">
        <div className="exam-layout">
          <div className="main stack">
            {error && <div className="alert">{error}</div>}

            {reviewing ? (
              <section className="card lg stack enter" aria-labelledby="review-title">
                <h2 id="review-title" style={{ margin: 0 }}>Revisar antes de entregar</h2>
                <div className="grid-4" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                  <div className="stat ok"><span className="label">Respondidas</span><span className="value">{answeredCount}</span></div>
                  <div className={`stat ${unanswered ? "bad" : ""}`}><span className="label">Sin responder</span><span className="value">{unanswered}</span></div>
                  <div className={`stat ${marked.size ? "warn" : ""}`}><span className="label">Marcadas</span><span className="value">{marked.size}</span></div>
                </div>
                {unanswered > 0 && <div className="alert warn small">Las preguntas o afirmaciones sin responder no suman puntos.</div>}
                {marked.size > 0 && (
                  <div className="small">Marcadas para revisar:{" "}
                    {quiz.items.map((it, i) => it.question && marked.has(it.question.id) ? (
                      <button key={i} className="link mono-sm" style={{ marginRight: "var(--g-sm)" }} onClick={() => goTo(i)}>#{i + 1}</button>) : null)}
                  </div>
                )}
                <div className="qcard-foot">
                  <button onClick={() => setReviewing(false)}><Icon name="chevron_left" />Volver a las preguntas</button>
                  <button className="primary wide" disabled={finishing} onClick={finish}>Entregar simulacro</button>
                </div>
              </section>
            ) : !question ? (
              <div className="card muted">Esta pregunta fue eliminada. <button className="link" onClick={() => goTo(idx + 1)}>Siguiente</button></div>
            ) : (
              <section aria-labelledby="question-title" className="card lg qcard">
                <div className="qcard-head">
                  <div className="row tight">
                    <span className="mono text-primary">Pregunta {idx + 1} de {quiz.total}</span>
                    {question.topic_name && <span className="small muted">· {question.topic_name}</span>}
                  </div>
                  <button type="button" className="toggle sm" aria-pressed={marked.has(question.id)} onClick={toggleMark}>
                    <Icon name="flag" />{marked.has(question.id) ? "Marcada para revisar" : "Marcar para revisar"}
                  </button>
                </div>

                <div className="stack" style={{ gap: "var(--g-sm)" }}>
                  <h1 id="question-title" className="stem" style={{ margin: 0 }}>{question.stem}</h1>
                  {question.qtype === "multiple" && <div><span className="badge">Elige {question.select_count}</span></div>}
                </div>

                {question.qtype === "yes_no" ? (
                  <YesNoTable options={question.options} value={yn[question.id] ?? {}} onChange={answerYesNo} />
                ) : <div role={question.qtype === "multiple" ? "group" : "radiogroup"} aria-label="Opciones de respuesta" className="options">
                  {question.options.map((o, i) => {
                    const on = current.includes(o.id);
                    return (
                      <button key={o.id} type="button" role={question.qtype === "multiple" ? "checkbox" : "radio"} aria-checked={on}
                        className={`opt ${on ? "selected" : ""}`} onClick={() => choose(o.id)}>
                        <span className="key">{KEYS[i]}</span>
                        <span className="opt-text">{o.text}</span>
                      </button>
                    );
                  })}
                </div>}

                <footer className="qcard-foot">
                  <button disabled={idx === 0} onClick={() => goTo(idx - 1)}><Icon name="chevron_left" />Anterior</button>
                  {idx < quiz.total - 1 ? (
                    <button className="primary wide" onClick={() => goTo(idx + 1)}>Siguiente pregunta<Icon name="chevron_right" /></button>
                  ) : (
                    <button className="primary wide" onClick={() => setReviewing(true)}>Revisar y entregar</button>
                  )}
                </footer>
              </section>
            )}

            <p className="small muted" style={{ margin: "var(--g-lg) 0 0" }}>
              Sin feedback hasta entregar. Puedes cambiar respuestas. Atajos: A–J o 1–9 eligen{question?.qtype === "yes_no" && " (en Sí/No: S o N responden la siguiente afirmación, 1–9 cambian una)"}, Enter/→ siguiente, ← anterior.
            </p>
          </div>

          <aside aria-label="Navegador de preguntas" className="rail card stack">
            <div className="row baseline spread">
              <h3 style={{ margin: 0 }}>Mapa del examen</h3>
              <span className="mono-sm muted">{reviewing ? "Revisión" : `${idx + 1} / ${quiz.total}`}</span>
            </div>
            <div className="qmap">
              {quiz.items.map((it, i) => {
                const qid = it.question?.id;
                const done = isDone(it.question);
                const mk = qid != null && marked.has(qid);
                const cur = i === idx && !reviewing;
                const state = mk ? "Marcada para revisar" : done ? "Respondida" : "Sin responder";
                return (
                  <button key={i} onClick={() => goTo(i)} title={state} aria-label={`Pregunta ${i + 1}: ${state}`}
                    aria-current={cur ? "step" : undefined}
                    className={cur ? "current" : mk ? "marked" : done ? "done" : ""}>
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="legend">
              <div><span className="row tight"><span className="swatch done" /><span className="small muted">Respondidas</span></span><span className="mono-sm">{answeredCount}</span></div>
              <div><span className="row tight"><span className="swatch marked" /><span className="small muted">Marcadas para revisar</span></span><span className="mono-sm">{marked.size}</span></div>
              <div><span className="row tight"><span className="swatch" /><span className="small muted">Sin responder</span></span><span className="mono-sm">{unanswered}</span></div>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
