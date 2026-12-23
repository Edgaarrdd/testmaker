"""Puntaje parcial al estilo Microsoft: un punto por cada parte correcta.

- Una respuesta correcta o Verdadero/Falso vale 1 punto.
- "Elige N" vale N puntos: uno por cada alternativa correcta elegida. Si se eligen más
  alternativas de las pedidas, cada una que sobra resta un punto (mínimo 0), para que
  marcar todas no sume puntos gratis.
- Sí/No vale un punto por afirmación. Las que quedan sin responder valen 0.
"""
from collections.abc import Iterable

from ..models import Answer, Option, Question


def possible_points(options: Iterable[Option]) -> int:
    return max(1, sum(1 for o in options if o.is_correct))


def earned_points(options: Iterable[Option], selected: Iterable[int]) -> float:
    opts = list(options)
    correct = {o.id for o in opts if o.is_correct}
    chosen = set(selected)
    possible = max(1, len(correct))
    if possible == 1:  # una sola correcta: todo o nada
        return 1.0 if chosen == correct else 0.0
    hits = len(chosen & correct)
    excess = max(0, len(chosen) - possible)
    return float(max(0, min(possible, hits) - excess))


def _yes_no_hits(q: Question, yes: Iterable[int], no: Iterable[int]) -> int:
    said = {**{i: True for i in yes}, **{i: False for i in no}}
    return sum(1 for o in q.options if said.get(o.id) == o.is_correct)


def is_correct(q: Question, selected: Iterable[int], no: Iterable[int] = ()) -> bool:
    """Correcta por completo: en Sí/No hay que acertar todas las afirmaciones."""
    if q.qtype == "yes_no":
        return _yes_no_hits(q, selected, no) == len(q.options)
    return set(selected) == {o.id for o in q.options if o.is_correct}


def question_points(q: Question) -> int:
    return len(q.options) if q.qtype == "yes_no" else possible_points(q.options)


def answer_points(q: Question, a: Answer | None) -> float:
    if a is None:
        return 0.0
    if q.qtype == "yes_no":
        return float(_yes_no_hits(q, a.selected_option_ids, a.no_option_ids or []))
    return earned_points(q.options, a.selected_option_ids)
