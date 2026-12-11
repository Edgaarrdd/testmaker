"""Carga AZ-900 con su temario la primera vez que la base está vacía."""
import json
from pathlib import Path

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .db import SessionLocal
from .models import Exam, Topic

SEED_DIR = Path(__file__).resolve().parent / "seed_data"


def load_exam(db: Session, path: Path) -> Exam:
    data = json.loads(path.read_text(encoding="utf-8"))
    topics = data.pop("topics", [])
    exam = Exam(**data)
    db.add(exam)
    db.flush()
    for i, dom in enumerate(topics):
        parent = Topic(exam_id=exam.id, name=dom["name"], weight_min=dom.get("weight_min"),
                       weight_max=dom.get("weight_max"), position=i)
        db.add(parent)
        db.flush()
        for j, child in enumerate(dom.get("children", [])):
            db.add(Topic(exam_id=exam.id, parent_id=parent.id, name=child, position=j))
    return exam


def seed_if_empty(db: Session) -> bool:
    if db.scalar(select(func.count()).select_from(Exam)):
        return False
    for path in sorted(SEED_DIR.glob("*.json")):
        load_exam(db, path)
    db.commit()
    return True


if __name__ == "__main__":
    with SessionLocal() as db:
        print("Datos iniciales cargados." if seed_if_empty(db) else "La base ya tiene exámenes.")
