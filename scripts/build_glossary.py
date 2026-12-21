#!/usr/bin/env python3
"""Build a subject's glossary from the terms its chapters already carry.

No new content is written: the Arabic name, the English name and the chapter numbers come from
the chapter files, and the definition is the sentence that chapter already writes about the
term. A term the chapters name but never explain keeps an empty definition rather than an
invented one.

Usage: python3 scripts/build_glossary.py biology biochemistry ...
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, 'src', 'content', 'json')


def norm(text):
    text = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', str(text or ''))
    text = re.sub(r'[أإآٱ]', 'ا', text)
    text = re.sub(r'ى', 'ي', text)
    return re.sub(r'\s+', ' ', text).strip()


def has_term(haystack, term):
    h, t = norm(haystack), norm(term)
    if len(t) < 3:
        return False
    start = 0
    while True:
        at = h.find(t, start)
        if at < 0:
            return False
        after = h[at + len(t):at + len(t) + 1]
        if not re.match(r'[\u0621-\u064A]', after):
            return True
        start = at + 1


def sentences(chapter):
    out = []
    for section in chapter.get('sections') or []:
        if not isinstance(section, dict):
            continue
        for block in section.get('blocks') or []:
            texts = []
            if isinstance(block, str):
                texts.append(block)
            elif isinstance(block, dict):
                for name, value in block.items():
                    if name == 't':
                        continue
                    if isinstance(value, str):
                        texts.append(value)
                    elif isinstance(value, list):
                        texts += [item for item in value if isinstance(item, str)]
            for text in texts:
                for piece in re.split(r'(?<=[.؟!])\s+|\n+', text):
                    clean = re.sub(r'\*\*', '', re.sub(r'\s+', ' ', piece)).strip()
                    if 50 <= len(clean) <= 240:
                        out.append(clean)
    return out


def build(subject):
    path = os.path.join(CONTENT, f'{subject}.json')
    data = json.load(open(path, encoding='utf-8'))
    seen = {}
    order = []
    for chapter_id, chapter in data.items():
        if not isinstance(chapter, dict):
            continue
        found = re.search(r'ch(\d+)$', chapter_id)
        number = int(found.group(1)) if found else None
        prose = sentences(chapter)
        for term in chapter.get('terms') or []:
            ar = (term.get('ar') or '').strip()
            en = (term.get('en') or '').strip()
            if not ar:
                continue
            key = (ar, en)
            if key not in seen:
                seen[key] = {'ar': ar, 'en': en, 'definition': '', 'chapters': []}
                order.append(key)
            entry = seen[key]
            if number is not None and number not in entry['chapters']:
                entry['chapters'].append(number)
            if not entry['definition']:
                for sentence in prose:
                    if has_term(sentence, ar):
                        entry['definition'] = sentence
                        break
    rows = [seen[key] for key in order]
    for row in rows:
        row['chapters'] = sorted(row['chapters'])
    out = os.path.join(ROOT, 'src', 'content', f'{subject}-glossary.json')
    json.dump(rows, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    defined = sum(1 for row in rows if row['definition'])
    print(f'{subject}: {len(rows)} terms, {defined} with a definition ({defined * 100 // max(len(rows), 1)}%), -> {os.path.relpath(out, ROOT)}')


if __name__ == '__main__':
    for name in sys.argv[1:]:
        build(name)
