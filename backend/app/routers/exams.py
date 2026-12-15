from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import schemas
from ..db import get_db
from ..models import Exam, Question, QuizSession, Topic
from ..services import readiness
from ..services.topics import exam_topics

router = APIRouter(prefix="/api", tags=["exámenes y tópicos"])


def _exam_out(db: Session, exam: Exam) -> schemas.ExamOut:
    nq = db.scalar(select(func.count()).select_from(Question).where(Question.exam_id == exam.id))
    ns = db.scalar(select(func.count()).select_from(QuizSession)
                   .where(QuizSession.exam_id == exam.id))
    out = schemas.ExamOut.model_validate(exam)
    out.total_questions, out.total_sessions = nq or 0, ns or 0
    return out


def get_exam_or_404(db: Session, exam_id: int) -> Exam:
    exam = db.get(Exam, exam_id)
    if exam is None:
        raise HTTPException(404, "Examen no encontrado")
    return exam


@router.get("/exams", response_model=list[schemas.ExamOut])
def list_exams(db: Session = Depends(get_db)):
    return [_exam_out(db, e) for e in db.scalars(select(Exam).order_by(Exam.code))]


@router.post("/exams", response_model=schemas.ExamOut, status_code=201)
def create_exam(data: schemas.ExamIn, db: Session = Depends(get_db)):
    exam = Exam(**data.model_dump())
    db.add(exam)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, f"Ya existe un examen con el código {data.code}")
    return _exam_out(db, exam)


@router.get("/exams/{exam_id}", response_model=schemas.ExamOut)
def get_exam(exam_id: int, db: Session = Depends(get_db)):
    return _exam_out(db, get_exam_or_404(db, exam_id))


@router.put("/exams/{exam_id}", response_model=schemas.ExamOut)
def update_exam(exam_id: int, data: schemas.ExamIn, db: Session = Depends(get_db)):
    exam = get_exam_or_404(db, exam_id)
    for k, v in data.model_dump().items():
        setattr(exam, k, v)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, f"Ya existe un examen con el código {data.code}")
    return _exam_out(db, exam)


@router.delete("/exams/{exam_id}", status_code=204)
def delete_exam(exam_id: int, db: Session = Depends(get_db)):
    db.delete(get_exam_or_404(db, exam_id))
    db.commit()


@router.get("/exams/{exam_id}/readiness", response_model=schemas.Readiness)
def exam_readiness(exam_id: int, db: Session = Depends(get_db)):
    """Preparación por dominio (respuestas recientes), índice ponderado y simulacros."""
    return readiness.compute(db, get_exam_or_404(db, exam_id))


# ---------- Tópicos ----------

@router.get("/exams/{exam_id}/topics", response_model=list[schemas.TopicOut])
def list_topics(exam_id: int, db: Session = Depends(get_db)):
    get_exam_or_404(db, exam_id)
    counts = dict(db.execute(
        select(Question.topic_id, func.count()).where(Question.exam_id == exam_id)
        .group_by(Question.topic_id)).all())
    out = []
    for t in exam_topics(db, exam_id):
        o = schemas.TopicOut.model_validate(t)
        o.question_count = counts.get(t.id, 0)
        out.append(o)
    return out


def _check_parent(db: Session, exam_id: int, parent_id: int | None, self_id: int | None = None):
    if parent_id is None:
        return
    parent = db.get(Topic, parent_id)
    if parent is None or parent.exam_id != exam_id:
        raise HTTPException(400, "El tópico padre no pertenece a este examen.")
    # evitar ciclos
    seen, cur = set(), parent
    while cur is not None:
        if cur.id == self_id or cur.id in seen:
            raise HTTPException(400, "Esa jerarquía crearía un ciclo.")
        seen.add(cur.id)
        cur = db.get(Topic, cur.parent_id) if cur.parent_id else None


@router.post("/exams/{exam_id}/topics", response_model=schemas.TopicOut, status_code=201)
def create_topic(exam_id: int, data: schemas.TopicIn, db: Session = Depends(get_db)):
    get_exam_or_404(db, exam_id)
    _check_parent(db, exam_id, data.parent_id)
    t = Topic(exam_id=exam_id, **data.model_dump())
    db.add(t)
    db.commit()
    return schemas.TopicOut.model_validate(t)


@router.put("/topics/{topic_id}", response_model=schemas.TopicOut)
def update_topic(topic_id: int, data: schemas.TopicIn, db: Session = Depends(get_db)):
    t = db.get(Topic, topic_id)
    if t is None:
        raise HTTPException(404, "Tópico no encontrado")
    _check_parent(db, t.exam_id, data.parent_id, self_id=t.id)
    for k, v in data.model_dump().items():
        setattr(t, k, v)
    db.commit()
    return schemas.TopicOut.model_validate(t)


@router.delete("/topics/{topic_id}", status_code=204)
def delete_topic(topic_id: int, db: Session = Depends(get_db)):
    t = db.get(Topic, topic_id)
    if t is None:
        raise HTTPException(404, "Tópico no encontrado")
    db.delete(t)  # subtópicos se borran en cascada; las preguntas quedan sin tópico
    db.commit()
