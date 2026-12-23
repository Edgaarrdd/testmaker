from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

QType = Literal["single", "multiple", "true_false", "yes_no"]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- Exámenes y tópicos ----------

class ExamIn(BaseModel):
    code: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=1, max_length=200)
    provider: str | None = None
    passing_score: int = 700
    max_score: int = 1000
    duration_minutes: int | None = None
    question_count: int | None = None
    outline_version: str | None = None
    target_date: date | None = None


class ExamOut(ORM, ExamIn):
    id: int
    created_at: datetime
    total_questions: int = 0
    total_sessions: int = 0
    # Resultado real de la certificación (no simulacros)
    passed_on: date | None = None
    passed_score: int | None = None
    real_attempts: int = 0


class AttemptIn(BaseModel):
    taken_on: date
    passed: bool
    score: int | None = Field(None, ge=0, le=1000)
    notes: str | None = Field(None, max_length=1000)


class AttemptOut(ORM, AttemptIn):
    id: int
    exam_id: int
    created_at: datetime | None = None


class AttemptsInfo(BaseModel):
    attempts: list[AttemptOut]        # del más antiguo al más reciente
    passed_on: date | None            # fecha del intento aprobado, si existe
    next_retake_on: date | None       # desde cuándo puedes volver a rendirlo (si no aprobaste)
    attempts_left_in_year: int | None # intentos que quedan en la ventana de 12 meses


class TopicIn(BaseModel):
    name: str = Field(min_length=1, max_length=300)
    parent_id: int | None = None
    weight_min: float | None = None
    weight_max: float | None = None
    position: int = 0
    active: bool = True


class TopicOut(ORM, TopicIn):
    id: int
    exam_id: int
    question_count: int = 0


# ---------- Preguntas ----------

class OptionIn(BaseModel):
    text: str = Field(min_length=1)
    is_correct: bool = False  # en Sí/No: la respuesta a la afirmación es "Sí"
    fixed_position: bool = False
    explanation: str | None = None


class OptionOut(ORM, OptionIn):
    id: int
    position: int


class QuestionIn(BaseModel):
    topic_id: int | None = None
    qtype: QType = "single"
    stem: str = Field(min_length=1)
    explanation: str | None = None
    language: str | None = None
    difficulty: int | None = None
    reference: str | None = None
    status: Literal["approved", "draft"] = "approved"
    flagged: bool = False
    notes: str | None = None
    options: list[OptionIn] = Field(min_length=2)


class QuestionPatch(BaseModel):
    topic_id: int | None = None
    flagged: bool | None = None
    notes: str | None = None
    status: Literal["approved", "draft"] | None = None


class QuestionOut(ORM):
    id: int
    exam_id: int
    topic_id: int | None
    topic_name: str | None = None
    qtype: str
    stem: str
    explanation: str | None
    select_count: int
    language: str | None
    difficulty: int | None
    origin: str
    reference: str | None
    status: str
    flagged: bool
    notes: str | None
    options: list[OptionOut]
    attempts: int = 0
    correct: int = 0


# ---------- Importación ----------

class ParsedQuestion(BaseModel):
    """Pregunta leída de un archivo, antes de guardarla."""
    index: int
    stem: str = ""
    qtype: QType = "single"
    options: list[OptionIn] = []
    explanation: str | None = None
    topic_name: str | None = None
    topic_id: int | None = None
    language: str | None = None
    difficulty: int | None = None
    reference: str | None = None
    duplicate: bool = False
    errors: list[str] = []
    warnings: list[str] = []


class ImportPreview(BaseModel):
    filename: str
    sha256: str
    format: str
    questions: list[ParsedQuestion]
    errors: list[str] = []


class ImportCommit(BaseModel):
    filename: str
    sha256: str
    skip_duplicates: bool = True
    questions: list[QuestionIn]


class ImportResult(BaseModel):
    created: int
    skipped_duplicates: int
    source_document_id: int


# ---------- Cuestionarios ----------

class QuizCreate(BaseModel):
    exam_id: int
    mode: Literal["practice", "review", "exam"] = "practice"
    topic_ids: list[int] = []
    count: int = Field(10, ge=0, description="0 = todas")
    only_flagged: bool = False
    shuffle_options: bool = True
    # Solo simulacro: minutos disponibles (None = sin límite)
    duration_minutes: int | None = Field(None, ge=1, le=600)


class ReviewSummary(BaseModel):
    """Cuántas preguntas hay en cada grupo del repaso adaptativo."""
    failed: int      # caja 1: falladas (o acertadas con duda en caja 1)
    due: int         # acertadas antes, su fecha de repaso ya llegó
    new: int         # nunca respondidas
    later: int       # postergadas: acertadas, aún no les toca
    available: int   # failed + due + new
    next_review: date | None  # próxima fecha en que vuelve una postergada


class QuizOptionView(BaseModel):
    id: int
    text: str


class QuizQuestionView(BaseModel):
    id: int
    stem: str
    qtype: str
    select_count: int
    topic_id: int | None
    topic_name: str | None
    flagged: bool
    notes: str | None
    options: list[QuizOptionView]


class AnswerFeedback(BaseModel):
    # False en un simulacro en curso: se guarda la respuesta pero no se revela si es correcta
    revealed: bool = True
    is_correct: bool
    unsure: bool
    selected_option_ids: list[int]
    no_option_ids: list[int] = []  # solo Sí/No: afirmaciones respondidas "No"
    correct_option_ids: list[int]
    explanation: str | None
    option_notes: dict[int, str] = {}  # motivo por opción, si lo tiene


class QuizSolution(BaseModel):
    correct_option_ids: list[int]
    explanation: str | None
    option_notes: dict[int, str] = {}


class QuizItemView(BaseModel):
    index: int
    question: QuizQuestionView | None  # None si la pregunta fue borrada
    answer: AnswerFeedback | None = None
    solution: QuizSolution | None = None  # solo cuando la sesión terminó


class QuizSessionOut(BaseModel):
    id: int
    exam_id: int
    exam_code: str
    mode: str
    status: str
    current_index: int
    total: int
    answered: int
    correct_count: int
    score: float | None
    started_at: datetime
    finished_at: datetime | None
    duration_minutes: int | None = None
    seconds_left: int | None = None      # simulacro en curso con límite de tiempo
    max_score: int = 1000
    passing_score: int = 700
    scaled_score: int | None = None      # puntaje estimado en escala del examen
    passed: bool | None = None


class QuizDetail(QuizSessionOut):
    items: list[QuizItemView]


class AnswerIn(BaseModel):
    question_id: int
    selected_option_ids: list[int]
    no_option_ids: list[int] = []
    unsure: bool = False
    time_ms: int | None = None


class TopicResult(BaseModel):
    topic_id: int | None
    topic_name: str
    correct: float   # en el simulacro, puntos (puede haber puntaje parcial)
    total: float
    percent: float


class QuizSummary(QuizSessionOut):
    by_topic: list[TopicResult]
    points_earned: float | None = None    # solo simulacro: puntaje parcial
    points_possible: int | None = None


# ---------- Preparación ----------

class DomainReadiness(BaseModel):
    topic_id: int | None
    name: str
    weight: float | None          # punto medio del rango oficial (p. ej. 27.5)
    answers: int                  # respuestas consideradas (las más recientes)
    correct: int
    percent: float | None         # None si hay muy pocas respuestas
    level: Literal["weak", "progress", "mastered", "insufficient"]
    questions_total: int          # preguntas aprobadas del dominio
    questions_seen: int           # cuántas has respondido al menos una vez


class ExamAttempt(BaseModel):
    id: int
    finished_at: datetime | None
    total: int
    correct_count: int
    score: float | None
    scaled_score: int | None
    passed: bool | None


class Readiness(BaseModel):
    exam_id: int
    index: float | None           # % ponderado por el peso de cada dominio
    index_scaled: int | None      # el mismo índice en escala del examen
    complete: bool                # False si algún dominio tiene pocas respuestas
    passing_score: int
    max_score: int
    min_answers: int
    recent_window: int
    domains: list[DomainReadiness]
    exams: list[ExamAttempt]      # últimos simulacros terminados (más reciente primero)
