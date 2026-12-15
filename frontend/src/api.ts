// Cliente de la API de TestMaker.

export type QType = "single" | "multiple" | "true_false";

export interface Exam {
  id: number;
  code: string;
  name: string;
  provider: string | null;
  passing_score: number;
  max_score: number;
  duration_minutes: number | null;
  question_count: number | null;
  outline_version: string | null;
  target_date: string | null;
  created_at: string;
  total_questions: number;
  total_sessions: number;
}
export type ExamIn = Omit<Exam, "id" | "created_at" | "total_questions" | "total_sessions">;

export interface Topic {
  id: number;
  exam_id: number;
  parent_id: number | null;
  name: string;
  weight_min: number | null;
  weight_max: number | null;
  position: number;
  active: boolean;
  question_count: number;
}
export type TopicIn = Pick<Topic, "name" | "parent_id" | "weight_min" | "weight_max" | "position" | "active">;

export interface OptionIn { text: string; is_correct: boolean; fixed_position?: boolean }
export interface Option extends OptionIn { id: number; position: number }

export interface Question {
  id: number;
  exam_id: number;
  topic_id: number | null;
  topic_name: string | null;
  qtype: QType;
  stem: string;
  explanation: string | null;
  select_count: number;
  language: string | null;
  difficulty: number | null;
  origin: string;
  reference: string | null;
  status: "approved" | "draft";
  flagged: boolean;
  notes: string | null;
  options: Option[];
  attempts: number;
  correct: number;
}

export interface QuestionIn {
  topic_id: number | null;
  qtype: QType;
  stem: string;
  explanation: string | null;
  language: string | null;
  difficulty: number | null;
  reference: string | null;
  status: "approved" | "draft";
  flagged: boolean;
  notes: string | null;
  options: OptionIn[];
}

export interface ParsedQuestion {
  index: number;
  stem: string;
  qtype: QType;
  options: OptionIn[];
  explanation: string | null;
  topic_name: string | null;
  topic_id: number | null;
  language: string | null;
  difficulty: number | null;
  reference: string | null;
  duplicate: boolean;
  errors: string[];
  warnings: string[];
}

export interface ImportPreview {
  filename: string;
  sha256: string;
  format: string;
  questions: ParsedQuestion[];
  errors: string[];
}

export interface AnswerFeedback {
  is_correct: boolean;
  unsure: boolean;
  selected_option_ids: number[];
  correct_option_ids: number[];
  explanation: string | null;
}

export interface QuizItem {
  index: number;
  question: {
    id: number;
    stem: string;
    qtype: QType;
    select_count: number;
    topic_id: number | null;
    topic_name: string | null;
    flagged: boolean;
    notes: string | null;
    options: { id: number; text: string }[];
  } | null;
  answer: AnswerFeedback | null;
}

export interface QuizSession {
  id: number;
  exam_id: number;
  exam_code: string;
  mode: string;
  status: "in_progress" | "finished";
  current_index: number;
  total: number;
  answered: number;
  correct_count: number;
  score: number | null;
  started_at: string;
  finished_at: string | null;
}
export interface QuizDetail extends QuizSession { items: QuizItem[] }
export interface QuizSummary extends QuizSession {
  by_topic: { topic_id: number | null; topic_name: string; correct: number; total: number; percent: number }[];
}

export interface ReviewSummary {
  failed: number;
  due: number;
  new: number;
  later: number;
  available: number;
  next_review: string | null;
}

export type QuizMode = "practice" | "review";
export const MODE_LABEL: Record<string, string> = { practice: "Práctica", review: "Repaso" };

export class ApiError extends Error {}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const init: RequestInit = { method, headers: {} };
  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    init.body = JSON.stringify(body);
    (init.headers as Record<string, string>)["Content-Type"] = "application/json";
  }
  const res = await fetch(`/api${path}`, init);
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      const data = await res.json();
      if (typeof data.detail === "string") msg = data.detail;
      else if (Array.isArray(data.detail))
        msg = data.detail.map((d: { loc?: unknown[]; msg: string }) =>
          `${(d.loc ?? []).slice(1).join(".")}: ${d.msg}`).join("; ");
    } catch { /* respuesta sin JSON */ }
    throw new ApiError(msg);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  exams: () => request<Exam[]>("GET", "/exams"),
  exam: (id: number) => request<Exam>("GET", `/exams/${id}`),
  createExam: (d: ExamIn) => request<Exam>("POST", "/exams", d),
  updateExam: (id: number, d: ExamIn) => request<Exam>("PUT", `/exams/${id}`, d),
  deleteExam: (id: number) => request<void>("DELETE", `/exams/${id}`),

  topics: (examId: number) => request<Topic[]>("GET", `/exams/${examId}/topics`),
  createTopic: (examId: number, d: TopicIn) => request<Topic>("POST", `/exams/${examId}/topics`, d),
  updateTopic: (id: number, d: TopicIn) => request<Topic>("PUT", `/topics/${id}`, d),
  deleteTopic: (id: number) => request<void>("DELETE", `/topics/${id}`),

  questions: (examId: number, params: Record<string, string> = {}) =>
    request<Question[]>("GET", `/exams/${examId}/questions?${new URLSearchParams(params)}`),
  question: (id: number) => request<Question>("GET", `/questions/${id}`),
  createQuestion: (examId: number, d: QuestionIn) =>
    request<Question>("POST", `/exams/${examId}/questions`, d),
  updateQuestion: (id: number, d: QuestionIn) => request<Question>("PUT", `/questions/${id}`, d),
  patchQuestion: (id: number, d: Partial<Pick<Question, "flagged" | "notes" | "topic_id" | "status">>) =>
    request<Question>("PATCH", `/questions/${id}`, d),
  deleteQuestion: (id: number) => request<void>("DELETE", `/questions/${id}`),

  previewImport: (examId: number, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return request<ImportPreview>("POST", `/exams/${examId}/imports/preview`, fd);
  },
  commitImport: (examId: number, d: { filename: string; sha256: string; skip_duplicates: boolean; questions: QuestionIn[] }) =>
    request<{ created: number; skipped_duplicates: number }>("POST", `/exams/${examId}/imports/commit`, d),

  createQuiz: (d: { exam_id: number; mode: QuizMode; topic_ids: number[]; count: number; only_flagged: boolean }) =>
    request<QuizDetail>("POST", "/quizzes", d),
  reviewSummary: (examId: number, topicIds: number[], onlyFlagged: boolean) => {
    const p = new URLSearchParams({ exam_id: String(examId), only_flagged: String(onlyFlagged) });
    topicIds.forEach((id) => p.append("topic_ids", String(id)));
    return request<ReviewSummary>("GET", `/quizzes/review-summary?${p}`);
  },
  quizzes: (examId: number) => request<QuizSession[]>("GET", `/quizzes?exam_id=${examId}`),
  quiz: (id: number) => request<QuizDetail>("GET", `/quizzes/${id}`),
  answer: (id: number, d: { question_id: number; selected_option_ids: number[]; unsure: boolean; time_ms: number }) =>
    request<AnswerFeedback>("POST", `/quizzes/${id}/answers`, d),
  finishQuiz: (id: number) => request<QuizSummary>("POST", `/quizzes/${id}/finish`),
  summary: (id: number) => request<QuizSummary>("GET", `/quizzes/${id}/summary`),
  deleteQuiz: (id: number) => request<void>("DELETE", `/quizzes/${id}`),
};

export const QTYPE_LABEL: Record<QType, string> = {
  single: "Una correcta",
  multiple: "Varias correctas",
  true_false: "Verdadero/Falso",
};

/** Ordena los tópicos como árbol (padre seguido de sus hijos) con su profundidad. */
export function topicTree(topics: Topic[]): { topic: Topic; depth: number }[] {
  const byParent = new Map<number | null, Topic[]>();
  for (const t of topics) {
    const k = t.parent_id ?? null;
    byParent.set(k, [...(byParent.get(k) ?? []), t]);
  }
  const out: { topic: Topic; depth: number }[] = [];
  const ids = new Set(topics.map((t) => t.id));
  const walk = (parent: number | null, depth: number) => {
    for (const t of (byParent.get(parent) ?? []).sort((a, b) => a.position - b.position || a.id - b.id)) {
      out.push({ topic: t, depth });
      walk(t.id, depth + 1);
    }
  };
  walk(null, 0);
  // huérfanos (padre inexistente)
  for (const t of topics) if (t.parent_id && !ids.has(t.parent_id) && !out.some((o) => o.topic.id === t.id)) out.push({ topic: t, depth: 0 });
  return out;
}
