from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import schemas
from ..config import MAX_UPLOAD_MB
from ..db import get_db
from ..importers.common import question_hash, sha256_bytes
from ..importers.registry import UnsupportedFormat, parse_file
from ..models import Question, SourceDocument
from ..services.topics import exam_topics, match_topic
from .exams import get_exam_or_404
from .questions import apply_question, validate_question

router = APIRouter(prefix="/api", tags=["importación"])

TEMPLATES_DIR = Path(__file__).resolve().parent.parent / "template_files"
TEMPLATES = {"md": "plantilla.md", "csv": "plantilla.csv", "json": "plantilla.json"}


@router.get("/templates/{fmt}")
def download_template(fmt: str):
    name = TEMPLATES.get(fmt)
    if name is None:
        raise HTTPException(404, "Plantilla no encontrada (usa md, csv o json)")
    return FileResponse(TEMPLATES_DIR / name, filename=name)


@router.post("/exams/{exam_id}/imports/preview", response_model=schemas.ImportPreview)
async def preview_import(exam_id: int, file: UploadFile = File(...),
                         db: Session = Depends(get_db)):
    get_exam_or_404(db, exam_id)
    data = await file.read(MAX_UPLOAD_MB * 1024 * 1024 + 1)
    if len(data) > MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(413, f"El archivo supera {MAX_UPLOAD_MB} MB.")
    filename = Path(file.filename or "archivo").name
    try:
        fmt, questions, errors = parse_file(filename, data)
    except UnsupportedFormat as e:
        raise HTTPException(415, str(e))

    topics = exam_topics(db, exam_id)
    existing = set(db.scalars(select(Question.stem_hash).where(Question.exam_id == exam_id)))
    seen_in_file: set[str] = set()
    for pq in questions:
        if pq.topic_name:
            t = match_topic(topics, pq.topic_name)
            if t:
                pq.topic_id = t.id
            else:
                pq.warnings.append(f"No se encontró el tópico '{pq.topic_name}'; elige uno.")
        h = (question_hash(pq.qtype, pq.stem, [o.text for o in pq.options])
             if pq.stem else None)
        if h and (h in existing or h in seen_in_file):
            pq.duplicate = True
        if h:
            seen_in_file.add(h)
    return schemas.ImportPreview(filename=filename, sha256=sha256_bytes(data), format=fmt,
                                 questions=questions, errors=errors)


@router.post("/exams/{exam_id}/imports/commit", response_model=schemas.ImportResult)
def commit_import(exam_id: int, data: schemas.ImportCommit, db: Session = Depends(get_db)):
    get_exam_or_404(db, exam_id)
    for i, qin in enumerate(data.questions, start=1):
        try:
            validate_question(db, exam_id, qin)
        except HTTPException as e:
            raise HTTPException(400, f"Pregunta {i}: {e.detail}")

    doc = SourceDocument(exam_id=exam_id, filename=data.filename, kind="template",
                         sha256=data.sha256)
    db.add(doc)
    db.flush()
    existing = set(db.scalars(select(Question.stem_hash).where(Question.exam_id == exam_id)))
    created = skipped = 0
    for qin in data.questions:
        h = question_hash(qin.qtype, qin.stem, [o.text for o in qin.options])
        if data.skip_duplicates and h in existing:
            skipped += 1
            continue
        q = Question(exam_id=exam_id, origin="template", source_document_id=doc.id)
        apply_question(q, qin)
        db.add(q)
        existing.add(h)
        created += 1
    db.commit()
    return schemas.ImportResult(created=created, skipped_duplicates=skipped,
                                source_document_id=doc.id)
