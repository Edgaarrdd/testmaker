import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, type Exam, type ReviewSummary } from "../api";
import ExamForm from "../components/ExamForm";
import TopBar, { Icon, Page } from "../components/TopBar";

export function daysUntil(date: string | null): number | null {
  if (!date) return null;
  const target = new Date(date + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

const fmtDate = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("es-CL");

/** Insignia de estado: aprobado, días que faltan o fecha pasada. */
export function DaysBadge({ exam }: { exam: Exam }) {
  if (exam.passed_on) return <span className="badge ok"><Icon name="workspace_premium" />Aprobado</span>;
  const days = daysUntil(exam.target_date);
  if (days === null) return null;
  if (days < 0) return <span className="badge gray">Fecha objetivo pasada</span>;
  if (days === 0) return <span className="badge warn">¡Es hoy!</span>;
  const label = days === 1 ? "Falta 1 día" : `Faltan ${days} días`;
  return <span className={`badge ${days <= 7 ? "warn" : "gray"}`}>{label}</span>;
}

/** El próximo examen por rendir: el de fecha objetivo más cercana que aún no se aprueba. */
function pickFeatured(exams: Exam[]): Exam | null {
  const pending = exams.filter((e) => !e.passed_on);
  const upcoming = pending
    .filter((e) => (daysUntil(e.target_date) ?? -1) >= 0)
    .sort((a, b) => a.target_date!.localeCompare(b.target_date!));
  return upcoming[0] ?? pending[0] ?? null;
}

function Featured({ exam }: { exam: Exam }) {
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [lastMock, setLastMock] = useState<number | null>(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.reviewSummary(exam.id, [], false).then(setSummary).catch(() => setSummary(null));
    api.quizzes(exam.id).then((s) => {
      const done = s.filter((x) => x.mode === "exam" && x.status === "finished" && x.scaled_score != null);
      setLastMock(done.length ? done[0].scaled_score : null);
    }).catch(() => {});
  }, [exam.id]);

  const start = async (mode: "review" | "exam") => {
    setError("");
    try {
      const q = mode === "exam"
        ? await api.createQuiz({ exam_id: exam.id, mode, topic_ids: [], count: exam.question_count || 40, only_flagged: false, duration_minutes: exam.duration_minutes || 45 })
        : await api.createQuiz({ exam_id: exam.id, mode, topic_ids: [], count: 10, only_flagged: false });
      navigate(`/quiz/${q.id}`);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const reviewCount = summary ? Math.min(10, summary.available) : 0;
  const hasQuestions = exam.total_questions > 0;

  return (
    <section aria-labelledby="featured-exam-heading" className="card lg stack enter">
      <div className="row spread">
        <div className="row tight">
          <span className="badge code">{exam.code}</span>
          <DaysBadge exam={exam} />
          <span className="small muted">
            {exam.provider ? `${exam.provider} · ` : ""}Aprobación {exam.passing_score}/{exam.max_score}
          </span>
        </div>
        {lastMock != null && <span className="mono-sm muted">Último simulacro: {lastMock} / {exam.max_score}</span>}
      </div>

      <div className="row spread" style={{ alignItems: "flex-end", gap: "var(--g-xl)" }}>
        <div style={{ maxWidth: 672 }}>
          <h1 id="featured-exam-heading" style={{ marginBottom: "var(--g-xs)" }}>
            <Link to={`/exams/${exam.id}`} style={{ color: "inherit" }}>{exam.name}</Link>
          </h1>
          <p className="muted num" style={{ margin: 0 }}>
            {hasQuestions ? (
              <>
                {exam.total_questions} preguntas en tu banco · {exam.total_sessions} {exam.total_sessions === 1 ? "sesión completada" : "sesiones completadas"}.
                {summary && summary.available > 0 && " Tienes preguntas listas para el repaso adaptativo."}
                {summary && summary.available === 0 && " Estás al día con el repaso adaptativo."}
              </>
            ) : "Todavía no hay preguntas en el banco. Importa un archivo para empezar."}
          </p>
        </div>
        <div className="row tight">
          {hasQuestions ? (
            <>
              <button disabled={!reviewCount} onClick={() => start("review")}>
                {reviewCount ? `Repasar ${reviewCount} preguntas` : "Repaso al día"}
              </button>
              <button className="primary wide" onClick={() => start("exam")}>Iniciar simulacro</button>
            </>
          ) : (
            <Link to={`/exams/${exam.id}?tab=import`} className="btn primary">Importar preguntas</Link>
          )}
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      {summary && hasQuestions && (
        <div className="grid-4 divider-top" style={{ paddingTop: "var(--g-lg)" }}>
          <div className="stat bad" title="Las fallaste la última vez (o acertaste sin estar seguro)."><span className="label">Falladas</span><span className="value">{summary.failed}</span></div>
          <div className="stat warn" title="Las acertaste antes y ya llegó su fecha de repaso."><span className="label">Toca repasar</span><span className="value">{summary.due}</span></div>
          <div className="stat" title="Nunca las has respondido."><span className="label">Nuevas</span><span className="value">{summary.new}</span></div>
          <div className="stat ok" title="Las acertaste; vuelven cuando les toque."><span className="label">Postergadas</span><span className="value">{summary.later}</span></div>
        </div>
      )}
    </section>
  );
}

function ExamCard({ exam, readiness }: { exam: Exam; readiness: number | null | undefined }) {
  let status: React.ReactNode;
  if (exam.passed_on) {
    status = <span className="mono-sm text-primary">Aprobado el {fmtDate(exam.passed_on)}{exam.passed_score != null && ` · ${exam.passed_score}`}</span>;
  } else if (exam.total_questions === 0) {
    status = <span className="mono-sm muted">Sin preguntas aún</span>;
  } else if (readiness != null) {
    status = <span className={`mono-sm ${readiness >= 80 ? "text-primary" : readiness >= 60 ? "text-secondary" : "text-error"}`}>{Math.round(readiness)}% de preparación</span>;
  } else {
    status = <span className="mono-sm muted">{exam.total_sessions ? "Preparación sin calcular" : "Sin sesiones aún"}</span>;
  }

  return (
    <article className="card card-col">
      <div className="stack" style={{ gap: "var(--g-md)" }}>
        <div className="row spread tight">
          <div className="row tight">
            <span className="badge code">{exam.code}</span>
            {exam.provider && <span className="small muted">{exam.provider}</span>}
          </div>
          <DaysBadge exam={exam} />
        </div>
        <header>
          <h3 style={{ fontSize: 18, lineHeight: "26px", marginBottom: "var(--g-xs)" }}>
            <Link to={`/exams/${exam.id}`} style={{ color: "inherit" }}>{exam.name}</Link>
          </h3>
          <p className="small muted num" style={{ margin: 0 }}>
            {exam.total_questions} preguntas · {exam.total_sessions} {exam.total_sessions === 1 ? "sesión" : "sesiones"}
            {!exam.passed_on && exam.real_attempts > 0 && ` · ${exam.real_attempts} ${exam.real_attempts === 1 ? "intento real" : "intentos reales"}`}
          </p>
        </header>
      </div>
      <footer className="card-foot">
        {status}
        <div className="row tight">
          <Link to={`/exams/${exam.id}?tab=import`} className="btn sm">Importar</Link>
          <Link to={`/exams/${exam.id}`} className="btn sm primary">Estudiar</Link>
        </div>
      </footer>
    </article>
  );
}

export default function ExamsPage() {
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [readiness, setReadiness] = useState<Record<number, number | null>>({});
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [importTo, setImportTo] = useState<number | "">("");
  const importRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.exams().then((list) => {
      setExams(list);
      const f = pickFeatured(list) ?? list[0];
      if (f) setImportTo(f.id);
      list.filter((e) => e.total_questions > 0 && !e.passed_on).forEach((e) => {
        api.readiness(e.id).then((r) => setReadiness((m) => ({ ...m, [e.id]: r.index }))).catch(() => {});
      });
    }).catch((e) => setError(e.message));
  }, []);

  const featured = exams ? pickFeatured(exams) : null;
  const active = exams?.filter((e) => !e.passed_on).length ?? 0;

  const bar = (
    <TopBar right={
      <>
        {exams && exams.length > 0 && (
          <button className="hide-sm" onClick={() => importRef.current?.scrollIntoView({ behavior: "smooth" })}>
            <Icon name="upload_file" className="muted" />Importar banco
          </button>
        )}
        <button className="primary" onClick={() => { setCreating(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          <Icon name="add" />Nuevo examen
        </button>
      </>
    } />
  );

  return (
    <Page bar={bar}>
      <div className="stack-section">
        {error && <div className="alert">No se pudo conectar con la API: {error}</div>}

        {creating && (
          <section className="stack enter">
            <h2>Nuevo examen</h2>
            <ExamForm
              submitLabel="Crear examen"
              onCancel={() => setCreating(false)}
              onSubmit={async (d) => {
                const exam = await api.createExam(d);
                navigate(`/exams/${exam.id}`);
              }}
            />
          </section>
        )}

        {exams === null && !error && <p className="muted">Cargando…</p>}

        {exams && exams.length === 0 && !creating && (
          <section className="card lg stack" style={{ textAlign: "center", alignItems: "center" }}>
            <Icon name="menu_book" className="text-primary" />
            <h2 style={{ margin: 0 }}>Aún no hay exámenes</h2>
            <p className="muted" style={{ margin: 0 }}>Crea tu primera certificación y luego importa su banco de preguntas.</p>
            <div><button className="primary" onClick={() => setCreating(true)}><Icon name="add" />Nuevo examen</button></div>
          </section>
        )}

        {featured && <Featured exam={featured} />}

        {exams && exams.length > 0 && (
          <section aria-labelledby="my-exams-heading" className="stack">
            <div className="row baseline spread">
              <h2 id="my-exams-heading" style={{ margin: 0 }}>Mis exámenes</h2>
              <span className="small muted num">
                {active} {active === 1 ? "certificación activa" : "certificaciones activas"}
                {exams.length > active && ` · ${exams.length - active} ${exams.length - active === 1 ? "aprobada" : "aprobadas"}`}
              </span>
            </div>
            <div className="grid-2">
              {exams.map((e) => <ExamCard key={e.id} exam={e} readiness={readiness[e.id]} />)}
            </div>
          </section>
        )}

        {exams && exams.length > 0 && (
          <section ref={importRef} id="import-panel" aria-labelledby="import-heading" className="card soft row spread" style={{ gap: "var(--g-lg)" }}>
            <div className="row" style={{ alignItems: "flex-start", flexWrap: "nowrap", maxWidth: 560 }}>
              <div style={{ width: 40, height: 40, borderRadius: "var(--r)", background: "var(--surface-lowest)", border: "1px solid var(--outline-variant)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon name="description" className="text-primary" />
              </div>
              <div>
                <h3 id="import-heading" style={{ marginBottom: "var(--g-xs)" }}>Importar preguntas</h3>
                <p className="small muted" style={{ margin: 0 }}>
                  Sube archivos generados con el plugin de MS Learn o con las plantillas. Formatos aceptados: Markdown, texto plano, CSV y JSON.
                </p>
              </div>
            </div>
            <div className="row tight">
              <span className="mono-sm muted" style={{ padding: "var(--g-xs) var(--g-sm)", borderRadius: "var(--r)", background: "var(--surface-lowest)", border: "1px solid var(--outline-variant)" }}>.md .txt .csv .json</span>
              {exams.length > 1 && (
                <select aria-label="Examen de destino" value={importTo} onChange={(e) => setImportTo(Number(e.target.value))}>
                  {exams.map((e) => <option key={e.id} value={e.id}>{e.code}</option>)}
                </select>
              )}
              <button disabled={importTo === ""} onClick={() => navigate(`/exams/${importTo}?tab=import`)}>Seleccionar archivo</button>
            </div>
          </section>
        )}
      </div>
    </Page>
  );
}
