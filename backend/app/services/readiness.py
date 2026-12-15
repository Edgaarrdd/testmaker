"""Vista de preparación: qué tan preparado estás por dominio y en total."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import schemas
from ..models import Answer, Exam, Question, QuizSession
from .exam import as_utc, domain_weight
from .topics import domain_of, exam_topics

RECENT_WINDOW = 50  # respuestas más recientes por dominio que se consideran
MIN_ANSWERS = 5     # menos que esto: "datos insuficientes"
WEAK, MASTERED = 60.0, 80.0


def level_for(percent: float | None) -> str:
    if percent is None:
        return "insufficient"
    if percent < WEAK:
        return "weak"
    return "mastered" if percent >= MASTERED else "progress"


def compute(db: Session, exam: Exam) -> schemas.Readiness:
    topics = exam_topics(db, exam.id)
    by_id = {t.id: t for t in topics}
    domains = [t for t in topics if t.parent_id is None and t.active]

    questions = list(db.execute(
        select(Question.id, Question.topic_id, Question.status)
        .where(Question.exam_id == exam.id)).all())
    q_domain: dict[int, int | None] = {}
    for qid, topic_id, _ in questions:
        dom = domain_of(by_id, topic_id)
        q_domain[qid] = dom.id if dom else None

    # Respuestas ya corregidas: se excluyen las de simulacros en curso (aún no se revelan).
    rows = db.execute(
        select(Answer.question_id, Answer.is_correct, Answer.answered_at)
        .join(QuizSession, QuizSession.id == Answer.session_id)
        .where(QuizSession.exam_id == exam.id)
        .where((QuizSession.mode != "exam") | (QuizSession.status == "finished"))
        .order_by(Answer.answered_at.desc(), Answer.id.desc())).all()

    recent: dict[int | None, list[bool]] = {}
    seen: dict[int | None, set[int]] = {}
    for qid, ok, _ in rows:
        if qid not in q_domain:
            continue
        d = q_domain[qid]
        seen.setdefault(d, set()).add(qid)
        bucket = recent.setdefault(d, [])
        if len(bucket) < RECENT_WINDOW:
            bucket.append(bool(ok))

    approved_by_domain: dict[int | None, int] = {}
    for qid, _, status in questions:
        if status == "approved":
            d = q_domain[qid]
            approved_by_domain[d] = approved_by_domain.get(d, 0) + 1

    out: list[schemas.DomainReadiness] = []
    weighted_sum = weight_total = 0.0
    complete = bool(domains)
    for d in domains:
        answers = recent.get(d.id, [])
        correct = sum(answers)
        percent = round(100 * correct / len(answers), 1) if len(answers) >= MIN_ANSWERS else None
        w = domain_weight(d)
        if percent is None:
            complete = False
        elif w:
            weighted_sum += percent * w
            weight_total += w
        out.append(schemas.DomainReadiness(
            topic_id=d.id, name=d.name, weight=w, answers=len(answers), correct=correct,
            percent=percent, level=level_for(percent),
            questions_total=approved_by_domain.get(d.id, 0),
            questions_seen=len(seen.get(d.id, set())),
        ))

    if weight_total:
        index = round(weighted_sum / weight_total, 1)
    else:  # sin pesos: promedio simple de los dominios con datos
        vals = [r.percent for r in out if r.percent is not None]
        index = round(sum(vals) / len(vals), 1) if vals else None

    sessions = db.scalars(
        select(QuizSession)
        .where(QuizSession.exam_id == exam.id, QuizSession.mode == "exam",
               QuizSession.status == "finished")
        .order_by(QuizSession.finished_at.desc()).limit(10)).all()
    exams = []
    for s in sessions:
        scaled = round(s.score / 100 * exam.max_score) if s.score is not None else None
        exams.append(schemas.ExamAttempt(
            id=s.id, finished_at=as_utc(s.finished_at) if s.finished_at else None, total=s.total, correct_count=s.correct_count,
            score=s.score, scaled_score=scaled,
            passed=scaled >= exam.passing_score if scaled is not None else None))

    return schemas.Readiness(
        exam_id=exam.id, index=index,
        index_scaled=round(index / 100 * exam.max_score) if index is not None else None,
        complete=complete, passing_score=exam.passing_score, max_score=exam.max_score,
        min_answers=MIN_ANSWERS, recent_window=RECENT_WINDOW, domains=out, exams=exams,
    )
