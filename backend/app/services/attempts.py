"""Intentos reales del examen y política de reintentos de Microsoft.

Política (Microsoft Learn, "Exam retake policy"):
- Tras el primer intento fallido hay que esperar 24 horas.
- Entre los intentos siguientes, 14 días.
- Máximo 5 intentos en 12 meses contados desde el primer intento; al llegar a 5,
  se puede volver a rendir 12 meses después del primero.
- No se puede repetir un examen aprobado (salvo que la certificación expire).
"""
from datetime import date, timedelta

from .. import schemas
from ..models import CertificationAttempt, Exam

MAX_PER_YEAR = 5


def _add_months(d: date, months: int) -> date:
    y, m = divmod(d.month - 1 + months, 12)
    y, m = d.year + y, m + 1
    for day in (d.day, 30, 29, 28):  # 29-feb y fines de mes
        try:
            return date(y, m, day)
        except ValueError:
            continue
    return date(y, m, 28)


def info(exam: Exam) -> schemas.AttemptsInfo:
    attempts = sorted(exam.attempts, key=lambda a: (a.taken_on, a.id))
    passed = [a for a in attempts if a.passed]
    out = [schemas.AttemptOut.model_validate(a) for a in attempts]
    if passed:
        return schemas.AttemptsInfo(attempts=out, passed_on=passed[-1].taken_on,
                                    next_retake_on=None, attempts_left_in_year=None)
    if not attempts:
        return schemas.AttemptsInfo(attempts=out, passed_on=None, next_retake_on=None,
                                    attempts_left_in_year=MAX_PER_YEAR)

    # Ventana de 12 meses que empieza en el primer intento de la ventana vigente
    first = attempts[0].taken_on
    while _add_months(first, 12) <= attempts[-1].taken_on:
        first = next(a.taken_on for a in attempts if a.taken_on >= _add_months(first, 12))
    in_window = [a for a in attempts if a.taken_on >= first]
    last = attempts[-1].taken_on

    if len(in_window) >= MAX_PER_YEAR:
        next_on = _add_months(first, 12)
        left = 0
    else:
        next_on = last + timedelta(days=1 if len(attempts) == 1 else 14)
        left = MAX_PER_YEAR - len(in_window)
    return schemas.AttemptsInfo(attempts=out, passed_on=None, next_retake_on=next_on,
                                attempts_left_in_year=left)
