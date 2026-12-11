from datetime import date
from pathlib import Path

from app.models import QuestionStats
from app.services.leitner import apply_answer

EXAMPLES = Path(__file__).resolve().parents[2] / "ejemplos"


def _az900(client):
    exams = client.get("/api/exams").json()
    return next(e for e in exams if e["code"] == "AZ-900")


def _import_examples(client, exam_id):
    with open(EXAMPLES / "az900-muestra.md", "rb") as f:
        r = client.post(f"/api/exams/{exam_id}/imports/preview",
                        files={"file": ("az900-muestra.md", f, "text/markdown")})
    assert r.status_code == 200, r.text
    prev = r.json()
    assert all(q["topic_id"] for q in prev["questions"]), "todos los temas deben calzar"
    payload = {
        "filename": prev["filename"], "sha256": prev["sha256"],
        "questions": [{
            "topic_id": q["topic_id"], "qtype": q["qtype"], "stem": q["stem"],
            "explanation": q["explanation"], "language": q["language"],
            "reference": q["reference"], "options": q["options"],
        } for q in prev["questions"]],
    }
    r = client.post(f"/api/exams/{exam_id}/imports/commit", json=payload)
    assert r.status_code == 200, r.text
    return r.json(), payload


def test_health(client):
    assert client.get("/api/health").json()["status"] == "ok"


def test_seed_topics(client):
    exam = _az900(client)
    topics = client.get(f"/api/exams/{exam['id']}/topics").json()
    roots = [t for t in topics if t["parent_id"] is None]
    assert [r["weight_min"] for r in roots] == [25, 35, 30]
    assert len(topics) == 3 + 11


def test_import_and_duplicates(client):
    exam = _az900(client)
    res, payload = _import_examples(client, exam["id"])
    assert res == {"created": 12, "skipped_duplicates": 0, "source_document_id": 1}
    # reimportar: todo duplicado
    r = client.post(f"/api/exams/{exam['id']}/imports/commit", json=payload).json()
    assert r["created"] == 0 and r["skipped_duplicates"] == 12
    with open(EXAMPLES / "az900-muestra.md", "rb") as f:
        prev = client.post(f"/api/exams/{exam['id']}/imports/preview",
                           files={"file": ("a.md", f)}).json()
    assert all(q["duplicate"] for q in prev["questions"])


def test_practice_flow(client):
    exam = _az900(client)
    _import_examples(client, exam["id"])
    topics = client.get(f"/api/exams/{exam['id']}/topics").json()
    cloud = next(t for t in topics if t["name"] == "Describe cloud concepts")

    r = client.post("/api/quizzes", json={"exam_id": exam["id"], "topic_ids": [cloud["id"]],
                                          "count": 0})
    assert r.status_code == 201, r.text
    quiz = r.json()
    assert quiz["total"] == 4  # preguntas 1-4 son de cloud concepts
    # ninguna pregunta sin responder expone la respuesta correcta
    assert all(it["answer"] is None for it in quiz["items"])

    full = {q["id"]: q for q in client.get(f"/api/exams/{exam['id']}/questions").json()}
    for i, it in enumerate(quiz["items"]):
        q = full[it["question"]["id"]]
        correct = [o["id"] for o in q["options"] if o["is_correct"]]
        wrong = [o["id"] for o in q["options"] if not o["is_correct"]][:1]
        chosen = correct if i % 2 == 0 else wrong
        fb = client.post(f"/api/quizzes/{quiz['id']}/answers",
                         json={"question_id": q["id"], "selected_option_ids": chosen,
                               "unsure": i == 0}).json()
        assert fb["is_correct"] == (i % 2 == 0)
        assert sorted(fb["correct_option_ids"]) == sorted(correct)

    # pausar y retomar: el detalle conserva lo respondido
    detail = client.get(f"/api/quizzes/{quiz['id']}").json()
    assert detail["answered"] == 4 and detail["current_index"] == 4

    again = client.post(f"/api/quizzes/{quiz['id']}/answers",
                        json={"question_id": quiz["items"][0]["question"]["id"],
                              "selected_option_ids": [1]})
    assert again.status_code == 409

    summary = client.post(f"/api/quizzes/{quiz['id']}/finish").json()
    assert summary["status"] == "finished" and summary["score"] == 50.0
    assert summary["by_topic"][0]["topic_name"] == "Describe cloud concepts"
    assert summary["by_topic"][0]["total"] == 4

    hist = client.get(f"/api/quizzes?exam_id={exam['id']}").json()
    assert hist[0]["id"] == quiz["id"]


def test_flag_notes_and_edit(client):
    exam = _az900(client)
    _import_examples(client, exam["id"])
    q = client.get(f"/api/exams/{exam['id']}/questions").json()[0]
    r = client.patch(f"/api/questions/{q['id']}", json={"flagged": True, "notes": "repasar"})
    assert r.json()["flagged"] and r.json()["notes"] == "repasar"
    flagged = client.get(f"/api/exams/{exam['id']}/questions?flagged=true").json()
    assert [x["id"] for x in flagged] == [q["id"]]

    body = {"topic_id": q["topic_id"], "qtype": "single", "stem": q["stem"] + " (editada)",
            "options": [{"text": "Uno", "is_correct": True}, {"text": "Dos"}]}
    r = client.put(f"/api/questions/{q['id']}", json=body)
    assert r.status_code == 200 and len(r.json()["options"]) == 2
    assert r.json()["options"][0]["id"] == q["options"][0]["id"]  # conserva ids
    bad = dict(body, options=[{"text": "Uno"}, {"text": "Dos"}])
    assert client.put(f"/api/questions/{q['id']}", json=bad).status_code == 400


def test_leitner():
    s = QuestionStats(question_id=1, attempts=0, correct=0, box=1)
    today = date(2026, 12, 11)
    apply_answer(s, True, False, today)
    assert s.box == 2 and s.next_review == date(2026, 12, 14)
    apply_answer(s, True, True, today)  # acierto dudoso: no sube
    assert s.box == 2
    apply_answer(s, False, False, today)
    assert s.box == 1 and s.attempts == 3 and s.correct == 2
