"""Importa la plantilla JSON.

    {"questions": [
      {"topic": "Describe cloud concepts",
       "type": "single",
       "stem": "¿...?",
       "options": [{"text": "IaaS", "correct": false}, {"text": "PaaS", "correct": true}],
       "explanation": "...",
       "language": "es",
       "reference": "https://..."}
    ]}

También acepta una lista en la raíz, claves en español (tema, enunciado,
alternativas, correcta, explicacion) y opciones como lista de textos más
"answer": "B" / ["A", "C"]. Con "type": "yes_no" las opciones son afirmaciones y
"answer" es ["Sí", "No", "Sí"] (o "correct": true/false en cada una).
"""
import json

from ..schemas import OptionIn, ParsedQuestion
from .common import finalize, make_true_false, normalize_qtype, parse_letters, yes_no_options

KEYS = {
    "topic": ("topic", "tema", "topico", "tópico"),
    "type": ("type", "tipo"),
    "stem": ("stem", "question", "enunciado", "pregunta"),
    "options": ("options", "alternativas", "opciones"),
    "answer": ("answer", "correcta", "correctas", "respuesta"),
    "explanation": ("explanation", "explicacion", "explicación"),
    "language": ("language", "idioma"),
    "reference": ("reference", "referencia", "source", "fuente"),
    "difficulty": ("difficulty", "dificultad"),
}


def _get(d: dict, key: str):
    for k in KEYS[key]:
        if k in d:
            return d[k]
    return None


def parse_json(text: str) -> tuple[list[ParsedQuestion], list[str]]:
    try:
        data = json.loads(text)
    except json.JSONDecodeError as e:
        return [], [f"JSON inválido (línea {e.lineno}): {e.msg}"]
    items = data.get("questions") or data.get("preguntas") if isinstance(data, dict) else data
    if not isinstance(items, list):
        return [], ["Se esperaba una lista de preguntas o un objeto con la clave 'questions'."]

    questions = []
    for i, raw in enumerate(items, start=1):
        pq = ParsedQuestion(index=i)
        if not isinstance(raw, dict):
            pq.errors.append("La pregunta no es un objeto JSON.")
            questions.append(pq)
            continue
        pq.stem = str(_get(raw, "stem") or "")
        pq.topic_name = _get(raw, "topic") or None
        pq.explanation = _get(raw, "explanation") or None
        lang = _get(raw, "language")
        pq.language = str(lang)[:5].lower() if lang else None
        pq.reference = _get(raw, "reference") or None
        diff = _get(raw, "difficulty")
        pq.difficulty = int(diff) if isinstance(diff, int | str) and str(diff).isdigit() else None
        declared = normalize_qtype(_get(raw, "type"))

        opts = _get(raw, "options") or []
        answer = _get(raw, "answer")
        if isinstance(answer, list):
            answer = ",".join(("Sí" if a else "No") if isinstance(a, bool) else str(a)
                              for a in answer)
        answer = str(answer) if answer is not None else ""

        if not opts and answer:
            tf = make_true_false(answer)
            if tf:
                pq.options, declared = tf, "true_false"
        elif declared == "yes_no" and opts and all(isinstance(o, str) for o in opts):
            pq.options, problem = yes_no_options(opts, answer)
            if problem:
                pq.errors.append(problem)
        elif opts and all(isinstance(o, str) for o in opts):
            correct = set(parse_letters(answer))
            pq.options = [OptionIn(text=o, is_correct=j in correct) for j, o in enumerate(opts)]
        else:
            for o in opts:
                if isinstance(o, dict):
                    pq.options.append(OptionIn(
                        text=str(o.get("text") or o.get("texto") or ""),
                        is_correct=bool(o.get("correct", o.get("correcta", False))),
                        explanation=o.get("explanation") or o.get("explicacion") or None,
                    ))
        questions.append(finalize(pq, declared))
    return questions, []
