"""Puntaje parcial al estilo Microsoft: un punto por cada parte correcta.

- Una respuesta correcta o Verdadero/Falso vale 1 punto.
- "Elige N" vale N puntos: uno por cada alternativa correcta elegida. Si se eligen más
  alternativas de las pedidas, cada una que sobra resta un punto (mínimo 0), para que
  marcar todas no sume puntos gratis.
"""
from collections.abc import Iterable

from ..models import Option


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
