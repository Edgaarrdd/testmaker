import { useState } from "react";
import { Icon } from "./TopBar";
import { api, topicTree, type Exam, type Topic, type TopicIn } from "../api";

const numOrNull = (v: string) => (v === "" ? null : Number(v));
const EMPTY: TopicIn = { name: "", parent_id: null, weight_min: null, weight_max: null, position: 0, active: true };

function TopicEditor({ value, topics, selfId, onSave, onCancel, label }: {
  value: TopicIn; topics: Topic[]; selfId?: number; label: string;
  onSave: (d: TopicIn) => Promise<void>; onCancel?: () => void;
}) {
  const [d, setD] = useState(value);
  const [error, setError] = useState("");
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try { await onSave(d); } catch (err) { setError((err as Error).message); }
  };
  return (
    <form onSubmit={save} className="stack">
      {error && <div className="alert">{error}</div>}
      <div className="row" style={{ alignItems: "flex-end" }}>
        <label className="field" style={{ flex: 1, minWidth: 220 }}>Nombre
          <input required value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} />
        </label>
        <label className="field">Dentro de
          <select value={d.parent_id ?? ""} onChange={(e) => setD({ ...d, parent_id: numOrNull(e.target.value) })}>
            <option value="">— Dominio principal —</option>
            {topicTree(topics).filter(({ topic }) => topic.id !== selfId).map(({ topic, depth }) => (
              <option key={topic.id} value={topic.id}>{"  ".repeat(depth)}{topic.name}</option>
            ))}
          </select>
        </label>
        <label className="field" style={{ width: 90 }}>Peso mín %
          <input type="number" value={d.weight_min ?? ""} onChange={(e) => setD({ ...d, weight_min: numOrNull(e.target.value) })} />
        </label>
        <label className="field" style={{ width: 90 }}>Peso máx %
          <input type="number" value={d.weight_max ?? ""} onChange={(e) => setD({ ...d, weight_max: numOrNull(e.target.value) })} />
        </label>
        <label className="field" style={{ width: 70 }}>Orden
          <input type="number" value={d.position} onChange={(e) => setD({ ...d, position: Number(e.target.value) })} />
        </label>
        <label className="row small" style={{ gap: ".3rem", paddingBottom: ".5rem" }}>
          <input type="checkbox" checked={d.active} onChange={(e) => setD({ ...d, active: e.target.checked })} /> Activo
        </label>
      </div>
      <div className="row">
        <button className="primary">{label}</button>
        {onCancel && <button type="button" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}

export default function TopicsTab({ exam, topics, onChange }: { exam: Exam; topics: Topic[]; onChange: () => void }) {
  const [editing, setEditing] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  const remove = async (t: Topic) => {
    if (!confirm(`¿Eliminar "${t.name}" y sus subtópicos? Las preguntas quedan sin tópico.`)) return;
    await api.deleteTopic(t.id);
    onChange();
  };

  return (
    <div className="stack">
      <p className="muted small" style={{ margin: 0 }}>
        Los dominios y áreas del temario oficial (<i>skills measured</i>). Desactiva los que salgan del temario en vez de borrarlos para conservar el historial.
      </p>
      <div className="card flat">
        <table>
          <thead><tr><th>Tópico</th><th>Peso</th><th>Preguntas</th><th></th></tr></thead>
          <tbody>
            {topicTree(topics).map(({ topic, depth }) =>
              editing === topic.id ? (
                <tr key={topic.id}><td colSpan={4}>
                  <TopicEditor value={topic} topics={topics} selfId={topic.id} label="Guardar"
                    onCancel={() => setEditing(null)}
                    onSave={async (d) => { await api.updateTopic(topic.id, d); setEditing(null); onChange(); }} />
                </td></tr>
              ) : (
                <tr key={topic.id} style={{ opacity: topic.active ? 1 : 0.5 }}>
                  <td style={{ paddingLeft: 8 + depth * 24, fontWeight: depth === 0 ? 600 : 400 }}>
                    {topic.name} {!topic.active && <span className="badge gray">inactivo</span>}
                  </td>
                  <td className="small">{topic.weight_min != null ? `${topic.weight_min}–${topic.weight_max ?? topic.weight_min}%` : ""}</td>
                  <td className="small">{topic.question_count || ""}</td>
                  <td>
                    <div className="row" style={{ gap: ".4rem", flexWrap: "nowrap" }}>
                      <button className="sm" onClick={() => setEditing(topic.id)}>Editar</button>
                      <button className="danger sm icon-btn" title="Eliminar" aria-label="Eliminar tópico" onClick={() => remove(topic)}><Icon name="close" /></button>
                    </div>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
      {adding ? (
        <div className="card">
          <TopicEditor value={EMPTY} topics={topics} label="Agregar tópico" onCancel={() => setAdding(false)}
            onSave={async (d) => { await api.createTopic(exam.id, d); setAdding(false); onChange(); }} />
        </div>
      ) : (
        <div><button className="primary" onClick={() => setAdding(true)}><Icon name="add" />Agregar tópico</button></div>
      )}
    </div>
  );
}
