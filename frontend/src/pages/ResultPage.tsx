import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, MODE_LABEL, type QuizDetail, type QuizItem, type QuizSummary } from "../api";
import TopBar, { Page } from "../components/TopBar";
import YesNoTable, { toYesNo, yesNoHits } from "../components/YesNoTable";

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const tone = (p: number) => (p >= 80 ? "primary" : p >= 60 ? "secondary" : "error");

function fmtDuration(from: string, to: string | null) {
  if (!to) return null;
  const sec = Math.max(0, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 1000));
  if (sec === 0) return null;
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h} h ${m} min` : `${m} min ${s} s`;
}

function fmtWhen(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const time = d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
  return d.toDateString() === today.toDateString() ? `Hoy, ${time}` : `${d.toLocaleDateString("es-CL")}, ${time}`;
}

type Filter = "failed" | "all" | "flagged";

function ReviewCard({ it, failed }: { it: QuizItem; failed: boolean }) {
  const q = it.question!;
  const correctIds = it.solution?.correct_option_ids ?? it.answer?.correct_option_ids ?? [];
  const mine = q.options.filter((o) => it.answer?.selected_option_ids.includes(o.id)).map((o) => o.text);
  const right = q.options.filter((o) => correctIds.includes(o.id)).map((o) => o.text);
  const explanation = it.solution?.explanation ?? it.answer?.explanation;
  const marked = !!it.answer?.unsure;
  const yesNo = q.qtype === "yes_no";
  const partial = yesNo && failed ? ` · ${yesNoHits(it)} de ${q.options.length}` : "";

  let chip;
  if (!it.answer) chip = <span className="badge warn">Sin responder</span>;
  else if (!it.answer.is_correct) chip = <span className="badge bad">{marked ? "Marcada · Fallada" : "Fallada"}{partial}</span>;
  else if (marked) chip = <span className="badge warn">Marcada · Correcta</span>;
  else chip = <span className="badge solid">Correcta</span>;

  return (
    <article className="card">
      <div className="row spread tight">
        <span className="mono-sm muted">Pregunta {String(it.index + 1).padStart(2, "0")} · {q.topic_name ?? "Sin tópico"}</span>
        {chip}
      </div>
      <h3 className="review-q" style={{ marginTop: "var(--g-md)" }}>{q.stem}</h3>
      {yesNo ? (
        <div style={{ marginTop: "var(--g-md)" }}>
          <YesNoTable options={q.options} value={toYesNo(it.answer)} correctIds={correctIds}
            notes={it.solution?.option_notes ?? it.answer?.option_notes} />
        </div>
      ) : failed ? (
        <div className="grid-2" style={{ gap: "var(--g-md)", marginTop: "var(--g-md)" }}>
          <div className="answer-box bad">
            <span className="label">Tu respuesta</span>
            <span>{mine.length ? mine.join(" · ") : "Sin responder"}</span>
          </div>
          <div className="answer-box ok">
            <span className="label">Respuesta correcta</span>
            <span>{right.join(" · ")}</span>
          </div>
        </div>
      ) : (
        <p className="small text-primary" style={{ margin: "var(--g-md) 0 0" }}>Tu respuesta: {mine.join(" · ")}</p>
      )}
      {failed && explanation && (
        <p className="small muted pre prose" style={{ margin: "var(--g-md) 0 0" }}>Nota de repaso: {explanation}</p>
      )}
      <div className="small" style={{ marginTop: "var(--g-md)" }}><Link to={`/questions/${q.id}/edit`}>Editar pregunta</Link></div>
    </article>
  );
}

export default function ResultPage() {
  const quizId = Number(useParams().quizId);
  const [summary, setSummary] = useState<QuizSummary | null>(null);
  const [detail, setDetail] = useState<QuizDetail | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("failed");
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.summary(quizId), api.quiz(quizId)])
      .then(([s, d]) => { setSummary(s); setDetail(d); })
      .catch((e) => setError(e.message));
  }, [quizId]);

  const bar = (
    <TopBar
      back={summary ? { to: `/exams/${summary.exam_id}`, label: `Volver a ${summary.exam_code}` } : { to: "/", label: "Volver a Mis exámenes" }}
      center={summary && (
        <>
          <span className="badge code">{summary.exam_code}</span>
          <span className="small muted hide-sm">{MODE_LABEL[summary.mode] ?? summary.mode} · {fmtWhen(summary.finished_at ?? summary.started_at)}</span>
        </>
      )}
    />
  );

  if (error) return <Page bar={bar}><div className="alert">{error}</div></Page>;
  if (!summary || !detail) return <Page bar={bar}><p className="muted">Cargando…</p></Page>;

  const score = summary.score ?? 0;
  const isExam = summary.mode === "exam";
  const shown = detail.items.filter((it) => it.question && (it.answer || isExam));
  const wrong = shown.filter((it) => !it.answer?.is_correct);
  const flagged = shown.filter((it) => it.answer?.unsure);
  const unsureRight = flagged.filter((it) => it.answer?.is_correct);
  const list = filter === "failed" ? wrong : filter === "flagged" ? flagged : shown;
  const duration = fmtDuration(summary.started_at, summary.finished_at);

  const startQuiz = async (mode: "exam" | "review") => {
    setError("");
    try {
      const q = mode === "exam"
        ? await api.createQuiz({ exam_id: summary.exam_id, mode, topic_ids: [], count: summary.total, only_flagged: false, duration_minutes: summary.duration_minutes })
        : await api.createQuiz({ exam_id: summary.exam_id, mode, topic_ids: [], count: wrong.length, only_flagged: false });
      navigate(`/quiz/${q.id}`);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <Page bar={bar}>
      <div className="stack-section">
        <section aria-labelledby="result-score-heading" className="card lg row spread" style={{ gap: "var(--g-xl)" }}>
          <div className="stack" style={{ gap: "var(--g-sm)" }}>
            {isExam && summary.scaled_score != null ? (
              <>
                <div className="row tight">
                  <span role="status" className={`badge ${summary.passed ? "ok" : "bad"}`}>{summary.passed ? "Aprobado" : "No aprobado"}</span>
                  <span className="small muted num">Mínimo requerido: {summary.passing_score} / {summary.max_score}</span>
                </div>
                <div className="row baseline" style={{ marginTop: "var(--g-sm)" }}>
                  <h1 id="result-score-heading" className="score-big" style={{ margin: 0 }}>{summary.scaled_score} / {summary.max_score}</h1>
                  <span className={`mono ${summary.passed ? "text-primary" : "text-error"}`}>{summary.correct_count} de {summary.total} correctas</span>
                </div>
                <p className="muted num" style={{ margin: "var(--g-sm) 0 0" }}>
                  {duration && <>Duración total: {duration} · </>}
                  {summary.points_possible != null && <>{fmt(summary.points_earned ?? 0)} de {summary.points_possible} puntos ({Math.round(score)}%)</>}
                  {summary.answered < summary.total && ` · ${summary.total - summary.answered} sin responder`}
                  {wrong.length > 0 && <> · {wrong.length} {wrong.length === 1 ? "pregunta pasa" : "preguntas pasan"} a tu cola de repaso adaptativo.</>}
                </p>
                <p className="small muted" style={{ margin: "var(--g-xs) 0 0", maxWidth: 560 }}>
                  {summary.points_possible != null && summary.points_possible > summary.total && "En las de \u201celige N\u201d cada alternativa correcta suma un punto, y en las Sí/No, cada afirmación. "}
                  Estimación proporcional: el examen real usa una escala propia del proveedor.
                </p>
              </>
            ) : (
              <>
                <div className="row tight">
                  <span className="badge gray">{MODE_LABEL[summary.mode] ?? summary.mode}</span>
                  {duration && <span className="small muted num">Duración: {duration}</span>}
                </div>
                <div className="row baseline" style={{ marginTop: "var(--g-sm)" }}>
                  <h1 id="result-score-heading" className={`score-big text-${tone(score)}`} style={{ margin: 0 }}>{score}%</h1>
                  <span className="mono muted">{summary.correct_count} de {summary.answered} correctas</span>
                </div>
                {summary.answered < summary.total && <p className="muted" style={{ margin: 0 }}>{summary.total - summary.answered} sin responder</p>}
              </>
            )}
          </div>
          <div className="row tight">
            {isExam
              ? <button onClick={() => startQuiz("exam")}>Nuevo simulacro</button>
              : <Link to={`/exams/${summary.exam_id}`} className="btn">Otra práctica</Link>}
            {wrong.length > 0 && (
              <button className="primary wide" onClick={() => startQuiz("review")}>
                Repasar {wrong.length} {wrong.length === 1 ? "fallada" : "falladas"}
              </button>
            )}
          </div>
        </section>

        {summary.by_topic.length > 0 && (
          <section aria-labelledby="domains-heading" className="card stack">
            <div className="row baseline spread">
              <h2 id="domains-heading" style={{ margin: 0 }}>Rendimiento por dominio</h2>
              <Link to={`/exams/${summary.exam_id}?tab=readiness`} className="small">Ver preparación</Link>
            </div>
            <div className="grid-3">
              {summary.by_topic.map((t) => (
                <div key={t.topic_id ?? 0} className="domain">
                  <div className="row baseline spread tight" style={{ flexWrap: "nowrap" }}>
                    <span style={{ fontWeight: 600 }}>{t.topic_name}</span>
                    <span className={`mono text-${tone(t.percent)}`}>{Math.round(t.percent)}%</span>
                  </div>
                  <div className="bar"><div style={{ width: `${t.percent}%`, background: `var(--${tone(t.percent)})` }} /></div>
                  <span className="small muted num">{fmt(t.correct)} de {fmt(t.total)} {isExam ? "puntos" : "correctas"}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {error && <div className="alert">{error}</div>}

        <section aria-labelledby="review-heading">
          <h2 id="review-heading">Revisión de preguntas</h2>
          <div role="tablist" aria-label="Filtros de revisión" className="tabs" style={{ marginBottom: "var(--g-lg)" }}>
            {([["failed", `Falladas (${wrong.length})`], ["all", `Todas (${shown.length})`], ["flagged", `Marcadas (${flagged.length})`]] as const).map(([k, label]) => (
              <button key={k} role="tab" aria-selected={filter === k} className={filter === k ? "active" : ""} onClick={() => setFilter(k)}>{label}</button>
            ))}
          </div>
          <div role="tabpanel" className="stack" style={{ gap: "var(--g-md)" }}>
            {list.length === 0 ? (
              <div className="card muted">
                {filter === "failed" ? "¡Sin falladas! Respondiste todo correctamente." : filter === "flagged" ? "No marcaste preguntas como dudosas." : "No hay preguntas para mostrar."}
              </div>
            ) : list.map((it) => <ReviewCard key={it.index} it={it} failed={!it.answer?.is_correct} />)}
          </div>
          {unsureRight.length > 0 && filter !== "flagged" && (
            <p className="small muted" style={{ marginTop: "var(--g-lg)" }}>
              Acertaste {unsureRight.length} sin estar seguro: siguen en la misma caja de repaso hasta que las aciertes con seguridad.
            </p>
          )}
        </section>

        <div className="row tight">
          <Link to={`/exams/${summary.exam_id}`} className="btn">Volver a estudiar</Link>
          <Link to={`/exams/${summary.exam_id}?tab=history`} className="btn">Historial</Link>
        </div>
      </div>
    </Page>
  );
}
