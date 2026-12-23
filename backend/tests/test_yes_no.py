"""Preguntas Sí/No: importación, puntaje por afirmación, repaso y simulacro."""
import json

from app.importers.registry import parse_file

STEM = "Para cada afirmación, selecciona Sí si es verdadera o No si es falsa."
MD = f"""## P1
Tema: Describe cloud computing
{STEM}
- [Sí] Uno es verdadero
  > Motivo uno
- [No] Dos es falso
- [si] Tres es verdadero
Explicación: General.

## P2
Tipo: si_no
{STEM}
- [No] Cuatro es falso
- [No] Cinco es falso
"""


def _exam(client):
    return next(e["id"] for e in client.get("/api/exams").json() if e["code"] == "AZ-900")


def _import(client, exam_id, text=MD):
    p = client.post(f"/api/exams/{exam_id}/imports/preview",
                    files={"file": ("sn.md", text.encode())}).json()
    body = {"filename": p["filename"], "sha256": p["sha256"], "questions": [
        {k: q[k] for k in ("topic_id", "qtype", "stem", "explanation", "options")}
        for q in p["questions"]]}
    return p, client.post(f"/api/exams/{exam_id}/imports/commit", json=body)


def test_markdown_yes_no():
    _, (a, b), _ = parse_file("x.md", MD.encode())
    assert a.qtype == b.qtype == "yes_no" and not a.errors and not b.errors
    assert [o.is_correct for o in a.options] == [True, False, True]
    assert a.options[0].explanation == "Motivo uno" and a.explanation == "General."
    assert [o.is_correct for o in b.options] == [False, False]  # todas No es válido


def test_csv_and_json_yes_no():
    csv = "tipo;enunciado;a;b;c;correcta\nsi_no;E;Uno;Dos;Tres;S,N,Sí\nsi_no;F;Uno;Dos;;Sí\n"
    _, (ok, bad), _ = parse_file("x.csv", csv.encode())
    assert [o.is_correct for o in ok.options] == [True, False, True]
    assert bad.errors  # faltan respuestas
    for answer in (["Sí", "No"], [True, False]):
        data = [{"type": "yes_no", "stem": "E", "options": ["Uno", "Dos"], "answer": answer}]
        _, (q,), _ = parse_file("x.json", json.dumps(data).encode())
        assert q.qtype == "yes_no" and [o.is_correct for o in q.options] == [True, False]


def test_same_stem_is_not_duplicate(client):
    exam_id = _exam(client)
    p, r = _import(client, exam_id)
    assert [q["duplicate"] for q in p["questions"]] == [False, False]
    assert r.json()["created"] == 2
    p, r = _import(client, exam_id)  # la segunda vez sí lo son
    assert all(q["duplicate"] for q in p["questions"]) and r.json()["created"] == 0


def _answers(full, wrong=0):
    """Respuestas correctas, salvo las primeras `wrong` afirmaciones."""
    yes, no = [], []
    for i, o in enumerate(full["options"]):
        (yes if o["is_correct"] != (i < wrong) else no).append(o["id"])
    return {"question_id": full["id"], "selected_option_ids": yes, "no_option_ids": no}


def test_practice_needs_every_statement(client):
    exam_id = _exam(client)
    _import(client, exam_id)
    full = {q["id"]: q for q in client.get(f"/api/exams/{exam_id}/questions").json()}
    quiz = client.post("/api/quizzes", json={"exam_id": exam_id, "count": 0}).json()
    a, b = (full[it["question"]["id"]] for it in quiz["items"])
    url = f"/api/quizzes/{quiz['id']}/answers"
    part = _answers(a)
    part["selected_option_ids"], part["no_option_ids"] = [a["options"][0]["id"]], []
    assert client.post(url, json=part).status_code == 400
    both = _answers(a) | {"no_option_ids": [o["id"] for o in a["options"]],
                          "selected_option_ids": [a["options"][0]["id"]]}
    assert client.post(url, json=both).status_code == 400

    fb = client.post(url, json=_answers(a)).json()
    assert fb["is_correct"]
    fb = client.post(url, json=_answers(b, wrong=1)).json()
    assert not fb["is_correct"]  # una mala basta para que vuelva al repaso
    s = client.get(f"/api/exams/{exam_id}").json()
    assert s["total_questions"] == 2
    rs = client.get(f"/api/quizzes/review-summary?exam_id={exam_id}").json()
    assert (rs["failed"], rs["later"]) == (1, 1)


def test_exam_scores_one_point_per_statement(client):
    exam_id = _exam(client)
    _import(client, exam_id)
    full = {q["id"]: q for q in client.get(f"/api/exams/{exam_id}/questions").json()}
    three = next(q for q in full.values() if len(q["options"]) == 3)
    two = next(q for q in full.values() if len(q["options"]) == 2)
    quiz = client.post("/api/quizzes", json={"exam_id": exam_id, "mode": "exam",
                                             "count": 0}).json()
    url = f"/api/quizzes/{quiz['id']}"
    fb = client.post(f"{url}/answers", json=_answers(three, wrong=1)).json()
    assert fb["revealed"] is False and fb["option_notes"] == {} and fb["no_option_ids"]
    # respuesta parcial: solo la primera afirmación (No, correcta)
    r = client.post(f"{url}/answers", json={"question_id": two["id"], "selected_option_ids": [],
                                           "no_option_ids": [two["options"][0]["id"]]})
    assert r.status_code == 200
    client.post(f"{url}/finish")
    s = client.get(f"{url}/summary").json()
    assert (s["points_earned"], s["points_possible"]) == (3, 5)  # 2 de 3 + 1 de 2
    assert s["scaled_score"] == 600 and s["correct_count"] == 0
    sol = next(it["solution"] for it in client.get(url).json()["items"]
               if it["question"]["id"] == three["id"])
    assert list(sol["option_notes"].values()) == ["Motivo uno"]


def test_migration_keeps_data(tmp_path):
    from alembic import command
    from alembic.config import Config
    from sqlalchemy import create_engine, text

    url = f"sqlite:///{tmp_path / 'm.db'}"
    cfg = Config("alembic.ini")
    cfg.attributes["database_url"] = url
    command.upgrade(cfg, "0002")
    e = create_engine(url)
    with e.begin() as c:
        c.execute(text("INSERT INTO exams (id,code,name,passing_score,max_score,created_at)"
                       " VALUES (1,'X','X',700,1000,'2026-01-01')"))
        c.execute(text("INSERT INTO questions (id,exam_id,qtype,stem,stem_hash,select_count,"
                       "origin,status,flagged,created_at,updated_at) VALUES "
                       "(1,1,'single','s','h',1,'manual','approved',0,'2026-01-01','2026-01-01')"))
        c.execute(text("INSERT INTO options (question_id,text,is_correct,position,fixed_position)"
                       " VALUES (1,'a',1,0,0)"))
    command.upgrade(cfg, "head")
    with e.connect() as c:
        assert c.execute(text("SELECT text, explanation FROM options")).all() == [("a", None)]
        c.execute(text("SELECT no_option_ids FROM answers"))
    command.check(cfg)  # el modelo y las migraciones coinciden
