from pathlib import Path

from ..schemas import ParsedQuestion
from .common import decode_text
from .csv_import import parse_csv
from .json_import import parse_json
from .md_import import parse_markdown

SUPPORTED = {".md": "markdown", ".markdown": "markdown", ".txt": "markdown",
             ".csv": "csv", ".json": "json"}


class UnsupportedFormat(Exception):
    pass


def parse_file(filename: str, data: bytes) -> tuple[str, list[ParsedQuestion], list[str]]:
    ext = Path(filename).suffix.lower()
    fmt = SUPPORTED.get(ext)
    if fmt is None:
        raise UnsupportedFormat(
            f"Formato '{ext or '?'}' aún no soportado. En la fase 1 se aceptan "
            ".md, .txt, .csv y .json (Word y PDF llegan en la fase 2)."
        )
    text = decode_text(data)
    if fmt == "markdown":
        qs, errs = parse_markdown(text)
    elif fmt == "csv":
        qs, errs = parse_csv(text)
    else:
        qs, errs = parse_json(text)
    return fmt, qs, errs
