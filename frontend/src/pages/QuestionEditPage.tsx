import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TopBar, { Icon, Page } from "../components/TopBar";
import { api, QTYPE_LABEL, topicTree, type OptionIn, type QType, type QuestionIn, type Topic } from "../api";

const EMPTY: QuestionIn = {
  topic_id: null, qtype: "single", stem: "", explanation: null, language: "es",
  difficulty: null, reference: null, status: "approved", flagged: false, notes: null,
  options: [{ text: "", is_correct: false }, { text: "", is_correct: false }, { text: "", is_correct: false }, { text: "", is_correct: false }],
};
const TF: OptionIn[] = [{ text: "Verdadero", is_correct: true }, { text: "Falso", is_correct: false }];

export default function QuestionEditPage() {
  const params = useParams();
  const questionId = params.questionId ? Number(params.questionId) : null;
  const [examId, setExamId] = useState<number | null>(params.examId ? Number(params.examId) : null);
  const [d, setD] = useState<QuestionIn>(EMPTY);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(questionId === null);
  const navigate = useNavigate();

  useEffect(() => {
    if (questionId === null) return;
    api.question(questionId).then((q) => {
      setExamId(q.exam_id);
      setD({
        topic_id: q.topic_id, qtype: q.qtype, stem: q.stem, explanation: q.explanation,
        language: q.language, difficulty: q.difficulty, reference: q.reference, status: q.status,
        flagged: q.flagged, notes: q.notes,
        options: q.options.map((o) => ({ text: o.text, is_correct: o.is_correct, fixed_position: o.fixed_position, explanation: o.explanation })),
      });
      setLoaded(true);
    }).catch((e) => setError(e.message));
  }, [questionId]);

  useEffect(() => { if (examId) api.topics(examId).then(setTopics); }, [examId]);

  const setOpt = (i: number, patch: Partial<OptionIn>) => {
    let options = d.options.map((o, j) => (j === i ? { ...o, ...patch } : o));
    if (patch.is_correct && d.qtype !== "multiple" && d.qtype !== "yes_no") options = options.map((o, j) => ({ ...o, is_correct: j === i }));
    setD({ ...d, options });
  };

  const setType = (qtype: QType) => {
    if (qtype === "true_false") setD({ ...d, qtype, options: TF });
    else if (d.qtype === "true_false") setD({ ...d, qtype, options: EMPTY.options });
    else setD({ ...d, qtype });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const body = { ...d, options: d.options.filter((o) => o.text.trim()) };
    try {
      if (questionId) await api.updateQuestion(questionId, body);
      else await api.createQuestion(examId!, body);
      navigate(-1);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const bar = <TopBar back={examId ? { to: `/exams/${examId}?tab=questions`, label: "Volver a Preguntas" } : undefined} />;
  if (!loaded) return <Page bar={bar}>{error ? <div className="alert">{error}</div> : <p className="muted">Cargando…</p>}</Page>;

  return (
    <Page bar={bar}>
    <form className="stack" onSubmit={save}>
      <h1>{questionId ? "Editar pregunta" : "Nueva pregunta"}</h1>
      {error && <div className="alert">{error}</div>}
      <div className="card stack">
        <div className="row">
          <label className="field">Tipo
            <select value={d.qtype} onChange={(e) => setType(e.target.value as QType)}>
              {(Object.keys(QTYPE_LABEL) as QType[]).map((k) => <option key={k} value={k}>{QTYPE_LABEL[k]}</option>)}
            </select>
          </label>
          <label className="field" style={{ flex: 1 }}>Tópico
            <select value={d.topic_id ?? ""} onChange={(e) => setD({ ...d, topic_id: e.target.value ? Number(e.target.value) : null })}>
              <option value="">— Sin tópico —</option>
              {topicTree(topics).map(({ topic, depth }) => <option key={topic.id} value={topic.id}>{"  ".repeat(depth)}{topic.name}</option>)}
            </select>
          </label>
          <label className="field">Idioma
            <select value={d.language ?? ""} onChange={(e) => setD({ ...d, language: e.target.value || null })}>
              <option value="es">Español</option><option value="en">Inglés</option><option value="">—</option>
            </select>
          </label>
          <label className="field">Estado
            <select value={d.status} onChange={(e) => setD({ ...d, status: e.target.value as "approved" | "draft" })}>
              <option value="approved">Aprobada</option><option value="draft">Borrador</option>
            </select>
          </label>
        </div>
        <label className="field">Enunciado
          <textarea required rows={4} value={d.stem} onChange={(e) => setD({ ...d, stem: e.target.value })} />
        </label>
        <div>
          <div className="muted small" style={{ marginBottom: ".4rem" }}>
            {d.qtype === "yes_no"
              ? "Afirmaciones: elige si la respuesta es Sí o No. El motivo es opcional y se muestra al corregir."
              : `Alternativas (marca ${d.qtype === "multiple" ? "las correctas" : "la correcta"}; las vacías se ignoran)`}
          </div>
          {d.options.map((o, i) => (
            <div key={i} className="row" style={{ marginBottom: ".4rem", flexWrap: "nowrap" }}>
              {d.qtype === "yes_no" ? (
                <select aria-label={`Respuesta de la afirmación ${i + 1}`} value={o.is_correct ? "si" : "no"}
                  onChange={(e) => setOpt(i, { is_correct: e.target.value === "si" })}>
                  <option value="si">Sí</option><option value="no">No</option>
                </select>
              ) : <input type={d.qtype === "multiple" ? "checkbox" : "radio"} name="correct" checked={o.is_correct}
                onChange={(e) => setOpt(i, { is_correct: d.qtype === "multiple" ? e.target.checked : true })} />}
              <input style={{ flex: 1 }} value={o.text} disabled={d.qtype === "true_false"}
                placeholder={d.qtype === "yes_no" ? `Afirmación ${i + 1}` : `Alternativa ${String.fromCharCode(65 + i)}`} onChange={(e) => setOpt(i, { text: e.target.value })} />
              {d.qtype === "yes_no" && (
                <input style={{ flex: 1 }} value={o.explanation ?? ""} placeholder="Motivo (opcional)" aria-label={`Motivo de la afirmación ${i + 1}`}
                  onChange={(e) => setOpt(i, { explanation: e.target.value || null })} />
              )}
              {d.qtype !== "true_false" && d.options.length > 2 && (
                <button type="button" className="danger icon-btn" title="Quitar alternativa" aria-label="Quitar alternativa"
                  onClick={() => setD({ ...d, options: d.options.filter((_, j) => j !== i) })}><Icon name="close" /></button>
              )}
            </div>
          ))}
          {d.qtype !== "true_false" && d.options.length < 10 && (
            <button type="button" className="sm" onClick={() => setD({ ...d, options: [...d.options, { text: "", is_correct: false }] })}><Icon name="add" />{d.qtype === "yes_no" ? "Afirmación" : "Alternativa"}</button>
          )}
        </div>
        <label className="field">Explicación
          <textarea rows={3} value={d.explanation ?? ""} onChange={(e) => setD({ ...d, explanation: e.target.value || null })} />
        </label>
        <label className="field">Referencia (URL o sección de la documentación)
          <input value={d.reference ?? ""} onChange={(e) => setD({ ...d, reference: e.target.value || null })} />
        </label>
        <label className="field">Notas personales
          <textarea rows={2} value={d.notes ?? ""} onChange={(e) => setD({ ...d, notes: e.target.value || null })} />
        </label>
      </div>
      <div className="row">
        <button className="primary">Guardar</button>
        <button type="button" onClick={() => navigate(-1)}>Cancelar</button>
      </div>
    </form>
    </Page>
  );
}
