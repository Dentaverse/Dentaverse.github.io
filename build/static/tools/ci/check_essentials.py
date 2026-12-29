#!/usr/bin/env python3
"""فحص الملفات الأساسية / Essential-files & homepage-meta checker.

Verifies required site files exist and are non-empty, and that the
homepage carries title, meta description, viewport, canonical, lang/dir.
Stdlib only. Exit code 1 on any failure.
"""
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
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

REQUIRED = [
    "index.html", "404.html", "robots.txt", "sitemap.xml",
    "manifest.webmanifest", "sw.js",
    os.path.join(os.path.basename(build_tree(ROOT)), "main.js"),
    os.path.join(os.path.basename(build_tree(ROOT)), "main.css"),
]
HOMEPAGE_CHECKS = [
    (r"<title>[^<]+</title>", "title"),
    (r'name="description"\s+content="[^"]+"', "meta description"),
    (r'name="viewport"', "viewport meta"),
    (r'rel="canonical"', "canonical link"),
    (r'<html[^>]+lang="ar"', "html lang=ar"),
    (r'<html[^>]+dir="rtl"', "html dir=rtl"),
]


def main():
    failures = []
    for rel in REQUIRED:
        full = os.path.join(ROOT, rel)
        if not os.path.isfile(full):
            failures.append(f"missing file: {rel}")
        elif os.path.getsize(full) == 0:
            failures.append(f"empty file: {rel}")
    index = os.path.join(ROOT, "index.html")
    if os.path.isfile(index):
        with open(index, encoding="utf-8", errors="ignore") as fh:
            html = fh.read()
        for pattern, label in HOMEPAGE_CHECKS:
            if not re.search(pattern, html):
                failures.append(f"index.html missing: {label}")
    robots = os.path.join(ROOT, "robots.txt")
    if os.path.isfile(robots):
        with open(robots, encoding="utf-8", errors="ignore") as fh:
            if "sitemap" not in fh.read().lower():
                print("[essentials] WARNING: robots.txt does not reference the sitemap")
    sitemap = os.path.join(ROOT, "sitemap.xml")
    if os.path.isfile(sitemap):
        with open(sitemap, encoding="utf-8", errors="ignore") as fh:
            count = fh.read().count("<loc>")
        print(f"[essentials] sitemap.xml lists {count} URLs")
        if count == 0:
            failures.append("sitemap.xml contains no <loc> URLs")
    if failures:
        print(f"[essentials] FAILED: {len(failures)}")
        for f in failures:
            print(f"  - {f}")
        return 1
    print("[essentials] OK — required files and homepage meta present")
    return 0


if __name__ == "__main__":
    sys.exit(main())
