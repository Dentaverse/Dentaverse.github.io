#!/usr/bin/env python3
"""تشغيل كل فحوص الجودة / Run all quality checks.

Usage: python3 tools/ci/run_all.py [--strict]
Links + essentials always gate (exit 1 on failure). Glossary and
question-number checks are report-only unless --strict is passed,
until the known content backlog is cleared.
"""
import subprocess
import sys
import os

HERE = os.path.dirname(os.path.abspath(__file__))
CHECKS = [
    ("essentials", "check_essentials.py", []),
    ("links", "check_links.py", []),
    ("glossary", "check_glossary.py", ["--strict"] if "--strict" in sys.argv else []),
    ("questions", "check_question_numbers.py", ["--strict"] if "--strict" in sys.argv else []),
]


def main():
    failed = []
    for name, script, args in CHECKS:
        print(f"\n=== {name} ===")
        result = subprocess.run([sys.executable, os.path.join(HERE, script), *args])
        if result.returncode != 0:
            failed.append(name)
    print("\n=== summary ===")
    if failed:
        print(f"FAILED: {', '.join(failed)}")
        return 1
    print("ALL CHECKS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
