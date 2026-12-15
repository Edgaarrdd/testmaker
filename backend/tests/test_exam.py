import random
from collections import Counter
from datetime import datetime, timedelta, timezone

from app import db as dbmod
from app.main import app
from app.models import Question, QuizSession, Topic
from app.services import exam as exam_svc

from .test_review import _setup


def test_weighted_selection_follows_domain_weights():
    doms = [Topic(id=1, exam_id=1, name="A", weight_min=25, weight_max=30),
            Topic(id=2, exam_id=1, name="B", weight_min=35, weight_max=40),
            Topic(id=3, exam_id=1, name="C", weight_min=30, weight_max=35)]
    qs = [Question(id=i, exam_id=1, topic_id=1 + i % 3, stem=str(i), stem_hash=str(i))
          for i in range(300)]  # 100 por dominio
    picked = exam_svc.select_weighted(qs, doms, 40, random.Random(1))
    c = Counter(q.topic_id for q in picked)
    assert len(picked) == 40
    # 27.5 % / 37.5 % / 32.5 % de 40 = 11 / 15 / 13
    assert abs(c[1] - 11) <= 1 and abs(c[2] - 15) <= 1 and abs(c[3] - 13) <= 1


def test_weighted_selection_fills_from_other_domains():
    doms = [Topic(id=1, exam_id=1, name="A", weight_min=50, weight_max=50),
            Topic(id=2, exam_id=1, name="B", weight_min=50, weight_max=50)]
    qs = [Question(id=i, exam_id=1, topic_id=1, stem=str(i), stem_hash=str(i)) for i in range(2)]
    qs += [Question(id=10 + i, exam_id=1, topic_id=2, stem=f"b{i}", stem_hash=f"b{i}")
           for i in range(20)]
    picked = exam_svc.select_weighted(qs, doms, 10, random.Random(1))
    c = Counter(q.topic_id for q in picked)
    assert (c[1], c[2]) == (2, 8)  # A solo tiene 2; el resto lo cubre B


def test_seconds_left_and_expiry():
    start = datetime(2026, 12, 15, 12, 0)  # sin zona horaria, como lo devuelve SQLite
    now = datetime(2026, 12, 15, 12, 30, tzinfo=timezone.utc)
    assert exam_svc.seconds_left(start, 45, now) == 15 * 60
    assert not exam_svc.is_expired(start, 45, now=now)
    assert exam_svc.is_expired(start, 20, now=now)
    assert exam_svc.seconds_left(start, None, now) is None


def test_exam_flow_api(client):
    exam_id, full = _setup(client)  # 12 preguntas de muestra
    r = client.post("/api/quizzes", json={"exam_id": exam_id, "mode": "exam", "count": 6,
                                          "duration_minutes": 45})
    assert r.status_code == 201, r.text
    quiz = r.json()
    assert quiz["mode"] == "exam" and quiz["total"] == 6
    assert 44 * 60 <= quiz["seconds_left"] <= 45 * 60

    items = [it["question"]["id"] for it in quiz["items"]]
    q0, q1 = full[items[0]], full[items[1]]
    right0 = [o["id"] for o in q0["options"] if o["is_correct"]]
    wrong0 = [o["id"] for o in q0["options"] if not o["is_correct"]][:1]

    # Responder mal y luego corregir: se permite y no se revela nada
    fb = client.post(f"/api/quizzes/{quiz['id']}/answers",
                     json={"question_id": q0["id"], "selected_option_ids": wrong0}).json()
    assert fb["revealed"] is False and fb["correct_option_ids"] == [] and fb["explanation"] is None
    r = client.post(f"/api/quizzes/{quiz['id']}/answers",
                    json={"question_id": q0["id"], "selected_option_ids": right0})
    assert r.status_code == 200
    # q1 respondida mal; las otras 4 sin responder
    client.post(f"/api/quizzes/{quiz['id']}/answers", json={
        "question_id": q1["id"],
        "selected_option_ids": [o["id"] for o in q1["options"] if not o["is_correct"]][:1]})

    detail = client.get(f"/api/quizzes/{quiz['id']}").json()
    a0 = detail["items"][0]["answer"]
    assert a0["revealed"] is False and a0["selected_option_ids"] == sorted(right0)
    assert detail["answered"] == 2

    # Mientras no se entrega, la preparación no ve esas respuestas
    rd = client.get(f"/api/exams/{exam_id}/readiness").json()
    assert sum(d["answers"] for d in rd["domains"]) == 0

    summary = client.post(f"/api/quizzes/{quiz['id']}/finish").json()
    assert summary["correct_count"] == 1
    # Puntaje parcial: cada pregunta vale tantos puntos como respuestas correctas tiene;
    # las no respondidas valen 0.
    possible = sum(max(1, sum(o["is_correct"] for o in full[q]["options"])) for q in items)
    earned = max(1, len(right0))
    assert summary["points_possible"] == possible and summary["points_earned"] == earned
    assert summary["score"] == round(100 * earned / possible, 1)
    assert summary["scaled_score"] == round(summary["score"] / 100 * 1000)
    assert summary["passed"] is False
    assert sum(t["total"] for t in summary["by_topic"]) == possible

    detail = client.get(f"/api/quizzes/{quiz['id']}").json()
    assert detail["items"][0]["answer"]["revealed"] is True
    assert detail["items"][0]["answer"]["is_correct"] is True

    # Al entregar se actualiza el repaso: la mala queda como fallada
    s = client.get(f"/api/quizzes/review-summary?exam_id={exam_id}").json()
    assert s["failed"] == 1 and s["later"] == 1

    rd = client.get(f"/api/exams/{exam_id}/readiness").json()
    assert sum(d["answers"] for d in rd["domains"]) == 2
    assert rd["exams"][0]["id"] == quiz["id"] and rd["complete"] is False
    assert all(d["level"] == "insufficient" for d in rd["domains"])


def test_exam_expires_and_autofinishes(client):
    exam_id, full = _setup(client)
    quiz = client.post("/api/quizzes", json={"exam_id": exam_id, "mode": "exam", "count": 3,
                                             "duration_minutes": 1}).json()
    # Simular que empezó hace 5 minutos
    get_db = app.dependency_overrides[dbmod.get_db]
    gen = get_db()
    db = next(gen)
    s = db.get(QuizSession, quiz["id"])
    s.started_at = datetime.now(timezone.utc) - timedelta(minutes=5)
    db.commit()
    gen.close()

    qid = quiz["items"][0]["question"]["id"]
    r = client.post(f"/api/quizzes/{quiz['id']}/answers",
                    json={"question_id": qid, "selected_option_ids": [full[qid]["options"][0]["id"]]})
    assert r.status_code == 400 and "tiempo" in r.json()["detail"]
    detail = client.get(f"/api/quizzes/{quiz['id']}").json()
    assert detail["status"] == "finished" and detail["score"] == 0.0


def test_readiness_levels(client):
    exam_id, full = _setup(client)
    # Práctica con las 12, todas correctas
    quiz = client.post("/api/quizzes", json={"exam_id": exam_id, "count": 0}).json()
    for it in quiz["items"]:
        q = full[it["question"]["id"]]
        client.post(f"/api/quizzes/{quiz['id']}/answers", json={
            "question_id": q["id"],
            "selected_option_ids": [o["id"] for o in q["options"] if o["is_correct"]]})
    rd = client.get(f"/api/exams/{exam_id}/readiness").json()
    by_name = {d["name"]: d for d in rd["domains"]}
    cloud = by_name["Describe cloud concepts"]  # 4 preguntas de muestra: < 5, insuficiente
    arch = by_name["Describe Azure architecture and services"]  # 5 preguntas
    assert cloud["level"] == "insufficient" and cloud["answers"] == 4
    assert arch["level"] == "mastered" and arch["percent"] == 100.0
    assert arch["questions_seen"] == arch["questions_total"] == 5
    assert rd["index"] == 100.0 and rd["complete"] is False


def test_partial_credit_scoring():
    from app.models import Option
    from app.services import scoring
    multi = [Option(id=1, text="a", is_correct=True), Option(id=2, text="b", is_correct=True),
             Option(id=3, text="c", is_correct=False), Option(id=4, text="d", is_correct=False)]
    assert scoring.possible_points(multi) == 2
    assert scoring.earned_points(multi, [1, 2]) == 2      # las dos
    assert scoring.earned_points(multi, [1, 3]) == 1      # una de dos
    assert scoring.earned_points(multi, [3, 4]) == 0
    assert scoring.earned_points(multi, [1, 2, 3, 4]) == 0  # marcar todo no sirve
    assert scoring.earned_points(multi, [1, 2, 3]) == 1     # una de más resta
    single = [Option(id=5, text="x", is_correct=True), Option(id=6, text="y", is_correct=False)]
    assert scoring.possible_points(single) == 1
    assert scoring.earned_points(single, [5]) == 1 and scoring.earned_points(single, [6]) == 0
