#!/usr/bin/env python3
"""Export one subject's live chapter JSON for handing to the content agent.

Run this immediately before `tools file build` for the same subject, so the
export and the build come from the same source tree and cannot drift a
generation apart. The filename carries the capture time.

Drawings and photographs are counted separately, because the library now
carries both: a drawing explains the idea, a photograph shows the real thing.
An entry the classifier cannot place is counted as unclear rather than guessed
into one of the two. Entries with no source_url are listed by name, because
they are the ones whose provenance has to be filled in before publication
anywhere else.

    python3 scripts/export-subject.py biology
"""
import datetime
import json
import pathlib
import sys

subject = sys.argv[1] if len(sys.argv) > 1 else 'biology'
src = pathlib.Path('src/content/json') / f'{subject}.json'
data = json.loads(src.read_text(encoding='utf-8'))
stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
out = pathlib.Path('/downloads') / f'{subject}-subject-{stamp}.json'
out.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')

DRAWING = ('رسم', 'مخطط', 'نموذج', 'صيغة', 'توضيحي', 'دورة', 'شكل')
PHOTO = ('ميكروسكوب', 'مجهر', 'صبغة', 'H&E', 'مقطع نسيجي', 'صورة', 'شعاعي',
         'تصوير', 'مسحة', 'فوتوغراف', 'مجسم')


def kind(figure):
    """drawing / photograph / unclear, from the source extension and the caption."""
    source = (figure.get('source_url') or '').lower()
    caption = figure.get('caption') or ''
    if source.endswith('.svg'):
        return 'drawing'
    drawn = any(word in caption for word in DRAWING)
    seen = any(word in caption for word in PHOTO)
    if drawn and not seen:
        return 'drawing'
    if seen and not drawn:
        return 'photograph'
    return 'unclear'


counts = {'drawing': 0, 'photograph': 0, 'unclear': 0}
no_source = []
for chapter_id, chapter in data.items():
    for figure in chapter.get('figures', []):
        counts[kind(figure)] += 1
        if not (figure.get('source_url') or '').strip():
            no_source.append((chapter_id, figure.get('url'), figure.get('credit')))

total = sum(counts.values())
print(f'{out}  chapters={len(data)}  figures={total}')
print(f'  drawings={counts["drawing"]}  photographs={counts["photograph"]}  unclear={counts["unclear"]}')
print(f'  no source_url: {len(no_source)}')
for chapter_id, url, credit in no_source:
    print(f'    {chapter_id}  {url}  credit={credit}')
for chapter_id, chapter in data.items():
    figures = chapter.get('figures', [])
    if not figures:
        continue
    kinds = [kind(figure) for figure in figures]
    print(f'  {chapter_id}: {len(figures)} '
          f'(drawings={kinds.count("drawing")}, photographs={kinds.count("photograph")}, '
          f'unclear={kinds.count("unclear")})')
