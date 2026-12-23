from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from .. import schemas
from ..db import get_db
from ..importers.common import FIXED_PATTERNS, question_hash
from ..models import Option, Question, Topic
from ..services.topics import exam_topics, with_descendants
from .exams import get_exam_or_404

router = APIRouter(prefix="/api", tags=["preguntas"])


def question_out(q: Question) -> schemas.QuestionOut:
    return schemas.QuestionOut(
        id=q.id, exam_id=q.exam_id, topic_id=q.topic_id,
        topic_name=q.topic.name if q.topic else None, qtype=q.qtype, stem=q.stem,
        explanation=q.explanation, select_count=q.select_count, language=q.language,
        difficulty=q.difficulty, origin=q.origin, reference=q.reference, status=q.status,
        flagged=q.flagged, notes=q.notes,
        options=[schemas.OptionOut.model_validate(o) for o in q.options],
        attempts=q.stats.attempts if q.stats else 0,
        correct=q.stats.correct if q.stats else 0,
    )


def validate_question(db: Session, exam_id: int, data: schemas.QuestionIn) -> None:
    n_correct = sum(o.is_correct for o in data.options)
    if data.qtype != "yes_no" and n_correct == 0:
        raise HTTPException(400, "Marca al menos una alternativa correcta.")
    if data.qtype in ("single", "true_false") and n_correct != 1:
        raise HTTPException(400, "Este tipo de pregunta admite solo una alternativa correcta.")
    if data.qtype == "true_false" and len(data.options) != 2:
        raise HTTPException(400, "Verdadero/Falso necesita exactamente 2 alternativas.")
    if data.topic_id is not None:
        t = db.get(Topic, data.topic_id)
        if t is None or t.exam_id != exam_id:
            raise HTTPException(400, "El tópico no pertenece a este examen.")


def apply_question(q: Question, data: schemas.QuestionIn) -> None:
    q.topic_id = data.topic_id
    q.qtype = data.qtype
    q.stem = data.stem.strip()
    q.stem_hash = question_hash(q.qtype, q.stem, [o.text for o in data.options])
    q.explanation = (data.explanation or "").strip() or None
    q.select_count = (len(data.options) if data.qtype == "yes_no"
                      else max(1, sum(o.is_correct for o in data.options)))
    q.language, q.difficulty, q.reference = data.language, data.difficulty, data.reference
    q.status, q.flagged, q.notes = data.status, data.flagged, data.notes
    # Se reutilizan las filas existentes para conservar sus id (sesiones en curso).
    existing = list(q.options)
    for i, o in enumerate(data.options):
        fixed = o.fixed_position or data.qtype == "true_false" or bool(FIXED_PATTERNS.search(o.text))
        opt = existing[i] if i < len(existing) else Option()
        opt.text, opt.is_correct, opt.position, opt.fixed_position = (
            o.text.strip(), o.is_correct, i, fixed)
        opt.explanation = (o.explanation or "").strip() or None
        if i >= len(existing):
            q.options.append(opt)
    for extra in existing[len(data.options):]:
        q.options.remove(extra)


def _load(db: Session, question_id: int) -> Question:
    q = db.scalar(select(Question).where(Question.id == question_id).options(
        selectinload(Question.options), selectinload(Question.topic),
        selectinload(Question.stats)))
    if q is None:
        raise HTTPException(404, "Pregunta no encontrada")
    return q


@router.get("/exams/{exam_id}/questions", response_model=list[schemas.QuestionOut])
def list_questions(
    exam_id: int,
    topic_id: int | None = None,
    status: str | None = None,
    flagged: bool | None = None,
    q: str | None = Query(None, description="Texto a buscar en el enunciado"),
    db: Session = Depends(get_db),
):
    get_exam_or_404(db, exam_id)
    stmt = (select(Question).where(Question.exam_id == exam_id).order_by(Question.id)
            .options(selectinload(Question.options), selectinload(Question.topic),
                     selectinload(Question.stats)))
    if topic_id == 0:
        stmt = stmt.where(Question.topic_id.is_(None))
    elif topic_id is not None:
        ids = with_descendants(exam_topics(db, exam_id), [topic_id])
        stmt = stmt.where(Question.topic_id.in_(ids))
    if status:
        stmt = stmt.where(Question.status == status)
    if flagged is not None:
        stmt = stmt.where(Question.flagged.is_(flagged))
    if q:
        like = f"%{q}%"
        stmt = stmt.where(or_(Question.stem.ilike(like), Question.explanation.ilike(like)))
    return [question_out(x) for x in db.scalars(stmt)]


@router.post("/exams/{exam_id}/questions", response_model=schemas.QuestionOut, status_code=201)
def create_question(exam_id: int, data: schemas.QuestionIn, db: Session = Depends(get_db)):
    get_exam_or_404(db, exam_id)
    validate_question(db, exam_id, data)
    q = Question(exam_id=exam_id, origin="manual")
    apply_question(q, data)
    db.add(q)
    db.commit()
    return question_out(_load(db, q.id))


@router.get("/questions/{question_id}", response_model=schemas.QuestionOut)
def get_question(question_id: int, db: Session = Depends(get_db)):
    return question_out(_load(db, question_id))


@router.put("/questions/{question_id}", response_model=schemas.QuestionOut)
def update_question(question_id: int, data: schemas.QuestionIn, db: Session = Depends(get_db)):
    q = _load(db, question_id)
    validate_question(db, q.exam_id, data)
    apply_question(q, data)
    db.commit()
    return question_out(_load(db, question_id))


@router.patch("/questions/{question_id}", response_model=schemas.QuestionOut)
def patch_question(question_id: int, data: schemas.QuestionPatch, db: Session = Depends(get_db)):
    q = _load(db, question_id)
    changes = data.model_dump(exclude_unset=True)
    if "topic_id" in changes and changes["topic_id"] is not None:
        t = db.get(Topic, changes["topic_id"])
        if t is None or t.exam_id != q.exam_id:
            raise HTTPException(400, "El tópico no pertenece a este examen.")
    for k, v in changes.items():
        setattr(q, k, v)
    db.commit()
    return question_out(_load(db, question_id))


@router.delete("/questions/{question_id}", status_code=204)
def delete_question(question_id: int, db: Session = Depends(get_db)):
    db.delete(_load(db, question_id))
    db.commit()
