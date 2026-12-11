"""Repetición espaciada con el sistema Leitner (5 cajas)."""
from datetime import date, datetime, timedelta, timezone

from ..models import QuestionStats

# Días hasta la próxima revisión según la caja en la que queda la pregunta.
INTERVALS = {1: 1, 2: 3, 3: 7, 4: 14, 5: 30}
MAX_BOX = 5


def apply_answer(stats: QuestionStats, is_correct: bool, unsure: bool,
                 today: date | None = None) -> QuestionStats:
    today = today or date.today()
    stats.attempts = (stats.attempts or 0) + 1
    if is_correct:
        stats.correct = (stats.correct or 0) + 1
    box = stats.box or 1
    if not is_correct:
        box = 1
    elif not unsure:  # acierto seguro: sube de caja; acierto dudoso: se queda
        box = min(box + 1, MAX_BOX)
    stats.box = box
    stats.next_review = today + timedelta(days=INTERVALS[box])
    stats.last_answered_at = datetime.now(timezone.utc)
    return stats
