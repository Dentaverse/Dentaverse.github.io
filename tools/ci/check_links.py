#!/usr/bin/env python3
"""فحص الروابط الداخلية المكسورة / Broken internal link checker.

Scans every .html file, extracts href/src attributes, and verifies that
internal targets exist on disk (directories resolve to index.html).
External URLs, anchors, mailto/tel/data/javascript links are skipped.
Stdlib only. Exit code 1 if any broken internal link is found.
"""
import os
import re
import sys
from urllib.parse import unquote, urlparse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ATTR_RE = re.compile(r'(?:href|src)\s*=\s*["\']([^"\']+)["\']', re.I)
SKIP_PREFIXES = ("http://", "https://", "//", "mailto:", "tel:", "data:",
                 "javascript:", "#", "blob:")


def target_exists(url_path, base_dir):
    path = unquote(urlparse(url_path).path)
    if not path:
        return True
    if path.startswith("/"):
        full = os.path.join(ROOT, path.lstrip("/"))
    else:
        full = os.path.normpath(os.path.join(base_dir, path))
    if os.path.isfile(full):
        return True
    if os.path.isdir(full) and os.path.isfile(os.path.join(full, "index.html")):
        return True
    # Extensionless URL that maps to <path>/index.html or <path>.html
    if os.path.isfile(os.path.join(full, "index.html")):
        return True
    if os.path.isfile(full + ".html"):
        return True
    return False


def main():
    broken = []
    checked = 0
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in (".git", "node_modules")]
        for name in filenames:
            if not name.endswith(".html"):
                continue
            fpath = os.path.join(dirpath, name)
            with open(fpath, encoding="utf-8", errors="ignore") as fh:
                html = fh.read()
            for url in ATTR_RE.findall(html):
                url = url.strip()
                if not url or url.lower().startswith(SKIP_PREFIXES):
                    continue
                checked += 1
                if not target_exists(url, dirpath):
                    broken.append((os.path.relpath(fpath, ROOT), url))
    print(f"[links] checked {checked} internal references")
    if broken:
        print(f"[links] BROKEN: {len(broken)}")
        for src, url in broken[:100]:
            print(f"  {src} -> {url}")
        if len(broken) > 100:
            print(f"  ... and {len(broken) - 100} more")
        return 1
    print("[links] OK — no broken internal links")
    return 0


if __name__ == "__main__":
    sys.exit(main())
