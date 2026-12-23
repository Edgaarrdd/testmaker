import random
from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .. import schemas
from ..models import Answer, Exam, Question, QuestionStats, QuizSession
from . import exam as exam_svc
from . import scoring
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

    if data.mode == "exam":
        questions = exam_svc.select_weighted(questions, exam_topics(db, exam.id),
                                             data.count, rng=rng)
    elif data.mode == "review":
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


def _duration(s: QuizSession) -> int | None:
    return (s.config or {}).get("duration_minutes") if s.mode == "exam" else None


def _session_out(db: Session, s: QuizSession) -> dict:
    exam = db.get(Exam, s.exam_id)
    max_score = exam.max_score if exam else 1000
    passing = exam.passing_score if exam else 700
    scaled = passed = None
    if s.mode == "exam" and s.status == "finished" and s.score is not None:
        scaled = round(s.score / 100 * max_score)
        passed = scaled >= passing
    duration = _duration(s)
    return dict(
        id=s.id, exam_id=s.exam_id, exam_code=exam.code if exam else "?", mode=s.mode,
        status=s.status, current_index=s.current_index, total=s.total,
        answered=len(s.answers), correct_count=s.correct_count, score=s.score,
        started_at=exam_svc.as_utc(s.started_at),
        finished_at=exam_svc.as_utc(s.finished_at) if s.finished_at else None,
        duration_minutes=duration,
        seconds_left=(exam_svc.seconds_left(s.started_at, duration)
                      if s.status == "in_progress" else None),
        max_score=max_score, passing_score=passing, scaled_score=scaled, passed=passed,
    )


def expire_if_needed(db: Session, s: QuizSession) -> QuizSession:
    """Un simulacro cuyo tiempo se acabó se entrega automáticamente."""
    if (s.mode == "exam" and s.status == "in_progress"
            and exam_svc.is_expired(s.started_at, _duration(s), exam_svc.GRACE_SECONDS)):
        finish(db, s)
    return s


def session_summary_out(db: Session, s: QuizSession) -> schemas.QuizSessionOut:
    return schemas.QuizSessionOut(**_session_out(db, s))


def _option_notes(q: Question) -> dict[int, str]:
    return {o.id: o.explanation for o in q.options if o.explanation}


def _feedback(q: Question, a: Answer, reveal: bool = True) -> schemas.AnswerFeedback:
    if not reveal:  # simulacro en curso: solo lo que elegiste
        return schemas.AnswerFeedback(
            revealed=False, is_correct=False, unsure=a.unsure,
            selected_option_ids=list(a.selected_option_ids),
            no_option_ids=list(a.no_option_ids or []),
            correct_option_ids=[], explanation=None)
    return schemas.AnswerFeedback(
        is_correct=a.is_correct, unsure=a.unsure,
        selected_option_ids=list(a.selected_option_ids),
        no_option_ids=list(a.no_option_ids or []),
        correct_option_ids=[o.id for o in q.options if o.is_correct],
        explanation=q.explanation, option_notes=_option_notes(q),
    )


def get_detail(db: Session, s: QuizSession) -> schemas.QuizDetail:
    qids = [it["question_id"] for it in s.items]
    qs = {q.id: q for q in db.scalars(
        select(Question).where(Question.id.in_(qids))
        .options(selectinload(Question.options), selectinload(Question.topic)))}
    answers = {a.question_id: a for a in s.answers}
    reveal = not (s.mode == "exam" and s.status == "in_progress")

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
        solution = (schemas.QuizSolution(
            correct_option_ids=[o.id for o in q.options if o.is_correct],
            explanation=q.explanation,
            option_notes=_option_notes(q)) if s.status == "finished" else None)
        items.append(schemas.QuizItemView(index=idx, question=view,
                                          answer=_feedback(q, a, reveal) if a else None,
                                          solution=solution))
    return schemas.QuizDetail(**_session_out(db, s), items=items)


def answer(db: Session, s: QuizSession, data: schemas.AnswerIn) -> schemas.AnswerFeedback:
    expire_if_needed(db, s)
    if s.status != "in_progress":
        raise HTTPException(400, "La sesión ya terminó." if s.mode != "exam"
                            else "Se acabó el tiempo: el simulacro se entregó.")
    positions = [i for i, it in enumerate(s.items) if it["question_id"] == data.question_id]
    if not positions:
        raise HTTPException(400, "La pregunta no pertenece a esta sesión.")
    existing = next((a for a in s.answers if a.question_id == data.question_id), None)
    if existing is not None and s.mode != "exam":
        raise HTTPException(409, "Esa pregunta ya fue respondida.")
    q = db.scalar(select(Question).where(Question.id == data.question_id)
                  .options(selectinload(Question.options)))
    if q is None:
        raise HTTPException(404, "La pregunta fue eliminada.")

    valid_ids = {o.id for o in q.options}
    selected = set(data.selected_option_ids)
    said_no = set(data.no_option_ids)
    if not selected | said_no <= valid_ids:
        raise HTTPException(400, "Alternativa inválida.")
    if q.qtype == "yes_no":
        if selected & said_no:
            raise HTTPException(400, "Una afirmación no puede ser Sí y No a la vez.")
        if not selected | said_no:
            raise HTTPException(400, "Responde al menos una afirmación.")
        if s.mode != "exam" and selected | said_no != valid_ids:
            raise HTTPException(400, "Responde Sí o No en todas las afirmaciones.")
    else:
        if said_no:
            raise HTTPException(400, "Solo las preguntas Sí/No admiten respuestas No.")
        if not selected:
            raise HTTPException(400, "Selecciona al menos una alternativa.")
    is_correct = scoring.is_correct(q, selected, said_no)
    no_ids = sorted(said_no) if q.qtype == "yes_no" else None

    if s.mode == "exam":
        # En el simulacro la respuesta se puede cambiar hasta entregar; no se corrige
        # ni se actualiza el repaso hasta el final.
        if existing is None:
            existing = Answer(session_id=s.id, question_id=q.id)
            s.answers.append(existing)
        existing.selected_option_ids = sorted(selected)
        existing.no_option_ids = no_ids
        existing.is_correct = is_correct
        existing.unsure = data.unsure
        existing.time_ms = (existing.time_ms or 0) + (data.time_ms or 0)
        db.commit()
        return _feedback(q, existing, reveal=False)

    a = Answer(session_id=s.id, question_id=q.id, selected_option_ids=sorted(selected),
               no_option_ids=no_ids, is_correct=is_correct, unsure=data.unsure, time_ms=data.time_ms)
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
        if s.mode == "exam":
            # Se corrige todo al entregar; las no respondidas valen 0. El puntaje usa
            # crédito parcial (un punto por cada parte correcta), como Microsoft.
            s.correct_count = sum(a.is_correct for a in s.answers)
            for a in s.answers:
                stats = db.get(QuestionStats, a.question_id) or QuestionStats(
                    question_id=a.question_id)
                leitner.apply_answer(stats, a.is_correct, a.unsure)
                db.add(stats)
            earned, possible = _exam_points(db, s)
            s.score = round(100 * earned / possible, 1) if possible else 0.0
        else:
            answered = len(s.answers)
            s.score = round(100 * s.correct_count / answered, 1) if answered else 0.0
        db.commit()
    return s


def _exam_grades(db: Session, s: QuizSession) -> list[tuple[int, float, int]]:
    """(question_id, puntos obtenidos, puntos posibles) de cada pregunta del simulacro."""
    qids = [it["question_id"] for it in s.items]
    qs = {q.id: q for q in db.scalars(select(Question).where(Question.id.in_(qids))
                                       .options(selectinload(Question.options)))}
    answers = {a.question_id: a for a in s.answers}
    out = []
    for qid in qids:
        q = qs.get(qid)
        if q is None:  # pregunta borrada después
            continue
        out.append((qid, scoring.answer_points(q, answers.get(qid)), scoring.question_points(q)))
    return out


def _exam_points(db: Session, s: QuizSession) -> tuple[float, int]:
    grades = _exam_grades(db, s)
    return sum(g[1] for g in grades), sum(g[2] for g in grades)


def summary(db: Session, s: QuizSession) -> schemas.QuizSummary:
    topics = exam_topics(db, s.exam_id)
    by_id = {t.id: t for t in topics}
    # En el simulacro cuentan todas las preguntas (las no respondidas como incorrectas).
    if s.mode == "exam":
        graded = _exam_grades(db, s)
    else:
        graded = [(a.question_id, float(a.is_correct), 1) for a in s.answers]
    q_topic = dict(db.execute(
        select(Question.id, Question.topic_id)
        .where(Question.id.in_([g[0] for g in graded]))).all())

    agg: dict[int | None, list[float]] = {}
    for qid, earned, possible in graded:
        if qid not in q_topic:  # pregunta borrada
            continue
        dom = domain_of(by_id, q_topic.get(qid))
        key = dom.id if dom else None
        c = agg.setdefault(key, [0.0, 0.0])
        c[0] += earned
        c[1] += possible
    order = {t.id: (t.position, t.id) for t in topics}
    rows = [
        schemas.TopicResult(
            topic_id=k, topic_name=by_id[k].name if k in by_id else "Sin tópico",
            correct=c, total=t, percent=round(100 * c / t, 1),
        )
        for k, (c, t) in sorted(agg.items(), key=lambda kv: order.get(kv[0], (9999, 0)))
    ]
    points = {}
    if s.mode == "exam" and s.status == "finished":
        earned = sum(g[1] for g in graded)
        possible = sum(g[2] for g in graded)
        points = dict(points_earned=earned, points_possible=possible)
    return schemas.QuizSummary(**_session_out(db, s), by_topic=rows, **points)
