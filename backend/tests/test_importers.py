from pathlib import Path

from app.importers.registry import parse_file

TEMPLATES = Path(__file__).resolve().parent.parent / "app" / "template_files"
EXAMPLES = Path(__file__).resolve().parents[2] / "ejemplos"


def _check_template_questions(qs):
    assert len(qs) == 4
    assert all(not q.errors for q in qs), [q.errors for q in qs]
    assert qs[0].qtype == "single"
    assert [o.is_correct for o in qs[0].options] == [False, True, False]
    assert qs[1].qtype == "multiple"
    assert sum(o.is_correct for o in qs[1].options) == 2
    assert qs[2].qtype == "true_false"
    assert [o.text for o in qs[2].options] == ["Verdadero", "Falso"]
    assert qs[2].options[0].is_correct
    assert all(o.fixed_position for o in qs[2].options)


def test_markdown_template():
    fmt, qs, errs = parse_file("plantilla.md", (TEMPLATES / "plantilla.md").read_bytes())
    assert fmt == "markdown" and not errs
    _check_template_questions(qs)
    assert qs[0].topic_name == "Describe cloud service types"
    assert qs[0].reference.startswith("https://")
    assert "proveedor administra" in qs[0].explanation


def test_csv_template_semicolon():
    fmt, qs, errs = parse_file("plantilla.csv", (TEMPLATES / "plantilla.csv").read_bytes())
    assert fmt == "csv" and not errs
    _check_template_questions(qs)


def test_csv_cp1252_comma():
    text = "question,option_a,option_b,answer\n¿Qué es SaaS?,Software,Hardware,A\n"
    _, qs, errs = parse_file("x.csv", text.encode("cp1252"))
    assert not errs and qs[0].stem == "¿Qué es SaaS?" and qs[0].options[0].is_correct


def test_json_template():
    fmt, qs, errs = parse_file("plantilla.json", (TEMPLATES / "plantilla.json").read_bytes())
    assert fmt == "json" and not errs
    _check_template_questions(qs)


def test_examples_file_parses_cleanly():
    _, qs, errs = parse_file("az900.md", (EXAMPLES / "az900-muestra.md").read_bytes())
    assert not errs and len(qs) == 12
    assert all(not q.errors for q in qs), [(q.index, q.errors) for q in qs]


def test_errors_are_reported():
    text = "## 1\nSin alternativas\n## 2\n¿Pregunta?\n- [ ] a\n- [ ] b\n"
    _, qs, _ = parse_file("x.md", text.encode())
    assert "Se necesitan al menos 2 alternativas." in qs[0].errors
    assert "No hay ninguna alternativa marcada como correcta." in qs[1].errors


def test_comment_lines_are_ignored_inside_blocks():
    text = ("## 1\n¿X?\n- [x] a\n- [ ] b\nExplicación: porque sí.\n\n"
            "# --- Bloque 2 ---\n\n## 2\n¿Y?\n- [ ] a\n- [x] b\n")
    _, qs, _ = parse_file("x.md", text.encode())
    assert qs[0].explanation == "porque sí."
    assert not qs[0].warnings and len(qs) == 2


def test_all_of_the_above_is_fixed():
    text = "## 1\n¿X?\n- [ ] a\n- [ ] b\n- [x] Todas las anteriores\n"
    _, qs, _ = parse_file("x.md", text.encode())
    assert [o.fixed_position for o in qs[0].options] == [False, False, True]


def test_unsupported_format():
    import pytest
    from app.importers.registry import UnsupportedFormat
    with pytest.raises(UnsupportedFormat):
        parse_file("x.docx", b"")
