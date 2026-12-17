import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./TopBar";
import { api, QTYPE_LABEL, topicTree, type Exam, type Question, type Topic } from "../api";

export default function QuestionsTab({ exam, topics, onChange }: {
  exam: Exam; topics: Topic[]; onChange: () => void;
}) {
  const [items, setItems] = useState<Question[] | null>(null);
  const [topicId, setTopicId] = useState("");
  const [flagged, setFlagged] = useState(false);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const load = useCallback(() => {
    const p: Record<string, string> = {};
    if (topicId) p.topic_id = topicId;
    if (flagged) p.flagged = "true";
    if (search.trim()) p.q = search.trim();
    api.questions(exam.id, p).then(setItems);
  }, [exam.id, topicId, flagged, search]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const toggleFlag = async (q: Question) => {
    const upd = await api.patchQuestion(q.id, { flagged: !q.flagged });
    setItems((xs) => xs?.map((x) => (x.id === q.id ? upd : x)) ?? null);
  };

  const remove = async (q: Question) => {
    if (!confirm("¿Eliminar esta pregunta y sus respuestas registradas?")) return;
    await api.deleteQuestion(q.id);
    load();
    onChange();
  };

  return (
    <div className="stack">
      <div className="row spread">
        <div className="row">
          <select value={topicId} onChange={(e) => setTopicId(e.target.value)}>
            <option value="">Todos los tópicos</option>
            <option value="0">— Sin tópico —</option>
            {topicTree(topics).map(({ topic, depth }) => (
              <option key={topic.id} value={topic.id}>{"  ".repeat(depth)}{topic.name}</option>
            ))}
          </select>
          <input placeholder="Buscar…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <label className="row small" style={{ gap: ".3rem" }}>
            <input type="checkbox" checked={flagged} onChange={(e) => setFlagged(e.target.checked)} /> Solo marcadas <Icon name="flag" className="text-secondary" />
          </label>
        </div>
        <Link to={`/exams/${exam.id}/questions/new`} className="btn primary"><Icon name="add" />Nueva pregunta</Link>
      </div>

      {items === null ? <p className="muted">Cargando…</p> : items.length === 0 ? (
        <div className="card muted">No hay preguntas con esos filtros.</div>
      ) : (
        <div className="card flat">
          <table>
            <thead>
              <tr><th style={{ width: 40 }}></th><th>Pregunta</th><th>Tópico</th><th>Aciertos</th><th></th></tr>
            </thead>
            <tbody>
              {items.map((q) => (
                <tr key={q.id}>
                  <td>
                    <button className="link" title={q.flagged ? "Quitar marca" : "Marcar para revisar"} aria-pressed={q.flagged} onClick={() => toggleFlag(q)}
                      style={{ color: q.flagged ? "var(--secondary)" : "var(--outline)" }}><Icon name="flag" /></button>
                  </td>
                  <td>
                    <button className="link" style={{ color: "inherit", textAlign: "left" }} onClick={() => setOpen(open === q.id ? null : q.id)}>
                      {q.stem.length > 140 ? q.stem.slice(0, 140) + "…" : q.stem}
                    </button>
                    <div className="row small" style={{ gap: ".35rem", marginTop: ".2rem" }}>
                      <span className="badge gray">{QTYPE_LABEL[q.qtype]}</span>
                      {q.status === "draft" && <span className="badge warn">Borrador</span>}
                      {q.notes && <span className="badge"><Icon name="edit_note" />nota</span>}
                    </div>
                    {open === q.id && (
                      <div className="stack small" style={{ marginTop: ".6rem" }}>
                        <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                          {q.options.map((o) => (
                            <li key={o.id} style={{ color: o.is_correct ? "var(--ok)" : undefined, fontWeight: o.is_correct ? 600 : 400 }}>
                              {o.text} {o.is_correct && <Icon name="check" />}
                            </li>
                          ))}
                        </ul>
                        {q.explanation && <div className="pre muted">{q.explanation}</div>}
                        {q.notes && <div className="pre">Nota: {q.notes}</div>}
                      </div>
                    )}
                  </td>
                  <td className="small">{q.topic_name ?? <span className="muted">—</span>}</td>
                  <td className="small">{q.attempts ? `${q.correct}/${q.attempts}` : <span className="muted">—</span>}</td>
                  <td>
                    <div className="row" style={{ gap: ".4rem", flexWrap: "nowrap" }}>
                      <Link to={`/questions/${q.id}/edit`} className="btn sm">Editar</Link>
                      <button className="danger sm icon-btn" title="Eliminar" aria-label="Eliminar pregunta" onClick={() => remove(q)}><Icon name="close" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {items && <div className="muted small">{items.length} preguntas</div>}
    </div>
  );
}
