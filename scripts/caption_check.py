"""Does a caption share any substance with the picture it sits under?

The gate already compares a caption to its section title, which lets a correct caption sit under
the wrong picture and pass every check we have. This asks the other question: does the caption's
own vocabulary appear in the picture's own words — its label list, the text of the section it sits
in, and (when a cache exists) OCR of the image itself.

fail  : no shared distinctive word at all. The signature of a caption from a different figure.
warn  : one shared word only. A caption may describe a diagram's meaning rather than its words.
pass  : two or more.

OCR is optional and cached in scripts/caption-ocr.json as {url: text}. Without a cache the check
still runs on labels and section text, and says so in its own report rather than pretending.

Usage:
  python3 scripts/caption_check.py                 # report + counts
  python3 scripts/caption_check.py --write-report   # also write scripts/caption-report.json
  python3 scripts/caption_check.py --swap A B       # swap two captions and show the verdicts
"""
import argparse
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUBJECTS = ['anatomy', 'biochemistry', 'biology', 'chemistry', 'english', 'histology',
            'hospital-management', 'human-rights', 'physiology', 'quality-in-dentistry']
OCR_CACHE = os.path.join(ROOT, 'scripts', 'caption-ocr.json')

AR_STOP = set('''من في على عن الى إلى مع هذا هذه ذلك تلك التي الذي الذين هو هي هم ان أن إن كان كانت
يكون تكون ثم قد لقد ما لا لم لن كل بعض بين عند حتى او أو اي أي كما لكن بل غير سوى حيث فيه فيها
منه منها عليه عليها اليه إليه به بها له لها وهو وهي وقد وكان وكانت كذلك ايضا أيضا فقط جدا هنا هناك
شكل صورة الصورة الرسم الشكل يوضح توضح يبين تبين'''.split())
EN_STOP = set('''the a an of in on at to for from with and or but is are was were be been being this that
these those it its as by not no than then so such can may might will would could should shows show
figure fig image picture diagram above below left right panel part seen showing seen'''.split())

DIACRITICS = re.compile('[\u064B-\u0652\u0670\u0640]')


def tokens(text):
    """Distinctive words only: no stop words, no one- and two-letter noise, numbers kept."""
    if not text:
        return set()
    text = DIACRITICS.sub('', str(text))
    out = set()
    for raw in re.split(r'[^0-9A-Za-z\u0621-\u064A]+', text):
        word = raw.strip()
        if not word:
            continue
        if re.fullmatch(r'\d+', word):
            if len(word) >= 1:
                out.add(word)
            continue
        low = word.lower()
        if len(low) < 3 or low in AR_STOP or low in EN_STOP:
            continue
        # the Arabic article is not meaning: «البلازما» and «بلازما» are one word
        out.add(re.sub(r'^ال', '', low))
    return out


def load_ocr():
    if os.path.exists(OCR_CACHE):
        try:
            return json.load(open(OCR_CACHE, encoding='utf-8'))
        except Exception:
            return {}
    return {}


def figures_of(subject):
    path = os.path.join(ROOT, 'src', 'content', 'json', subject + '.json')
    data = json.load(open(path, encoding='utf-8'))
    for cid, ch in data.items():
        sections = ch.get('sections') or []
        for figure in ch.get('figures') or []:
            caption = figure.get('caption') or ''
            if not caption.strip():
                continue
            labels = figure.get('labels') or []
            label_text = ' '.join((entry.get('ar') or '') + ' ' + (entry.get('en') or '') for entry in labels)
            at = figure.get('section')
            section_text = ''
            if isinstance(at, int) and 0 < at <= len(sections):
                section_text = ' '.join(section_text_of(sections[at - 1]))
            yield {
                'subject': subject,
                'chapter': cid,
                'url': figure.get('url') or '',
                'caption': caption,
                'labels': label_text,
                'section': section_text,
            }


def section_text_of(section):
    out = []
    for block in section.get('blocks') or []:
        for key in ('x', 't'):
            value = block.get(key)
            if isinstance(value, str) and value.strip():
                out.append(value)
        for key in ('lines', 'points'):
            for line in block.get(key) or []:
                if isinstance(line, str):
                    out.append(line)
    return out


def verdict(caption, labels, section, ocr):
    cap = tokens(caption)
    if not cap:
        return 'warn', 0, []
    picture = tokens(labels) | tokens(ocr)
    if not picture:
        # a figure with no labels and no OCR text gives the caption nothing to agree with: it is
        # unverifiable, not wrong, and it is counted apart so nobody reads it as a finding
        shared_section = cap & tokens(section)
        return 'unknown', len(shared_section), sorted(shared_section)[:6]
    shared = cap & picture
    if not shared:
        # the picture's own words are silent: fall back to the section it sits in, which is
        # weaker evidence and can only rescue the figure, never fail it twice
        shared_section = cap & tokens(section)
        if shared_section:
            return 'warn', len(shared_section), sorted(shared_section)[:6]
        return 'fail', 0, []
    if len(shared) == 1:
        return 'warn', 1, sorted(shared)[:6]
    return 'pass', len(shared), sorted(shared)[:6]


def run(swap=None, write_report=False):
    ocr = load_ocr()
    rows = []
    for subject in SUBJECTS:
        for figure in figures_of(subject):
            rows.append(figure)
    if swap:
        a, b = swap
        first = next((row for row in rows if row['url'].endswith(a)), None)
        second = next((row for row in rows if row['url'].endswith(b)), None)
        if not first or not second:
            print('swap targets not found')
            return 1
        first['caption'], second['caption'] = second['caption'], first['caption']
        for row in (first, second):
            state, count, shared = verdict(row['caption'], row['labels'], row['section'], ocr.get(row['url'], ''))
            print('%s  %-9s shared=%d  %s' % (row['url'], state, count, ', '.join(shared)))
        return 0
    counts = {'pass': 0, 'warn': 0, 'fail': 0, 'unknown': 0}
    failures = []
    warnings = []
    for row in rows:
        state, count, shared = verdict(row['caption'], row['labels'], row['section'], ocr.get(row['url'], ''))
        counts[state] += 1
        entry = {'url': row['url'], 'chapter': row['chapter'], 'subject': row['subject'],
                 'caption': row['caption'][:160], 'shared': shared, 'count': count}
        if state == 'fail':
            failures.append(entry)
        elif state == 'warn':
            warnings.append(entry)
    print('figures checked: %d' % len(rows))
    print('ocr cache: %s' % ('%d images' % len(ocr) if ocr else 'none (labels and section text only)'))
    print('pass %d | warn %d | fail %d | unverifiable %d' % (counts['pass'], counts['warn'], counts['fail'], counts['unknown']))
    for entry in failures[:10]:
        print('  FAIL %s  %s' % (entry['url'], entry['caption'][:70]))
    if write_report:
        dest = os.path.join(ROOT, 'scripts', 'caption-report.json')
        json.dump({'counts': counts, 'ocr_cached': len(ocr), 'failures': failures,
                   'warnings': warnings[:200]}, open(dest, 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=1)
        print('report -> scripts/caption-report.json')
    return 1 if failures else 0


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--swap', nargs=2, metavar=('A', 'B'))
    parser.add_argument('--write-report', action='store_true')
    args = parser.parse_args()
    sys.exit(run(swap=args.swap, write_report=args.write_report))
