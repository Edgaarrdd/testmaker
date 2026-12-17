import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, type Exam, type Topic } from "../api";
import ExamForm from "../components/ExamForm";
import HistoryTab from "../components/HistoryTab";
import ImportTab from "../components/ImportTab";
import QuestionsTab from "../components/QuestionsTab";
import ReadinessTab from "../components/ReadinessTab";
import StudyTab from "../components/StudyTab";
import TopicsTab from "../components/TopicsTab";
import { daysUntil } from "./ExamsPage";
import CertificationResult from "../components/CertificationResult";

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

  if (error) return <div className="alert">{error}</div>;
  if (!exam) return <p className="muted">Cargando…</p>;
  const days = daysUntil(exam.target_date);

  const remove = async () => {
    if (!confirm(`¿Eliminar ${exam.code} con todas sus preguntas e historial? No se puede deshacer.`)) return;
    await api.deleteExam(exam.id);
    navigate("/");
  };

  return (
    <div className="stack">
      <div className="small"><Link to="/">← Exámenes</Link></div>
      {editing ? (
        <ExamForm
          initial={exam}
          submitLabel="Guardar"
          onCancel={() => setEditing(false)}
          onSubmit={async (d) => {
            setExam(await api.updateExam(exam.id, d));
            setEditing(false);
          }}
        />
      ) : (
        <div className="row spread">
          <div>
            <div className="row">
              <span className="badge">{exam.code}</span>
              {exam.outline_version && <span className="muted small">{exam.outline_version}</span>}
            </div>
            <h1 style={{ marginTop: ".4rem" }}>{exam.name}</h1>
            <div className="muted small">
              {exam.total_questions} preguntas · aprobación {exam.passing_score}/{exam.max_score}
              {!exam.passed_on && days !== null && days >= 0 && ` · faltan ${days} días`}
            </div>
          </div>
          <div className="row">
            <button onClick={() => setEditing(true)}>Editar</button>
            <button className="danger" onClick={remove}>Eliminar</button>
          </div>
        </div>
      )}

      <div>
        <div style={{ marginBottom: "1rem" }}>
          <CertificationResult exam={exam} onChange={reload} />
        </div>
        <div className="tabs">
          {TABS.map(([k, label]) => (
            <button key={k} className={tab === k ? "active" : ""} onClick={() => setParams({ tab: k })}>
              {label}
            </button>
          ))}
        </div>
        {tab === "study" && <StudyTab exam={exam} topics={topics} />}
        {tab === "readiness" && <ReadinessTab exam={exam} />}
        {tab === "questions" && <QuestionsTab exam={exam} topics={topics} onChange={reload} />}
        {tab === "topics" && <TopicsTab exam={exam} topics={topics} onChange={reload} />}
        {tab === "import" && <ImportTab exam={exam} topics={topics} onDone={() => { reload(); setParams({ tab: "questions" }); }} />}
        {tab === "history" && <HistoryTab exam={exam} />}
      </div>
    </div>
  );
}
