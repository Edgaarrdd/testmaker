import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, type Exam, type Topic } from "../api";
import CertificationResult from "../components/CertificationResult";
import ExamForm from "../components/ExamForm";
import HistoryTab from "../components/HistoryTab";
import ImportTab from "../components/ImportTab";
import QuestionsTab from "../components/QuestionsTab";
import ReadinessTab from "../components/ReadinessTab";
import StudyTab from "../components/StudyTab";
import TopBar, { Icon, Page } from "../components/TopBar";
import TopicsTab from "../components/TopicsTab";
import { DaysBadge } from "./ExamsPage";

const TABS = [
  ["study", "Estudiar"],
  ["readiness", "Preparación"],
  ["questions", "Preguntas"],
  ["topics", "Tópicos"],
  ["import", "Importar"],
  ["history", "Historial"],
] as const;
type Tab = (typeof TABS)[number][0];

export default function ExamPage() {
  const examId = Number(useParams().examId);
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Tab) || "study";
  const [exam, setExam] = useState<Exam | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [recording, setRecording] = useState(false);
  const navigate = useNavigate();

  const reload = useCallback(async () => {
    try {
      const [e, t] = await Promise.all([api.exam(examId), api.topics(examId)]);
      setExam(e);
      setTopics(t);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [examId]);

  useEffect(() => { reload(); }, [reload]);

  const bar = (
    <TopBar
      back={{ to: "/", label: "Volver a Mis exámenes" }}
      center={exam && (
        <>
          <span className="badge code">{exam.code}</span>
          {exam.outline_version && <span className="small muted hide-sm">{exam.outline_version}</span>}
        </>
      )}
    />
  );

  if (error) return <Page bar={bar}><div className="alert">{error}</div></Page>;
  if (!exam) return <Page bar={bar}><p className="muted">Cargando…</p></Page>;

  const remove = async () => {
    if (!confirm(`¿Eliminar ${exam.code} con todas sus preguntas e historial? No se puede deshacer.`)) return;
    await api.deleteExam(exam.id);
    navigate("/");
  };

  return (
    <Page bar={bar}>
      <div className="stack-lg">
        {editing ? (
          <section className="stack">
            <h2>Editar examen</h2>
            <ExamForm
              initial={exam}
              submitLabel="Guardar"
              onCancel={() => setEditing(false)}
              onSubmit={async (d) => {
                setExam(await api.updateExam(exam.id, d));
                setEditing(false);
              }}
            />
          </section>
        ) : (
          <section aria-labelledby="exam-title" className="row spread" style={{ alignItems: "flex-start", gap: "var(--g-xl)" }}>
            <div>
              <div className="row tight">
                <DaysBadge exam={exam} />
                <span className="small muted num">
                  {exam.total_questions} preguntas · aprobación {exam.passing_score}/{exam.max_score}
                </span>
              </div>
              <h1 id="exam-title" style={{ margin: "var(--g-xs) 0 0" }}>{exam.name}</h1>
            </div>
            <div className="row tight">
              {!exam.passed_on && !recording && (
                <button onClick={() => setRecording(true)}><Icon name="flag" className="text-primary" />Registrar resultado</button>
              )}
              <button onClick={() => setEditing(true)}>Editar</button>
              <button className="danger" onClick={remove}>Eliminar</button>
            </div>
          </section>
        )}

        <CertificationResult exam={exam} onChange={reload} open={recording} onOpenChange={setRecording} />

        <div>
          <div role="tablist" aria-label="Secciones del examen" className="tabs">
            {TABS.map(([k, label]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "active" : ""} onClick={() => setParams({ tab: k })}>
                {k === "questions" ? `${label} (${exam.total_questions})` : label}
              </button>
            ))}
          </div>
          <div role="tabpanel">
            {tab === "study" && <StudyTab exam={exam} topics={topics} />}
            {tab === "readiness" && <ReadinessTab exam={exam} />}
            {tab === "questions" && <QuestionsTab exam={exam} topics={topics} onChange={reload} />}
            {tab === "topics" && <TopicsTab exam={exam} topics={topics} onChange={reload} />}
            {tab === "import" && <ImportTab exam={exam} topics={topics} onDone={() => { reload(); setParams({ tab: "questions" }); }} />}
            {tab === "history" && <HistoryTab exam={exam} />}
          </div>
        </div>
      </div>
    </Page>
  );
}
