import random
from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .. import schemas
from ..models import Answer, Exam, Question, QuestionStats, QuizSession
from . import leitner, review
from .topics import domain_of, exam_topics, with_descendants


def create_session(db: Session, data: schemas.QuizCreate, rng: random.Random | None = None
                   ) -> QuizSession:
    rng = rng or random.Random()
    exam = db.get(Exam, data.exam_id)
    if exam is None:
        raise HTTPException(404, "Examen no encontrado")

    topic_ids = (with_descendants(exam_topics(db, exam.id), data.topic_ids)
                 if data.topic_ids else None)
    questions = review.load_candidates(db, exam.id, topic_ids, data.only_flagged)
    if not questions:
        raise HTTPException(400, "No hay preguntas aprobadas que cumplan esos filtros.")

    if data.mode == "review":
        plan = review.build_plan(questions)
        questions = review.select_questions(questions, data.count, rng=rng)
        if not questions:
            when = (f" La próxima vuelve el {plan.next_review:%d-%m-%Y}."
                    if plan.next_review else "")
            raise HTTPException(400, "¡Al día! No tienes preguntas falladas, vencidas ni "
                                     f"nuevas en estos tópicos.{when}")
    else:
        rng.shuffle(questions)
        if data.count:
            questions = questions[: data.count]

    items = []
    for q in questions:
        opts = list(q.options)
        if data.shuffle_options:
            movable = [o for o in opts if not o.fixed_position]
            rng.shuffle(movable)
            it = iter(movable)
            opts = [o if o.fixed_position else next(it) for o in opts]
        items.append({"question_id": q.id, "option_ids": [o.id for o in opts]})

    session = QuizSession(
        exam_id=exam.id, mode=data.mode, items=items, total=len(items),
        config=data.model_dump(exclude={"exam_id"}),
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def _session_out(db: Session, s: QuizSession) -> dict:
    exam = db.get(Exam, s.exam_id)
    return dict(
        id=s.id, exam_id=s.exam_id, exam_code=exam.code if exam else "?", mode=s.mode,
        status=s.status, current_index=s.current_index, total=s.total,
        answered=len(s.answers), correct_count=s.correct_count, score=s.score,
        started_at=s.started_at, finished_at=s.finished_at,
    )


def session_summary_out(db: Session, s: QuizSession) -> schemas.QuizSessionOut:
    return schemas.QuizSessionOut(**_session_out(db, s))


def _feedback(q: Question, a: Answer) -> schemas.AnswerFeedback:
    return schemas.AnswerFeedback(
        is_correct=a.is_correct, unsure=a.unsure,
        selected_option_ids=list(a.selected_option_ids),
        correct_option_ids=[o.id for o in q.options if o.is_correct],
        explanation=q.explanation,
    )


def get_detail(db: Session, s: QuizSession) -> schemas.QuizDetail:
    qids = [it["question_id"] for it in s.items]
    qs = {q.id: q for q in db.scalars(
        select(Question).where(Question.id.in_(qids))
        .options(selectinload(Question.options), selectinload(Question.topic)))}
    answers = {a.question_id: a for a in s.answers}

    items = []
    for idx, it in enumerate(s.items):
        q = qs.get(it["question_id"])
        if q is None:
            items.append(schemas.QuizItemView(index=idx, question=None))
            continue
        by_id = {o.id: o for o in q.options}
        ordered = [by_id[i] for i in it["option_ids"] if i in by_id]
        ordered += [o for o in q.options if o.id not in it["option_ids"]]  # opciones nuevas
        view = schemas.QuizQuestionView(
            id=q.id, stem=q.stem, qtype=q.qtype, select_count=q.select_count,
            topic_id=q.topic_id, topic_name=q.topic.name if q.topic else None,
            flagged=q.flagged, notes=q.notes,
            options=[schemas.QuizOptionView(id=o.id, text=o.text) for o in ordered],
        )
        a = answers.get(q.id)
        items.append(schemas.QuizItemView(index=idx, question=view,
                                          answer=_feedback(q, a) if a else None))
    return schemas.QuizDetail(**_session_out(db, s), items=items)


def answer(db: Session, s: QuizSession, data: schemas.AnswerIn) -> schemas.AnswerFeedback:
    if s.status != "in_progress":
        raise HTTPException(400, "La sesión ya terminó.")
    positions = [i for i, it in enumerate(s.items) if it["question_id"] == data.question_id]
    if not positions:
        raise HTTPException(400, "La pregunta no pertenece a esta sesión.")
    if any(a.question_id == data.question_id for a in s.answers):
        raise HTTPException(409, "Esa pregunta ya fue respondida.")
    q = db.scalar(select(Question).where(Question.id == data.question_id)
                  .options(selectinload(Question.options)))
    if q is None:
        raise HTTPException(404, "La pregunta fue eliminada.")

    valid_ids = {o.id for o in q.options}
    selected = set(data.selected_option_ids)
    if not selected:
        raise HTTPException(400, "Selecciona al menos una alternativa.")
    if not selected <= valid_ids:
        raise HTTPException(400, "Alternativa inválida.")
    correct_ids = {o.id for o in q.options if o.is_correct}
    is_correct = selected == correct_ids

    a = Answer(session_id=s.id, question_id=q.id, selected_option_ids=sorted(selected),
               is_correct=is_correct, unsure=data.unsure, time_ms=data.time_ms)
    s.answers.append(a)
    if is_correct:
        s.correct_count += 1
    s.current_index = max(s.current_index, positions[0] + 1)

    stats = db.get(QuestionStats, q.id) or QuestionStats(question_id=q.id)
    leitner.apply_answer(stats, is_correct, data.unsure)
    db.add(stats)
    db.commit()
    return _feedback(q, a)


def finish(db: Session, s: QuizSession) -> QuizSession:
    if s.status != "finished":
        s.status = "finished"
        s.finished_at = datetime.now(timezone.utc)
        answered = len(s.answers)
        s.score = round(100 * s.correct_count / answered, 1) if answered else 0.0
        db.commit()
    return s


def summary(db: Session, s: QuizSession) -> schemas.QuizSummary:
    topics = exam_topics(db, s.exam_id)
    by_id = {t.id: t for t in topics}
    q_topic = dict(db.execute(
        select(Question.id, Question.topic_id)
        .where(Question.id.in_([a.question_id for a in s.answers]))).all())

    agg: dict[int | None, list[int]] = {}
    for a in s.answers:
        dom = domain_of(by_id, q_topic.get(a.question_id))
        key = dom.id if dom else None
        c = agg.setdefault(key, [0, 0])
        c[0] += int(a.is_correct)
        c[1] += 1
    order = {t.id: (t.position, t.id) for t in topics}
    rows = [
        schemas.TopicResult(
            topic_id=k, topic_name=by_id[k].name if k in by_id else "Sin tópico",
            correct=c, total=t, percent=round(100 * c / t, 1),
        )
        for k, (c, t) in sorted(agg.items(), key=lambda kv: order.get(kv[0], (9999, 0)))
    ]
    return schemas.QuizSummary(**_session_out(db, s), by_topic=rows)
