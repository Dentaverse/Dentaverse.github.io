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
ENTRY_RE = re.compile(
    r'\{ar:"(?P<ar>(?:[^"\\]|\\.)*)",en:"(?P<en>(?:[^"\\]|\\.)*)",'
    r'definition:"(?P<definition>(?:[^"\\]|\\.)*)"'
    r'(?:,chapters:\[[^\]]*\])?'
    r'(?:,definitionEn:"(?P<definitionEn>(?:[^"\\]|\\.)*)")?'
)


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
        {k: decode(v) for k, v in m.groupdict().items()}
        for m in ENTRY_RE.finditer(text)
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
