#!/usr/bin/env python3
"""فحص المسارد: تعريفات مكررة / مبدّلة / فارغة.
Glossary checker: duplicate, swapped/copied, and empty definitions.

Parses <stamp>/chunks/*-glossary-*.js entries of the shape
  {ar:"...", en:"...", definition:"...", chapters:[...], definitionEn:"..."}
and reports, per subject file:
  - duplicate English term with *different* definitions (conflict)
  - the same definition text attached to two different terms
    (classic symptom of a swapped / copy-pasted definition)
  - definition identical to the term itself
  - empty Arabic or English definition (counted; known backlog)

Report-only by default (exit 0) because the library has a known
definition backlog; pass --strict to fail CI on conflicts.
Stdlib only.
"""
import glob
def build_tree(root):
    """The build tree that is actually published: the stamp in BUILD.txt, else the newest vm* dir."""
    try:
        stamp = open(os.path.join(root, "BUILD.txt"), encoding="utf-8").read().strip()
        if stamp and os.path.isdir(os.path.join(root, stamp, "chunks")):
            return os.path.join(root, stamp)
    except OSError:
        pass
    candidates = sorted(
        (d for d in os.listdir(root) if d.startswith("vm") and os.path.isdir(os.path.join(root, d, "chunks"))),
        key=lambda d: os.path.getmtime(os.path.join(root, d)),
    )
    return os.path.join(root, candidates[-1]) if candidates else os.path.join(root, "vm")

import os
import re
import sys
from collections import defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
def blocks_of(text):
    """Yield each top-level object literal, read with a scanner that knows about string quoting,
    so a brace inside a term or a definition can never split an entry in half."""
    depth = 0
    start = None
    quote = None
    escaped = False
    for i, ch in enumerate(text):
        if quote:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == quote:
                quote = None
            continue
        if ch in "\"'`":
            quote = ch
            continue
        if ch == "{":
            if depth == 0:
                start = i
            depth += 1
        elif ch == "}":
            if depth:
                depth -= 1
                if depth == 0 and start is not None:
                    yield text[start:i + 1]
                    start = None


FIELD_RE = {
    key: re.compile(r'(?<![A-Za-z])' + key + r':([\'"])((?:\\.|(?!\1)[^\\])*)\1')
    for key in ("ar", "en", "definition", "definitionEn")
}


def entries_of(text):
    """Each entry is an object literal whose field order the bundler decides, so every field is
    picked out by name instead of matching the whole shape in one expression: an entry whose
    fields came in another order used to be counted as having an empty English definition."""
    out = []
    for block in blocks_of(text):
        if 'definition:' not in block:
            continue
        row = {}
        for key, rx in FIELD_RE.items():
            m = rx.search(block)
            row[key] = m.group(2) if m else None
        out.append(row)
    return out


def decode(s):
    if s is None:
        return ""
    try:
        return s.encode("utf-8").decode("unicode_escape")
    except Exception:
        return s


def norm(s):
    return re.sub(r"\s+", " ", s.strip().lower())


def check_file(path):
    with open(path, encoding="utf-8", errors="ignore") as fh:
        text = fh.read()
    entries = [
        {k: decode(v or "") for k, v in row.items()}
        for row in entries_of(text)
    ]
    problems = []
    by_term = defaultdict(list)
    by_def = defaultdict(list)
    empty_ar = empty_en = 0
    for e in entries:
        by_term[norm(e["en"])].append(e)
        if norm(e["definition"]):
            by_def[norm(e["definition"])].append(e)
        else:
            empty_ar += 1
        if not norm(e["definitionEn"]):
            empty_en += 1
        if norm(e["definition"]) and norm(e["definition"]) == norm(e["en"]):
            problems.append(f"definition == term: {e['en']!r}")
    for term, group in by_term.items():
        defs = {norm(g["definition"]) for g in group if norm(g["definition"])}
        if len(group) > 1 and len(defs) > 1:
            problems.append(
                f"duplicate term with conflicting definitions: {group[0]['en']!r} x{len(group)}")
    for definition, group in by_def.items():
        terms = {norm(g["en"]) for g in group}
        if len(terms) > 1:
            names = ", ".join(sorted(g["en"] for g in group)[:4])
            problems.append(f"same definition on multiple terms (swapped/copied?): {names}")
    return entries, problems, empty_ar, empty_en


def main():
    strict = "--strict" in sys.argv
    files = sorted(glob.glob(os.path.join(build_tree(ROOT), "chunks", "*-glossary-*.js")))
    if not files:
        print("[glossary] WARNING: no *-glossary-*.js chunks found — pattern may have changed")
        return 1 if strict else 0
    total_problems = 0
    for path in files:
        entries, problems, empty_ar, empty_en = check_file(path)
        total_problems += len(problems)
        print(f"[glossary] {os.path.basename(path)}: {len(entries)} entries, "
              f"{empty_ar} empty AR defs, {empty_en} empty EN defs, "
              f"{len(problems)} conflicts")
        for p in problems[:20]:
            print(f"    - {p}")
        if len(problems) > 20:
            print(f"    ... and {len(problems) - 20} more")
    print(f"[glossary] total conflicts: {total_problems}"
          + ("" if strict else " (report-only; use --strict to fail)"))
    return 1 if (strict and total_problems) else 0


if __name__ == "__main__":
    sys.exit(main())
