from sqlalchemy import select
from sqlalchemy.orm import Session

from ..importers.common import normalize_text
from ..models import Topic


def exam_topics(db: Session, exam_id: int) -> list[Topic]:
    return list(db.scalars(select(Topic).where(Topic.exam_id == exam_id)
                           .order_by(Topic.position, Topic.id)))


def with_descendants(topics: list[Topic], ids: list[int]) -> set[int]:
    children: dict[int | None, list[int]] = {}
    for t in topics:
        children.setdefault(t.parent_id, []).append(t.id)
    out: set[int] = set()
    stack = list(ids)
    while stack:
        tid = stack.pop()
        if tid in out:
            continue
        out.add(tid)
        stack.extend(children.get(tid, []))
    return out


def domain_of(topics_by_id: dict[int, Topic], topic_id: int | None) -> Topic | None:
    """Devuelve el tópico raíz (dominio) de un tópico."""
    t = topics_by_id.get(topic_id) if topic_id else None
    seen: set[int] = set()
    while t is not None and t.parent_id in topics_by_id and t.id not in seen:
        seen.add(t.id)
        t = topics_by_id[t.parent_id]
    return t


def match_topic(topics: list[Topic], name: str | None) -> Topic | None:
    """Busca un tópico por nombre (sin mayúsculas ni tildes); prefiere coincidencia exacta."""
    if not name:
        return None
    n = normalize_text(name)
    exact = [t for t in topics if normalize_text(t.name) == n]
    if exact:
        return exact[0]
    partial = [t for t in topics if n and (n in normalize_text(t.name))]
    return partial[0] if len(partial) == 1 else None
