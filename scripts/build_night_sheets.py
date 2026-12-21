"""Builds a subject's exam-night sheet from that subject's own chapter text.

Every line comes from the chapter: the points are the chapter's own «الخلاصة في سطر» lines,
the numbers are the chapter's own sentences that state a number, and the traps are the sentences
of its «أخطاء شائعة في الامتحان» section. Nothing is invented and nothing is paraphrased, so a
sheet cannot drift away from the chapter it belongs to.

    python3 scripts/build_night_sheets.py biochemistry
"""
import json, re, sys

SUBJECT_FILE = {
    'anatomy': 'anatomy.json', 'biochemistry': 'biochemistry.json', 'biology': 'biology.json',
    'chemistry': 'chemistry.json', 'english': 'english.json', 'histology': 'histology.json',
    'hospital-management': 'hospital-management.json', 'human-rights': 'human-rights.json',
    'physiology': 'physiology.json', 'quality': 'quality-in-dentistry.json',
}

SKIP_TRAP = ('الخلاصة', 'خمس نقاط', 'اقرا أكتر', 'http')


def blocks(ch):
    for s in ch.get('sections') or []:
        for b in s.get('blocks') or []:
            yield s, b


def text_of(b):
    x = b.get('x')
    if isinstance(x, str):
        return x
    if b.get('t') == 'table':
        return ' '.join(' '.join(r) for r in b.get('rows', []))
    if b.get('t') == 'map':
        return ' '.join(b.get('lines', []))
    return ''


def flat(text):
    return re.sub(r'\s+', ' ', text or '').strip()


def sentences(text):
    return [flat(p) for p in re.split(r'(?<=[.؟])\s+', flat(text)) if flat(p)]


def build(subject):
    path = 'src/content/json/' + SUBJECT_FILE[subject]
    data = json.load(open(path, encoding='utf-8'))
    out = {}
    for cid, ch in data.items():
        sums = [text_of(b).replace('**', '').replace('الخلاصة في سطر:', '').strip()
                for s, b in blocks(ch) if b.get('t') == 'sum']
        points = []
        for line in sums:
            if line and line not in points:
                points.append(line)
            if len(points) == 8:
                break
        # A chapter with few summary lines still opens every section with a sentence that states
        # the point of that section. Those fill the sheet up to eight, in the chapter's own words.
        if len(points) < 8:
            for sec in ch.get('sections') or []:
                for b in sec.get('blocks') or []:
                    if b.get('t') != 'p':
                        continue
                    first = sentences(text_of(b).replace('**', ''))
                    if first:
                        line = first[0]
                        if 30 < len(line) <= 190 and line not in points:
                            points.append(line)
                    break
                if len(points) == 8:
                    break
        numbers = []
        for s, b in blocks(ch):
            if b.get('t') in ('more', 'sum'):
                continue
            for part in sentences(text_of(b).replace('**', '')):
                if re.search(r'\d', part) and 25 < len(part) < 170 and 'http' not in part and part not in numbers:
                    numbers.append(part)
        traps = []
        for s, b in blocks(ch):
            if re.search('أخطاء|غلط|تنبيه', s.get('ar') or ''):
                for part in sentences(text_of(b).replace('**', '')):
                    if len(part) < 12 or any(k in part for k in SKIP_TRAP) or part in traps:
                        continue
                    traps.append(part)
        num = int(re.sub(r'\D', '', cid.split('-ch')[-1]) or 0)
        out[cid] = {
            'title_ar': ch.get('titleAr', ''),
            'title_en': ch.get('titleEn', ''),
            'points': points,
            'numbers': numbers[:5],
            'traps': traps[:6],
            'final_line': points[-1] if points else '',
            'chapter_number': num,
        }
    dest = 'src/content/%s-night-sheets.json' % subject
    json.dump(out, open(dest, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('%s: %d chapters, %d points, %d numbers, %d traps -> %s' % (
        subject, len(out), sum(len(v['points']) for v in out.values()),
        sum(len(v['numbers']) for v in out.values()), sum(len(v['traps']) for v in out.values()), dest))


if __name__ == '__main__':
    build(sys.argv[1])
