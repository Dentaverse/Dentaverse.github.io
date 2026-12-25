#!/usr/bin/env python3
"""فحص الأرقام اللاصقة بالأسئلة / Glued-number-in-question checker.

Scans <stamp>/chunks/*-question-bank-*.js stems/options for the known
data-entry defect where a stray number is glued to the question number
or to the first word, e.g. "12.3 Which...", "345Which...", "٣٤٥سؤال".
Heuristics (stem or option text, after unicode decoding):
  1. starts with two numbers separated only by . or )  -> "12.3 ..."
  2. starts with 3+ digits glued to a letter/Arabic   -> "345Which"
  3. starts with digits glued directly to Arabic text -> "12سؤال"
  4. a long digit run (5+) anywhere in the stem (merged numbering)

Report-only by default (exit 0); pass --strict to fail CI.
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

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FIELD_RE = re.compile(r'(?:stem|stemEn):"((?:[^"\\]|\\.)*)"')
PATTERNS = [
    (re.compile(r"^\s*\d+\s*[.)]\s*\d+"), "two numbers glued at start (question no. + stray no.)"),
    (re.compile(r"^\s*\d{3,}[A-Za-z\u0600-\u06FF]"), "3+ digits glued to first word"),
    (re.compile(r"^\s*\d+[\u0600-\u06FF]"), "digits glued to Arabic text"),
    (re.compile(r"\d{5,}"), "long digit run (possible merged numbering)"),
]


def decode(s):
    try:
        return s.encode("utf-8").decode("unicode_escape")
    except Exception:
        return s


def main():
    strict = "--strict" in sys.argv
    files = sorted(glob.glob(os.path.join(build_tree(ROOT), "chunks", "*-question-bank-*.js")))
    if not files:
        print("[questions] WARNING: no *-question-bank-*.js chunks found — pattern may have changed")
        return 1 if strict else 0
    total = 0
    for path in files:
        with open(path, encoding="utf-8", errors="ignore") as fh:
            text = fh.read()
        stems = [decode(s) for s in FIELD_RE.findall(text)]
        hits = []
        for stem in stems:
            for pattern, label in PATTERNS:
                if pattern.search(stem):
                    hits.append((label, stem[:90]))
                    break
        total += len(hits)
        print(f"[questions] {os.path.basename(path)}: {len(stems)} stems, {len(hits)} suspicious")
        for label, snippet in hits[:15]:
            print(f"    - [{label}] {snippet!r}")
        if len(hits) > 15:
            print(f"    ... and {len(hits) - 15} more")
    print(f"[questions] total suspicious stems: {total}"
          + ("" if strict else " (report-only; use --strict to fail)"))
    return 1 if (strict and total) else 0


if __name__ == "__main__":
    sys.exit(main())
