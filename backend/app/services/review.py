"""Selección adaptativa de preguntas para el modo repaso.

Prioridades (de mayor a menor):
  1. Falladas: preguntas en la caja 1 de Leitner (fallaste la última vez, o acertaste
     sin estar seguro estando en la caja 1). Siempre disponibles, sin esperar fecha.
  2. Vencidas: preguntas que acertaste antes y cuya fecha de repaso ya llegó.
  3. Nuevas: nunca respondidas.
Las acertadas cuya fecha de repaso aún no llega quedan POSTERGADAS (no salen).

Dentro de cada grupo se priorizan los tópicos más débiles (menor % de aciertos),
con algo de azar para no repetir siempre el mismo orden.
"""
import random
from dataclasses import dataclass, field
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..models import Question, QuestionStats

FAILED, DUE, NEW, LATER = "failed", "due", "new", "later"
BUCKET_ORDER = (FAILED, DUE, NEW)
UNSEEN_TOPIC_ACCURACY = 0.5  # tópico sin respuestas: punto medio


def classify(stats: QuestionStats | None, today: date) -> str:
    if stats is None or not stats.attempts:
        return NEW
    if (stats.box or 1) <= 1:
        return FAILED
    if stats.next_review is None or stats.next_review <= today:
        return DUE
    return LATER


@dataclass
class ReviewPlan:
    buckets: dict[str, list[Question]] = field(default_factory=dict)
    next_review: date | None = None  # la fecha más próxima entre las postergadas

    def count(self, bucket: str) -> int:
        return len(self.buckets.get(bucket, []))

    @property
    def available(self) -> int:
        return sum(self.count(b) for b in BUCKET_ORDER)


def topic_accuracy(questions: list[Question]) -> dict[int | None, float]:
    totals: dict[int | None, list[int]] = {}
    for q in questions:
        if q.stats and q.stats.attempts:
            t = totals.setdefault(q.topic_id, [0, 0])
            t[0] += q.stats.correct or 0
            t[1] += q.stats.attempts
    return {k: c / a for k, (c, a) in totals.items() if a}


def build_plan(questions: list[Question], today: date | None = None) -> ReviewPlan:
    today = today or date.today()
    plan = ReviewPlan(buckets={b: [] for b in (*BUCKET_ORDER, LATER)})
    for q in questions:
        b = classify(q.stats, today)
        plan.buckets[b].append(q)
        if b == LATER and q.stats and q.stats.next_review:
            if plan.next_review is None or q.stats.next_review < plan.next_review:
                plan.next_review = q.stats.next_review
    return plan


def select_questions(questions: list[Question], count: int, today: date | None = None,
                     rng: random.Random | None = None) -> list[Question]:
    """Devuelve hasta `count` preguntas (0 = todas las disponibles) en orden de prioridad."""
    rng = rng or random.Random()
    plan = build_plan(questions, today)
    acc = topic_accuracy(questions)

    def weakness_key(q: Question) -> float:
        # menor % de aciertos del tópico = antes; el azar mezcla tópicos parecidos
        return acc.get(q.topic_id, UNSEEN_TOPIC_ACCURACY) + rng.uniform(0, 0.15)

    ordered: list[Question] = []
    for b in BUCKET_ORDER:
        group = plan.buckets[b]
        rng.shuffle(group)
        if b != FAILED:  # las falladas van todas primero, en orden aleatorio
            group.sort(key=weakness_key)
        ordered.extend(group)
    selected = ordered[:count] if count else ordered
    rng.shuffle(selected)  # que la sesión no se vea "ordenada por dificultad"
    return selected


def load_candidates(db: Session, exam_id: int, topic_ids: set[int] | None,
                    only_flagged: bool = False) -> list[Question]:
    stmt = (select(Question)
            .where(Question.exam_id == exam_id, Question.status == "approved")
            .options(selectinload(Question.options), selectinload(Question.stats)))
    if topic_ids is not None:
        stmt = stmt.where(Question.topic_id.in_(topic_ids))
    if only_flagged:
        stmt = stmt.where(Question.flagged.is_(True))
    return list(db.scalars(stmt))
