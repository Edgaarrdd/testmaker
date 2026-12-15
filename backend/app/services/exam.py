"""Simulacro de examen: reparto de preguntas según el peso de cada dominio."""
import random
from datetime import datetime, timedelta, timezone

from ..models import Question, Topic
from .topics import domain_of

GRACE_SECONDS = 30  # margen para respuestas que llegan justo al acabarse el tiempo


def as_utc(dt: datetime) -> datetime:
    """SQLite devuelve fechas sin zona horaria; se interpretan como UTC."""
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt


def domain_weight(t: Topic) -> float | None:
    if t.weight_min is None and t.weight_max is None:
        return None
    lo = t.weight_min if t.weight_min is not None else t.weight_max
    hi = t.weight_max if t.weight_max is not None else t.weight_min
    return (lo + hi) / 2


def seconds_left(started_at: datetime, duration_minutes: int | None,
                 now: datetime | None = None) -> int | None:
    if not duration_minutes:
        return None
    now = now or datetime.now(timezone.utc)
    end = as_utc(started_at) + timedelta(minutes=duration_minutes)
    return max(0, int((end - now).total_seconds()))


def is_expired(started_at: datetime, duration_minutes: int | None, grace: int = 0,
               now: datetime | None = None) -> bool:
    if not duration_minutes:
        return False
    now = now or datetime.now(timezone.utc)
    end = as_utc(started_at) + timedelta(minutes=duration_minutes, seconds=grace)
    return now > end


def select_weighted(questions: list[Question], topics: list[Topic], count: int,
                    rng: random.Random | None = None) -> list[Question]:
    """Elige `count` preguntas repartidas según el peso de cada dominio (tópico raíz).

    Si un dominio no tiene suficientes preguntas, los cupos que faltan pasan a los
    demás. Las preguntas sin tópico solo se usan si no alcanza con el resto.
    """
    rng = rng or random.Random()
    by_id = {t.id: t for t in topics}
    pools: dict[int | None, list[Question]] = {}
    for q in questions:
        dom = domain_of(by_id, q.topic_id)
        pools.setdefault(dom.id if dom else None, []).append(q)
    for pool in pools.values():
        rng.shuffle(pool)

    weights: dict[int | None, float] = {}
    for key in pools:
        w = domain_weight(by_id[key]) if key is not None else None
        weights[key] = w if w is not None else 0.0
    if not any(weights.values()):  # sin pesos definidos: reparto parejo
        weights = {k: (1.0 if k is not None else 0.0) for k in pools}
        if not any(weights.values()):
            weights = {k: 1.0 for k in pools}
    total_w = sum(weights.values()) or 1.0

    count = min(count, len(questions)) if count else len(questions)
    taken: dict[int | None, int] = {k: 0 for k in pools}
    for _ in range(count):
        candidates = [k for k in pools if taken[k] < len(pools[k])]
        if not candidates:
            break
        # el dominio que más lejos está de su cuota ideal
        best = max(candidates,
                   key=lambda k: (weights[k] / total_w * count - taken[k], weights[k]))
        taken[best] += 1

    selected = [q for k, n in taken.items() for q in pools[k][:n]]
    rng.shuffle(selected)
    return selected
