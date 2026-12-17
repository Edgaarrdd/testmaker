import { useState } from "react";
import { Icon } from "./TopBar";
import { api, QTYPE_LABEL, topicTree, type Exam, type ImportPreview, type Topic } from "../api";

export default function ImportTab({ exam, topics, onDone }: { exam: Exam; topics: Topic[]; onDone: () => void }) {
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [include, setInclude] = useState<Set<number>>(new Set());
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [over, setOver] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setError(""); setResult(""); setBusy(true);
    try {
      const p = await api.previewImport(exam.id, file);
      setPreview(p);
      setInclude(new Set(p.questions.filter((q) => !q.errors.length && !q.duplicate).map((q) => q.index)));
    } catch (e) {
      setError((e as Error).message);
      setPreview(null);
    } finally {
      setBusy(false);
    }
  };

  const setTopic = (index: number, topicId: number | null) => {
    if (!preview) return;
    setPreview({ ...preview, questions: preview.questions.map((q) => (q.index === index ? { ...q, topic_id: topicId } : q)) });
  };

  const setAllTopics = (topicId: number | null) => {
    if (!preview) return;
    setPreview({ ...preview, questions: preview.questions.map((q) => (q.topic_id ? q : { ...q, topic_id: topicId })) });
  };

  const commit = async () => {
    if (!preview) return;
    setBusy(true); setError("");
    try {
      const qs = preview.questions.filter((q) => include.has(q.index)).map((q) => ({
        topic_id: q.topic_id, qtype: q.qtype, stem: q.stem, explanation: q.explanation,
        language: q.language, difficulty: q.difficulty, reference: q.reference,
        status: "approved" as const, flagged: false, notes: null, options: q.options,
      }));
      const r = await api.commitImport(exam.id, { filename: preview.filename, sha256: preview.sha256, skip_duplicates: true, questions: qs });
      setResult(`Se importaron ${r.created} preguntas${r.skipped_duplicates ? ` (${r.skipped_duplicates} duplicadas omitidas)` : ""}.`);
      setPreview(null);
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const tree = topicTree(topics.filter((t) => t.active));
  const withoutTopic = preview?.questions.filter((q) => include.has(q.index) && !q.topic_id).length ?? 0;

  return (
    <div className="stack">
      <section className="card stack">
        <div>
          <h2 style={{ margin: 0 }}>Importar preguntas al banco</h2>
          <p className="muted" style={{ margin: "var(--g-xs) 0 0" }}>
            Sube el cuestionario generado con el plugin de MS Learn o con una plantilla. CSV puede ir separado por coma o punto y coma.
            Word y PDF se agregan en la fase 2.
          </p>
        </div>
        <div className="row tight">
          <span className="badge mono-sm">Markdown (.md)</span>
          <span className="badge gray mono-sm">Texto (.txt)</span>
          <span className="badge gray mono-sm">CSV (.csv)</span>
          <span className="badge gray mono-sm">JSON (.json)</span>
        </div>
        <label className={`dropzone ${over ? "over" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) upload(e.dataTransfer.files?.[0]); }}>
          <Icon name="upload_file" />
          <span style={{ fontWeight: 600 }}>{busy ? "Procesando…" : "Arrastra tu archivo aquí o selecciónalo desde tu equipo"}</span>
          <span className="small muted">Detectamos enunciado, alternativas, respuesta correcta y tópico. Las duplicadas se omiten.</span>
          <span className="btn" style={{ marginTop: "var(--g-sm)" }}>Elegir archivo</span>
          <input type="file" accept=".md,.markdown,.txt,.csv,.json" disabled={busy}
            onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <div className="row small divider-top">
          <span className="muted">Plantillas:</span>
          <a href="/api/templates/md">plantilla.md</a>
          <a href="/api/templates/csv">plantilla.csv</a>
          <a href="/api/templates/json">plantilla.json</a>
        </div>
        {error && <div className="alert">{error}</div>}
        {result && <div className="alert ok">{result}</div>}
      </section>

      {preview && (
        <div className="stack">
          {preview.errors.map((e) => <div key={e} className="alert">{e}</div>)}
          <div className="row spread">
            <div>
              <b>{preview.filename}</b> · {preview.questions.length} detectadas · {include.size} seleccionadas
              {preview.questions.some((q) => q.duplicate) && <span className="muted small"> · las duplicadas vienen desmarcadas</span>}
            </div>
            <div className="row">
              {withoutTopic > 0 && (
                <select defaultValue="" onChange={(e) => setAllTopics(e.target.value ? Number(e.target.value) : null)}>
                  <option value="">Asignar tópico a las {withoutTopic} sin tópico…</option>
                  {tree.map(({ topic, depth }) => <option key={topic.id} value={topic.id}>{"  ".repeat(depth)}{topic.name}</option>)}
                </select>
              )}
              <button className="primary" disabled={busy || include.size === 0} onClick={commit}>
                Guardar {include.size} preguntas
              </button>
            </div>
          </div>
          {preview.questions.map((q) => {
            const bad = q.errors.length > 0;
            return (
              <div key={q.index} className="card" style={{ borderColor: bad ? "var(--bad)" : undefined, opacity: include.has(q.index) ? 1 : 0.6 }}>
                <div className="row spread" style={{ alignItems: "flex-start" }}>
                  <label className="row" style={{ alignItems: "flex-start", gap: ".6rem", flex: 1, flexWrap: "nowrap" }}>
                    <input type="checkbox" disabled={bad} checked={include.has(q.index)}
                      onChange={() => { const n = new Set(include); if (n.has(q.index)) n.delete(q.index); else n.add(q.index); setInclude(n); }} />
                    <div>
                      <div className="muted small">#{q.index} · {QTYPE_LABEL[q.qtype]}
                        {q.duplicate && <span className="badge warn" style={{ marginLeft: 6 }}>Duplicada</span>}
                      </div>
                      <div className="pre">{q.stem || <i className="muted">(sin enunciado)</i>}</div>
                    </div>
                  </label>
                  <select value={q.topic_id ?? ""} onChange={(e) => setTopic(q.index, e.target.value ? Number(e.target.value) : null)} style={{ maxWidth: 280 }}>
                    <option value="">— Sin tópico —</option>
                    {tree.map(({ topic, depth }) => <option key={topic.id} value={topic.id}>{"  ".repeat(depth)}{topic.name}</option>)}
                  </select>
                </div>
                <ul className="small" style={{ margin: ".5rem 0 0", paddingLeft: "2.6rem" }}>
                  {q.options.map((o, i) => (
                    <li key={i} style={{ color: o.is_correct ? "var(--ok)" : undefined, fontWeight: o.is_correct ? 600 : 400 }}>
                      {o.text} {o.is_correct && <Icon name="check" />}
                    </li>
                  ))}
                </ul>
                {[...q.errors.map((m) => ["bad", m]), ...q.warnings.map((m) => ["warn", m])].map(([kind, m]) => (
                  <div key={m} className={`small`} style={{ color: kind === "bad" ? "var(--bad)" : "var(--warn)", marginTop: ".3rem", paddingLeft: "1.8rem" }}>
                    <Icon name={kind === "bad" ? "error" : "warning"} /> {m}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
