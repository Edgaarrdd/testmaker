from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .. import schemas
from ..db import get_db
from ..models import QuizSession
from ..services import quiz as svc
from ..services import review
from ..services.topics import exam_topics, with_descendants

router = APIRouter(prefix="/api/quizzes", tags=["cuestionarios"])


def _get(db: Session, session_id: int) -> QuizSession:
    s = db.scalar(select(QuizSession).where(QuizSession.id == session_id)
                  .options(selectinload(QuizSession.answers)))
    if s is None:
        raise HTTPException(404, "Sesión no encontrada")
    return s


@router.post("", response_model=schemas.QuizDetail, status_code=201)
def create_quiz(data: schemas.QuizCreate, db: Session = Depends(get_db)):
    s = svc.create_session(db, data)
    return svc.get_detail(db, _get(db, s.id))


@router.get("/review-summary", response_model=schemas.ReviewSummary)
def review_summary(exam_id: int, topic_ids: list[int] = Query(default=[]),
                   only_flagged: bool = False, db: Session = Depends(get_db)):
    """Cuántas preguntas falladas, vencidas, nuevas y postergadas hay para esos filtros."""
    ids = with_descendants(exam_topics(db, exam_id), topic_ids) if topic_ids else None
    plan = review.build_plan(review.load_candidates(db, exam_id, ids, only_flagged))
    return schemas.ReviewSummary(
        failed=plan.count(review.FAILED), due=plan.count(review.DUE),
        new=plan.count(review.NEW), later=plan.count(review.LATER),
        available=plan.available, next_review=plan.next_review,
    )


@router.get("", response_model=list[schemas.QuizSessionOut])
def list_quizzes(exam_id: int | None = None, status: str | None = None,
                 db: Session = Depends(get_db)):
    stmt = (select(QuizSession).options(selectinload(QuizSession.answers))
            .order_by(QuizSession.started_at.desc()))
    if exam_id is not None:
        stmt = stmt.where(QuizSession.exam_id == exam_id)
    if status:
        stmt = stmt.where(QuizSession.status == status)
    return [svc.session_summary_out(db, svc.expire_if_needed(db, s)) for s in list(db.scalars(stmt))]


@router.get("/{session_id}", response_model=schemas.QuizDetail)
def get_quiz(session_id: int, db: Session = Depends(get_db)):
    s = svc.expire_if_needed(db, _get(db, session_id))
    return svc.get_detail(db, _get(db, s.id))


@router.post("/{session_id}/answers", response_model=schemas.AnswerFeedback)
def answer_question(session_id: int, data: schemas.AnswerIn, db: Session = Depends(get_db)):
    return svc.answer(db, _get(db, session_id), data)


@router.post("/{session_id}/finish", response_model=schemas.QuizSummary)
def finish_quiz(session_id: int, db: Session = Depends(get_db)):
    s = svc.finish(db, _get(db, session_id))
    return svc.summary(db, _get(db, s.id))


@router.get("/{session_id}/summary", response_model=schemas.QuizSummary)
def quiz_summary(session_id: int, db: Session = Depends(get_db)):
    return svc.summary(db, _get(db, session_id))


@router.delete("/{session_id}", status_code=204)
def delete_quiz(session_id: int, db: Session = Depends(get_db)):
    db.delete(_get(db, session_id))
    db.commit()
