"""Importa la plantilla Markdown/TXT.

Formato (cada pregunta empieza con una línea '## '):

    ## Pregunta 1
    Tema: Describe cloud concepts
    ¿Qué modelo de servicio entrega la plataforma administrada?
    - [ ] IaaS
    - [x] PaaS
    - [ ] SaaS
    Explicación: En PaaS el proveedor administra ...
    Referencia: https://learn.microsoft.com/...

Preguntas Sí/No (una respuesta por afirmación; el motivo es opcional):

    - [Sí] Afirmación verdadera
      > Por qué es verdadera
    - [No] Afirmación falsa

Claves opcionales: Tema/Tópico/Topic, Tipo/Type, Idioma/Language,
Dificultad/Difficulty, Referencia/Reference, Explicación/Explanation.
"""
import re

from ..schemas import OptionIn, ParsedQuestion
from .common import finalize, normalize_qtype, normalize_text

HEADER = re.compile(r"^\s*##\s")
COMMENT = re.compile(r"^\s*#(\s|$)")  # "# texto": comentario, se ignora en cualquier parte
OPTION = re.compile(r"^\s*[-*+]\s*\[( |x|X)\]\s*(.*)$")
YES_NO = re.compile(r"^\s*[-*+]\s*\[\s*(s[ií]|yes|no)\s*\]\s*(.*)$", re.IGNORECASE)
OPTION_NOTE = re.compile(r"^\s*>\s?(.*)$")
META = re.compile(
    r"^\s*(tema|t[oó]pico|topic|tipo|type|idioma|language|dificultad|difficulty"
    r"|referencia|reference|fuente|source|explicaci[oó]n|explanation)\s*:\s*(.*)$",
    re.IGNORECASE,
)


def _meta_key(raw: str) -> str:
    k = normalize_text(raw)
    return {
        "tema": "topic", "topico": "topic", "topic": "topic",
        "tipo": "type", "type": "type",
        "idioma": "language", "language": "language",
        "dificultad": "difficulty", "difficulty": "difficulty",
        "referencia": "reference", "reference": "reference", "fuente": "reference",
        "source": "reference",
        "explicacion": "explanation", "explanation": "explanation",
    }[k]


def parse_markdown(text: str) -> tuple[list[ParsedQuestion], list[str]]:
    blocks: list[list[str]] = []
    current: list[str] | None = None
    for line in text.splitlines():
        if HEADER.match(line):
            current = []
            blocks.append(current)
        elif COMMENT.match(line):
            continue
        elif current is not None:
            current.append(line.rstrip())

    errors: list[str] = []
    if not blocks:
        errors.append("No se encontraron preguntas: cada pregunta debe empezar con '## '.")
        return [], errors

    questions = []
    for i, lines in enumerate(blocks, start=1):
        pq = ParsedQuestion(index=i)
        stem_lines: list[str] = []
        expl_lines: list[str] | None = None
        declared_type = None
        has_yes_no = False
        for line in lines:
            m_opt = OPTION.match(line)
            m_yn = YES_NO.match(line)
            m_note = OPTION_NOTE.match(line) if pq.options and expl_lines is None else None
            m_meta = META.match(line)
            if m_yn:
                expl_lines = None
                has_yes_no = True
                pq.options.append(OptionIn.model_construct(
                    text=m_yn.group(2), is_correct=m_yn.group(1).lower() != "no",
                    fixed_position=False, explanation=None))
            elif m_note:
                last = pq.options[-1]
                last.explanation = "\n".join(filter(None, [last.explanation, m_note.group(1)]))
            elif m_opt:
                expl_lines = None
                pq.options.append(OptionIn(text=m_opt.group(2), is_correct=m_opt.group(1) != " "))
            elif m_meta:
                key, value = _meta_key(m_meta.group(1)), m_meta.group(2).strip()
                expl_lines = None
                if key == "topic":
                    pq.topic_name = value or None
                elif key == "type":
                    declared_type = normalize_qtype(value)
                    if value and not declared_type:
                        pq.warnings.append(f"Tipo desconocido '{value}', se deduce solo.")
                elif key == "language":
                    pq.language = value[:5].lower() or None
                elif key == "difficulty":
                    pq.difficulty = int(value) if value.isdigit() else None
                elif key == "reference":
                    pq.reference = value or None
                elif key == "explanation":
                    expl_lines = [value] if value else []
            elif expl_lines is not None:
                expl_lines.append(line)
                pq.explanation = "\n".join(expl_lines)
            elif not pq.options:
                stem_lines.append(line)
            elif line.strip():
                pq.warnings.append(f"Línea ignorada: '{line.strip()[:60]}'")
            if expl_lines is not None:
                pq.explanation = "\n".join(expl_lines)
        pq.stem = "\n".join(stem_lines).strip()
        questions.append(finalize(pq, "yes_no" if has_yes_no else declared_type))
    return questions, errors
