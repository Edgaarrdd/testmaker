from datetime import date

from app.models import CertificationAttempt, Exam
from app.services import attempts


def _exam(*rows):
    e = Exam(id=1, code="X", name="X")
    e.attempts = [CertificationAttempt(id=i, exam_id=1, taken_on=d, passed=p)
                  for i, (d, p) in enumerate(rows, start=1)]
    return e


def test_retake_policy():
    # Sin intentos
    i = attempts.info(_exam())
    assert i.next_retake_on is None and i.attempts_left_in_year == 5
    # Primer intento fallido: 24 horas
    i = attempts.info(_exam((date(2026, 12, 17), False)))
    assert i.next_retake_on == date(2026, 12, 18) and i.attempts_left_in_year == 4
    # Segundo fallido: 14 días
    i = attempts.info(_exam((date(2026, 12, 17), False), (date(2026, 12, 18), False)))
    assert i.next_retake_on == date(2027, 1, 1)
    # Cinco fallidos en 12 meses: hasta 12 meses después del primero
    rows = [(date(2027, 1, 1), False), (date(2027, 1, 2), False), (date(2027, 1, 16), False),
            (date(2027, 1, 30), False), (date(2027, 2, 13), False)]
    i = attempts.info(_exam(*rows))
    assert i.next_retake_on == date(2028, 1, 1) and i.attempts_left_in_year == 0
    # Aprobado: no hay reintento
    i = attempts.info(_exam((date(2026, 12, 17), False), (date(2026, 12, 18), True)))
    assert i.passed_on == date(2026, 12, 18) and i.next_retake_on is None


def test_attempts_api(client):
    exam = next(e for e in client.get("/api/exams").json() if e["code"] == "AZ-900")
    assert exam["passed_on"] is None and exam["real_attempts"] == 0

    r = client.post(f"/api/exams/{exam['id']}/attempts",
                    json={"taken_on": "2026-12-17", "passed": True, "score": 845})
    assert r.status_code == 201, r.text
    info = r.json()
    assert info["passed_on"] == "2026-12-17" and len(info["attempts"]) == 1

    e = client.get(f"/api/exams/{exam['id']}").json()
    assert e["passed_on"] == "2026-12-17" and e["passed_score"] == 845 and e["real_attempts"] == 1
    listed = next(x for x in client.get("/api/exams").json() if x["id"] == exam["id"])
    assert listed["passed_on"] == "2026-12-17"

    # Validaciones
    bad = client.post(f"/api/exams/{exam['id']}/attempts",
                      json={"taken_on": "2026-12-17", "passed": True, "score": 1001})
    assert bad.status_code == 422
    future = client.post(f"/api/exams/{exam['id']}/attempts",
                         json={"taken_on": "2099-01-01", "passed": True})
    assert future.status_code == 400

    # Deshacer (por si te equivocaste al marcar)
    aid = info["attempts"][0]["id"]
    assert client.delete(f"/api/attempts/{aid}").status_code == 204
    e = client.get(f"/api/exams/{exam['id']}").json()
    assert e["passed_on"] is None and e["real_attempts"] == 0
