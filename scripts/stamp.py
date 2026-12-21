"""Stamp the tree with the day it is being published.

The footer used to carry a hand-typed date, so a build from one evening still said
«16 ديسمبر» because nobody retyped the line. This writes the date into a generated
TypeScript module that the app imports, so the line follows the publish and no one
types it. Run it before the gate, as the publish routine does.
"""
import datetime, json, pathlib
try:
    from zoneinfo import ZoneInfo
    today = datetime.datetime.now(ZoneInfo('Africa/Cairo')).date().isoformat()
except Exception:
    today = datetime.date.today().isoformat()
p = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'build-stamp.ts'
p.write_text('/* Written by scripts/stamp.py at publish time. Do not edit by hand. */\n'
             f"export const PUBLISHED_AT = '{today}';\n", encoding='utf-8')
print('build-stamp.ts ->', today)

# The footer prints subjects, chapters, sources and figures on every page. Counting them from
# the chapter files forced every page to load every subject; counting them here, at publish
# time, keeps the numbers right and keeps the first load small.
import glob, os
root = pathlib.Path(__file__).resolve().parent.parent
subjects = chapters = sources = figures = 0
for path in sorted(glob.glob(str(root / 'src' / 'content' / 'json' / '*.json'))):
    data = json.load(open(path, encoding='utf-8'))
    if not isinstance(data, dict):
        continue
    for cid, chapter in data.items():
        if not isinstance(chapter, dict) or 'sections' not in chapter:
            continue
        chapters += 1
        sources += len(chapter.get('sources') or [])
        figures += len(chapter.get('figures') or [])
stats = {'subjects': 10, 'chapters': chapters, 'sources': sources, 'figures': figures}
(root / 'src' / 'content' / 'stats.json').write_text(json.dumps(stats, ensure_ascii=False) + '\n', encoding='utf-8')
print('stats.json ->', stats)
