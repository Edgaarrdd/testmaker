"""Importa la plantilla CSV (Excel en español suele usar ';' como separador).

Columnas (en español o inglés, en cualquier orden):
    tema | tipo | enunciado | a | b | c | d | e | f | correcta | explicacion | idioma | referencia

'correcta' admite letras ('B', 'A,C') o, para Verdadero/Falso, 'V'/'F'.
Con tipo 'si_no' las columnas a, b, c… son afirmaciones y 'correcta' lleva la respuesta
de cada una en orden: 'Sí,No,Sí'.
"""
import csv
import io

from ..schemas import OptionIn, ParsedQuestion
from .common import (
    LETTERS,
    finalize,
    make_true_false,
    normalize_qtype,
    normalize_text,
    parse_letters,
    yes_no_options,
)

COLUMN_ALIASES = {
    "topic": {"tema", "topico", "topic", "dominio", "domain"},
    "type": {"tipo", "type"},
    "stem": {"enunciado", "pregunta", "question", "stem"},
    "answer": {"correcta", "correctas", "respuesta", "answer", "correct"},
    "explanation": {"explicacion", "explanation"},
    "language": {"idioma", "language", "lang"},
    "reference": {"referencia", "reference", "fuente", "source"},
    "difficulty": {"dificultad", "difficulty"},
}


def _column_map(headers: list[str]) -> dict[str, str]:
    out: dict[str, str] = {}
    for h in headers:
        n = normalize_text(h or "").replace(" ", "_")
        for key, aliases in COLUMN_ALIASES.items():
            if n in aliases:
                out[key] = h
        # Alternativas: a..j, option_a, opcion_a, alternativa_a
        for prefix in ("", "option_", "opcion_", "alternativa_", "alt_"):
            if n.startswith(prefix) and len(n) == len(prefix) + 1 and n[-1].upper() in LETTERS:
                out[f"opt_{n[-1].upper()}"] = h
    return out


def parse_csv(text: str) -> tuple[list[ParsedQuestion], list[str]]:
    errors: list[str] = []
    try:
        dialect = csv.Sniffer().sniff(text[:4096], delimiters=",;\t")
    except csv.Error:
        dialect = csv.excel
    reader = csv.DictReader(io.StringIO(text), dialect=dialect)
    cmap = _column_map(reader.fieldnames or [])
    if "stem" not in cmap:
        return [], ["Falta la columna 'enunciado' (o 'question')."]
    if "answer" not in cmap:
        return [], ["Falta la columna 'correcta' (o 'answer')."]

    option_cols = [cmap[f"opt_{L}"] for L in LETTERS if f"opt_{L}" in cmap]
    questions = []
    for i, row in enumerate(reader, start=1):
        def get(key: str) -> str:
            col = cmap.get(key)
            return (row.get(col) or "").strip() if col else ""

        if not any((v or "").strip() for v in row.values() if isinstance(v, str)):
            continue  # fila vacía
        pq = ParsedQuestion(index=i, stem=get("stem"))
        pq.topic_name = get("topic") or None
        pq.explanation = get("explanation") or None
        pq.language = get("language")[:5].lower() or None
        pq.reference = get("reference") or None
        diff = get("difficulty")
        pq.difficulty = int(diff) if diff.isdigit() else None
        declared = normalize_qtype(get("type"))
        answer = get("answer")

        texts = [(row.get(c) or "").strip() for c in option_cols]
        texts = [t for t in texts if t]
        if declared == "yes_no":
            pq.options, problem = yes_no_options(texts, answer)
            if problem:
                pq.errors.append(problem)
        elif not texts:
            tf = make_true_false(answer)
            if tf:
                pq.options = tf
                declared = "true_false"
        else:
            correct = set(parse_letters(answer))
            pq.options = [OptionIn(text=t, is_correct=j in correct) for j, t in enumerate(texts)]
            if answer and not correct:
                pq.errors.append(f"No se entiende la respuesta '{answer}' (usa letras: B o A,C).")
        questions.append(finalize(pq, declared))
    if not questions:
        errors.append("El CSV no tiene filas con preguntas.")
    return questions, errors
