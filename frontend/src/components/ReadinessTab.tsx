import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type Exam, type Readiness, type ReadinessLevel } from "../api";

const LEVEL: Record<ReadinessLevel, { label: string; tone: string; color: string }> = {
  weak: { label: "🔴 Débil", tone: "bad", color: "var(--bad)" },
  progress: { label: "🟡 En progreso", tone: "warn", color: "var(--warn)" },
  mastered: { label: "🟢 Dominado", tone: "ok", color: "var(--ok)" },
  insufficient: { label: "⚪ Pocos datos", tone: "gray", color: "var(--muted)" },
};

function ScoreChart({ r }: { r: Readiness }) {
  const pts = [...r.exams].reverse(); // más antiguo a la izquierda
  if (!pts.length) return null;
  const W = 560, H = 140, pad = 26;
  const bw = Math.min(40, (W - pad * 2) / pts.length - 8);
  const y = (v: number) => H - pad - (v / r.max_score) * (H - pad * 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: W }} role="img" aria-label="Puntajes de los últimos simulacros">
      <line x1={pad} x2={W - pad} y1={y(r.passing_score)} y2={y(r.passing_score)} stroke="var(--ok)" strokeDasharray="4 4" />
      <text x={W - pad} y={y(r.passing_score) - 4} textAnchor="end" fontSize="10" fill="var(--ok)">aprobación {r.passing_score}</text>
      {pts.map((p, i) => {
        const v = p.scaled_score ?? 0;
        const x = pad + i * ((W - pad * 2) / pts.length) + 4;
        return (
          <g key={p.id}>
            <rect x={x} y={y(v)} width={bw} height={H - pad - y(v)} rx={3} fill={p.passed ? "var(--ok)" : "var(--bad)"} opacity={0.85} />
            <text x={x + bw / 2} y={y(v) - 4} textAnchor="middle" fontSize="10" fill="var(--text)">{v}</text>
          </g>
        );
      })}
      <line x1={pad} x2={W - pad} y1={H - pad} y2={H - pad} stroke="var(--border)" />
    </svg>
  );
}

export default function ReadinessTab({ exam }: { exam: Exam }) {
  const [r, setR] = useState<Readiness | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { api.readiness(exam.id).then(setR).catch((e) => setError(e.message)); }, [exam.id]);

  if (error) return <div className="alert">{error}</div>;
  if (!r) return <p className="muted">Cargando…</p>;

  const idxColor = r.index_scaled == null ? "var(--muted)" : r.index_scaled >= r.passing_score ? "var(--ok)" : "var(--bad)";
  const weakest = r.domains.filter((d) => d.percent != null).sort((a, b) => (a.percent ?? 0) - (b.percent ?? 0))[0];
  const passedRecent = r.exams.slice(0, 3).filter((e) => e.passed).length;

  return (
    <div className="stack">
      <div className="card row" style={{ gap: "2rem", alignItems: "flex-start" }}>
        <div>
          <div className="muted small">Índice de preparación</div>
          <div className="score-big" style={{ color: idxColor }}>
            {r.index_scaled ?? "—"}<span style={{ fontSize: "1.2rem", color: "var(--muted)" }}> / {r.max_score}</span>
          </div>
          <div className="muted small">{r.index != null ? `${r.index}% ponderado por el peso de cada dominio` : "Aún no hay suficientes respuestas"}</div>
        </div>
        <div className="stack small" style={{ flex: 1, minWidth: 240 }}>
          {!r.complete && (
            <div className="alert warn">Algún dominio tiene menos de {r.min_answers} respuestas: el índice todavía es aproximado.</div>
          )}
          {weakest && weakest.level !== "mastered" && (
            <div>Tu dominio más débil es <b>{weakest.name}</b> ({weakest.percent}%). Usa el <Link to={`/exams/${exam.id}`}>repaso adaptativo</Link> marcando ese dominio.</div>
          )}
          {r.exams.length > 0 && (
            <div>Últimos simulacros: aprobaste <b>{passedRecent} de {Math.min(3, r.exams.length)}</b>{passedRecent === Math.min(3, r.exams.length) && r.exams.length >= 3 ? " 🎉" : ""}.</div>
          )}
          <div className="muted">Se calcula con tus últimas {r.recent_window} respuestas de cada dominio (práctica, repaso y simulacros entregados).</div>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead><tr><th>Dominio</th><th>Peso</th><th style={{ width: "35%" }}>Aciertos recientes</th><th>Nivel</th><th>Vistas</th></tr></thead>
          <tbody>
            {r.domains.map((d) => {
              const lv = LEVEL[d.level];
              return (
                <tr key={d.topic_id ?? 0}>
                  <td style={{ fontWeight: 600 }}>{d.name}</td>
                  <td className="small">{d.weight != null ? `${d.weight}%` : "—"}</td>
                  <td>
                    <div className="row" style={{ gap: ".5rem", flexWrap: "nowrap" }}>
                      <div className="bar" style={{ flex: 1 }}>
                        <div style={{ width: `${d.percent ?? (d.answers ? (100 * d.correct) / d.answers : 0)}%`, background: lv.color }} />
                      </div>
                      <span className="small" style={{ minWidth: 90 }}>
                        {d.percent != null ? `${d.percent}%` : "—"} <span className="muted">({d.correct}/{d.answers})</span>
                      </span>
                    </div>
                  </td>
                  <td><span className={`badge ${lv.tone}`}>{lv.label}</span></td>
                  <td className="small">{d.questions_seen}/{d.questions_total}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card stack">
        <h3 style={{ margin: 0 }}>Simulacros</h3>
        {r.exams.length === 0 ? (
          <div className="muted small">Aún no entregas ningún simulacro. Inícialo desde <Link to={`/exams/${exam.id}`}>Estudiar</Link>.</div>
        ) : (
          <>
            <ScoreChart r={r} />
            <table>
              <thead><tr><th>Fecha</th><th>Correctas</th><th>Puntaje</th><th></th></tr></thead>
              <tbody>
                {r.exams.map((e) => (
                  <tr key={e.id}>
                    <td className="small">{e.finished_at ? new Date(e.finished_at).toLocaleString("es-CL") : "—"}</td>
                    <td className="small">{e.correct_count}/{e.total} ({e.score}%)</td>
                    <td><span className={`badge ${e.passed ? "ok" : "bad"}`}>{e.scaled_score}/{r.max_score}</span></td>
                    <td><Link to={`/quiz/${e.id}/result`}>Ver</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}
