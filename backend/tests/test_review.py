import random
from datetime import date, timedelta
from pathlib import Path

from app.models import Question, QuestionStats
from app.services import review

EXAMPLES = Path(__file__).resolve().parents[2] / "ejemplos"
TODAY = date(2026, 12, 15)


def _q(qid, topic_id=1, attempts=0, correct=0, box=1, next_review=None):
    q = Question(id=qid, exam_id=1, topic_id=topic_id, stem=f"q{qid}", stem_hash=str(qid))
    if attempts:
        q.stats = QuestionStats(question_id=qid, attempts=attempts, correct=correct, box=box,
                                next_review=next_review)
    return q


def test_classify():
    assert review.classify(None, TODAY) == review.NEW
    s = QuestionStats(attempts=1, correct=0, box=1, next_review=TODAY + timedelta(days=1))
    assert review.classify(s, TODAY) == review.FAILED  # fallada: disponible ya
    s = QuestionStats(attempts=1, correct=1, box=2, next_review=TODAY)
    assert review.classify(s, TODAY) == review.DUE
    s = QuestionStats(attempts=1, correct=1, box=2, next_review=TODAY + timedelta(days=3))
    assert review.classify(s, TODAY) == review.LATER


def test_priority_and_postponement():
    qs = [
        _q(1, attempts=1, correct=1, box=3, next_review=TODAY + timedelta(days=7)),  # later
        _q(2, attempts=2, correct=1, box=2, next_review=TODAY - timedelta(days=1)),  # due
        _q(3),                                                                       # new
        _q(4, attempts=1, correct=0, box=1, next_review=TODAY + timedelta(days=1)),  # failed
    ]
    picked = review.select_questions(qs, 0, TODAY, random.Random(1))
    assert {q.id for q in picked} == {2, 3, 4}  # la postergada no sale
    picked = review.select_questions(qs, 1, TODAY, random.Random(1))
    assert [q.id for q in picked] == [4]  # con un solo cupo, gana la fallada
    picked = review.select_questions(qs, 2, TODAY, random.Random(1))
    assert {q.id for q in picked} == {4, 2}  # luego la vencida, antes que la nueva
    plan = review.build_plan(qs, TODAY)
    assert plan.next_review == TODAY + timedelta(days=7) and plan.available == 3


def test_weak_topics_first_within_bucket():
    # tópico 1: 10 % de aciertos; tópico 2: 90 %. Todas vencidas.
    weak = [_q(i, topic_id=1, attempts=10, correct=1, box=2, next_review=TODAY) for i in range(1, 4)]
    strong = [_q(i, topic_id=2, attempts=10, correct=9, box=2, next_review=TODAY) for i in range(4, 7)]
    for seed in range(20):
        picked = review.select_questions(strong + weak, 3, TODAY, random.Random(seed))
        assert {q.topic_id for q in picked} == {1}


# ---------- Flujo completo por la API ----------

def _setup(client):
    exam = next(e for e in client.get("/api/exams").json() if e["code"] == "AZ-900")
    with open(EXAMPLES / "az900-muestra.md", "rb") as f:
        prev = client.post(f"/api/exams/{exam['id']}/imports/preview",
                           files={"file": ("m.md", f)}).json()
    client.post(f"/api/exams/{exam['id']}/imports/commit", json={
        "filename": "m.md", "sha256": prev["sha256"],
        "questions": [{"topic_id": q["topic_id"], "qtype": q["qtype"], "stem": q["stem"],
                       "options": q["options"]} for q in prev["questions"]]})
    full = {q["id"]: q for q in client.get(f"/api/exams/{exam['id']}/questions").json()}
    return exam["id"], full


def _answer_all(client, quiz, full, wrong_ids=()):
    for it in quiz["items"]:
        q = full[it["question"]["id"]]
        ok = q["id"] not in wrong_ids
        chosen = [o["id"] for o in q["options"] if o["is_correct"] == ok]
        if not ok:
            chosen = chosen[:1]
        client.post(f"/api/quizzes/{quiz['id']}/answers",
                    json={"question_id": q["id"], "selected_option_ids": chosen})
    client.post(f"/api/quizzes/{quiz['id']}/finish")


def test_review_flow_api(client):
    exam_id, full = _setup(client)
    s = client.get(f"/api/quizzes/review-summary?exam_id={exam_id}").json()
    assert s["new"] == 12 and s["available"] == 12 and s["later"] == 0

    # Práctica completa: fallo 2 preguntas, acierto el resto.
    quiz = client.post("/api/quizzes", json={"exam_id": exam_id, "count": 0}).json()
    wrong = [it["question"]["id"] for it in quiz["items"][:2]]
    _answer_all(client, quiz, full, wrong_ids=wrong)

    s = client.get(f"/api/quizzes/review-summary?exam_id={exam_id}").json()
    assert (s["failed"], s["due"], s["new"], s["later"]) == (2, 0, 0, 10)
    assert s["next_review"] is not None

    # El repaso trae solo las 2 falladas, aunque pida 10.
    r = client.post("/api/quizzes", json={"exam_id": exam_id, "mode": "review", "count": 10})
    assert r.status_code == 201, r.text
    rq = r.json()
    assert rq["mode"] == "review"
    assert sorted(it["question"]["id"] for it in rq["items"]) == sorted(wrong)

    # Las acierto: quedan postergadas y el repaso avisa que estás al día.
    _answer_all(client, rq, full)
    r = client.post("/api/quizzes", json={"exam_id": exam_id, "mode": "review", "count": 10})
    assert r.status_code == 400 and "Al día" in r.json()["detail"]

    # Filtro por tópico en el resumen
    topics = client.get(f"/api/exams/{exam_id}/topics").json()
    cloud = next(t for t in topics if t["name"] == "Describe cloud concepts")
    s = client.get(f"/api/quizzes/review-summary?exam_id={exam_id}&topic_ids={cloud['id']}").json()
    assert s["later"] == 4
