"""Utilidades compartidas por los importadores."""
import hashlib
import re
import unicodedata

from ..schemas import OptionIn, ParsedQuestion

TRUE_WORDS = {"verdadero", "true", "v", "si", "sí", "yes"}
FALSE_WORDS = {"falso", "false", "f", "no"}
FIXED_PATTERNS = re.compile(
    r"(todas las anteriores|ninguna de las anteriores|all of the above|none of the above"
    r"|ambas|both of the above|a y b|a and b)",
    re.IGNORECASE,
)
LETTERS = "ABCDEFGHIJ"

TYPE_ALIASES = {
    "single": "single", "unica": "single", "única": "single", "simple": "single",
    "multiple": "multiple", "multi": "multiple", "varias": "multiple",
    "true_false": "true_false", "vf": "true_false", "v/f": "true_false",
    "verdadero_falso": "true_false", "truefalse": "true_false", "tf": "true_false",
}


def strip_accents(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def normalize_text(s: str) -> str:
    s = strip_accents(s.lower())
    s = re.sub(r"[^\w\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def stem_hash(stem: str) -> str:
    return hashlib.sha256(normalize_text(stem).encode("utf-8")).hexdigest()


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def decode_text(data: bytes) -> str:
    for enc in ("utf-8-sig", "cp1252", "latin-1"):
        try:
            return data.decode(enc)
        except UnicodeDecodeError:
            continue
    return data.decode("utf-8", errors="replace")


def parse_letters(value: str) -> list[int]:
    """'B' -> [1]; 'A, C' -> [0, 2]; '1;3' -> [0, 2]."""
    out: list[int] = []
    for tok in re.split(r"[\s,;/|y&]+", value.strip()):
        tok = tok.strip().strip(").").upper()
        if not tok:
            continue
        if len(tok) == 1 and tok in LETTERS:
            out.append(LETTERS.index(tok))
        elif tok.isdigit() and int(tok) >= 1:
            out.append(int(tok) - 1)
    return out


def normalize_qtype(value: str | None) -> str | None:
    if not value:
        return None
    return TYPE_ALIASES.get(normalize_text(value).replace(" ", "_"))


def finalize(pq: ParsedQuestion, declared_type: str | None = None) -> ParsedQuestion:
    """Valida la pregunta, deduce el tipo y marca alternativas que no se deben mezclar."""
    pq.stem = pq.stem.strip()
    pq.options = [OptionIn(text=o.text.strip(), is_correct=o.is_correct,
                           fixed_position=o.fixed_position)
                  for o in pq.options if o.text.strip()]
    if pq.explanation:
        pq.explanation = pq.explanation.strip() or None

    if not pq.stem:
        pq.errors.append("Falta el enunciado.")
    if len(pq.options) < 2:
        pq.errors.append("Se necesitan al menos 2 alternativas.")
    n_correct = sum(o.is_correct for o in pq.options)
    if pq.options and n_correct == 0:
        pq.errors.append("No hay ninguna alternativa marcada como correcta.")

    texts = {normalize_text(o.text) for o in pq.options}
    is_tf = len(pq.options) == 2 and (
        texts <= {"verdadero", "falso"} or texts <= {"true", "false"}
    )
    qtype = declared_type or ("true_false" if is_tf else None)
    if qtype is None or qtype == "single":
        qtype = "multiple" if n_correct > 1 else "single"
    if qtype == "single" and n_correct > 1:
        qtype = "multiple"
        pq.warnings.append("Tenía varias correctas; se cambió a selección múltiple.")
    if qtype == "true_false" and (len(pq.options) != 2 or n_correct != 1):
        pq.errors.append("Verdadero/Falso necesita 2 alternativas y 1 correcta.")
    pq.qtype = qtype  # type: ignore[assignment]

    for o in pq.options:
        if qtype == "true_false" or FIXED_PATTERNS.search(o.text):
            o.fixed_position = True
    return pq


def make_true_false(answer: str) -> list[OptionIn] | None:
    a = normalize_text(answer)
    if a in TRUE_WORDS or a in FALSE_WORDS:
        is_true = a in TRUE_WORDS
        return [OptionIn(text="Verdadero", is_correct=is_true),
                OptionIn(text="Falso", is_correct=not is_true)]
    return None
