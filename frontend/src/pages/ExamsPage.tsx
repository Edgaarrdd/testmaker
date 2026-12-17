import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, type Exam } from "../api";
import ExamForm from "../components/ExamForm";

export function daysUntil(date: string | null): number | null {
  if (!date) return null;
  const target = new Date(date + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export default function ExamsPage() {
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.exams().then(setExams).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="stack">
      <div className="row spread">
        <h1>Mis exámenes</h1>
        {!creating && <button className="primary" onClick={() => setCreating(true)}>+ Nuevo examen</button>}
      </div>
      {error && <div className="alert">No se pudo conectar con la API: {error}</div>}
      {creating && (
        <ExamForm
          submitLabel="Crear examen"
          onCancel={() => setCreating(false)}
          onSubmit={async (d) => {
            const exam = await api.createExam(d);
            navigate(`/exams/${exam.id}`);
          }}
        />
      )}
      {exams && exams.length === 0 && !creating && (
        <div className="card muted">Aún no hay exámenes. Crea el primero.</div>
      )}
      <div className="grid">
        {exams?.map((e) => {
          const days = daysUntil(e.target_date);
          return (
            <Link key={e.id} to={`/exams/${e.id}`} className="card" style={{ color: "inherit", textDecoration: "none" }}>
              <div className="row spread">
                <span className="badge">{e.code}</span>
                {e.provider && <span className="muted small">{e.provider}</span>}
              </div>
              <h2 style={{ marginTop: ".6rem" }}>{e.name}</h2>
              <div className="muted small">
                {e.total_questions} preguntas · {e.total_sessions} sesiones
              </div>
              {e.passed_on ? (
                <div style={{ marginTop: ".5rem" }}>
                  <span className="badge ok" style={{ fontSize: ".85rem" }}>
                    🏆 Aprobado · {new Date(e.passed_on + "T00:00:00").toLocaleDateString("es-CL")}
                    {e.passed_score != null && ` · ${e.passed_score}`}
                  </span>
                </div>
              ) : (
                <>
                  {e.real_attempts > 0 && <div className="small" style={{ marginTop: ".4rem", color: "var(--warn)" }}>Intentos reales: {e.real_attempts}</div>}
                  {days !== null && (
                    <div className="small" style={{ marginTop: ".4rem" }}>
                      {days > 0 ? `⏳ Faltan ${days} días` : days === 0 ? "📅 ¡Es hoy!" : `Fecha objetivo pasada (${-days} días)`}
                    </div>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
