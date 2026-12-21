#!/usr/bin/env python3
"""Build the four hand-made drawings from one template, in both directions.

Why this file exists
  The four drawings were each written by hand in their own pass, and every defect they
  produced came from that: one footer copied from the Arabic file kept its RTL anchor and
  ran off the English canvas, one timeline was mirrored whole so English read it backwards,
  one footer was a different colour. Fixing those four files fixes four files. This makes
  the fifth one impossible to build wrong.

What is derived rather than typed
  - direction: the <svg> root's direction attribute, from the language, once per file;
  - reading edge: in the RTL output the list column sits on the right, in the LTR output on
    the left, and text hangs off it with text-anchor="start", which is the direction-relative
    start. The anchor is therefore the same word in both files and still correct in both;
  - axis direction: the timeline runs in reading order, so its arrow points with the
    direction, and its markers are mirrored, not renumbered;
  - footer: always text-anchor="middle" at the canvas centre, always the accent colour, in
    every drawing and both languages.

Usage
  python3 scripts/build_drawings.py --write   # regenerate all eight files
  python3 scripts/build_drawings.py --check   # exit 1 if a file on disk differs from the template
"""
import os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'photos')

W = 390
INK = '#1c1c1c'
ACCENT = '#38a9a7'
CREAM = '#fdfcf8'
MUTED = '#6b6b6b'

LANG_DIR = {'ar': 'rtl', 'en': 'ltr'}


def frame(height, lang):
    """SVG root, background and markers. Direction is a parameter, never typed per drawing."""
    direction = LANG_DIR[lang]
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" '
        'direction="%s" font-family="sans-serif">\n'
        '<rect width="%d" height="%d" fill="%s"/>\n'
        '<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" '
        'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="%s"/></marker>'
        '<marker id="t" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" '
        'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="%s"/></marker></defs>\n'
        % (W, height, W, height, direction, W, height, CREAM, INK, ACCENT)
    )


def text(x, y, size, body, anchor='middle', fill=INK, weight=None):
    w = ' font-weight="bold"' if weight else ''
    return ('<text x="%s" y="%s" font-size="%s" text-anchor="%s" fill="%s"%s>%s</text>\n'
            % (x, y, size, anchor, fill, w, body))


def footer(body, height, pad=12, size=9):
    """One footer rule for every drawing: centred on the canvas, in the accent colour."""
    return text(W / 2, height - pad, size, body, 'middle', ACCENT)


def reading_edge(lang):
    """The edge a vertical list hangs from, and the anchor its labels use.

    In RTL the column is on the right and text runs leftward from it; in LTR the column is on
    the left and text runs rightward. text-anchor="start" means "the reading edge" in both, so
    the anchor word does not change and cannot be copied wrong from one language to the other.
    """
    if LANG_DIR[lang] == 'rtl':
        return {'col': 352, 'label': 326, 'anchor': 'start'}
    return {'col': 38, 'label': 64, 'anchor': 'start'}


# ---------------------------------------------------------------- quality ch01: timeline
Q01 = {
    'h': 210,
    'items': [  # chronological order; the template decides which way time runs on the page
        {'year': {'ar': '1939', 'en': '1939'},
         'who': {'ar': 'شوهارت', 'en': 'Shewhart'},
         'sub': {'ar': ['دورة شوهارت'], 'en': ['the Shewhart cycle']}},
        {'year': {'ar': '1950', 'en': '1950'},
         'who': {'ar': 'ديمنج', 'en': 'Deming'},
         'sub': {'ar': ['نقلها لليابان'], 'en': ['takes it to Japan']}},
        {'year': {'ar': '1951', 'en': '1951'},
         'who': {'ar': 'PDCA', 'en': 'PDCA'},
         'sub': {'ar': ['الصيغة اليابانية،', 'وديمنج فضّل PDSA'], 'en': ['the Japanese form', 'Deming preferred PDSA']}},
        {'year': {'ar': 'الثمانينيات', 'en': 'the 1980s'},
         'who': {'ar': 'الانتشار', 'en': 'Spread'},
         'sub': {'ar': ['تطبيق واسع', 'في الصناعة'], 'en': ['wide use', 'in industry']}},
    ],
    'foot': {'ar': 'الدورة أقدم من الثمانينيات؛ اللي انتشر هو تطبيقها',
             'en': 'The cycle is older than the 1980s; what spread was its use'},
}


def quality_ch01(lang):
    h = Q01['h']
    s = frame(h, lang)
    items = Q01['items']
    n = len(items)
    # markers sit on a rail; the rail's free ends stay clear of the canvas edge
    first, last = 50.0, W - 50.0
    step = (last - first) / (n - 1)
    xs = [first + i * step for i in range(n)]
    if LANG_DIR[lang] == 'rtl':
        xs = xs[::-1]           # time reads right to left
        line = '<line x1="%.1f" y1="96" x2="%.1f" y2="96" stroke="%s" stroke-width="1.6" marker-end="url(#a)"/>\n' % (
            W - 40, 40, INK)
    else:
        line = '<line x1="40" y1="96" x2="%.1f" y2="96" stroke="%s" stroke-width="1.6" marker-end="url(#a)"/>\n' % (
            W - 40, INK)
    s += line
    for x, item in zip(xs, items):
        s += '<circle cx="%.1f" cy="96" r="6" fill="%s"/>\n' % (x, ACCENT)
        s += text('%.1f' % x, 80, 11, item['year'][lang], 'middle', INK, weight=True)
        s += text('%.1f' % x, 122, 10, item['who'][lang], 'middle', ACCENT)
        for i, row in enumerate(item['sub'][lang]):
            s += text('%.1f' % x, 136.0 + 11 * i, 8.5, row, 'middle', MUTED)
    s += footer(Q01['foot'][lang], h)
    return s + '</svg>\n'


# ---------------------------------------------------------------- quality ch02: three sides
Q02 = {
    'h': 330,
    'sides': [
        {'at': (195, 62), 'title': {'ar': 'المجتمع', 'en': 'The community'},
         'sub': {'ar': 'متاحة · مريحة · إنسانية', 'en': 'available · comfortable · humane'},
         'above': True},
        {'at': (104, 200), 'title': {'ar': 'فريق الصحة', 'en': 'The health team'},
         'sub': {'ar': 'مهارات · موارد · بيئة عمل', 'en': 'skills · resources · a work environment'},
         'above': False},
        {'at': (286, 200), 'title': {'ar': 'مدير المؤسسة', 'en': 'The manager'},
         'sub': {'ar': 'أفضل خدمة · أقل تكلفة', 'en': 'the best service · the lowest cost'},
         'above': False},
    ],
    'centre': {'ar': 'الخدمات الصحية', 'en': 'Health care services'},
    'foot': {'ar': 'كل طرف بيقيس بحاجة تانية', 'en': 'Each side measures with a different need'},
}


def quality_ch02(lang):
    h = Q02['h']
    s = frame(h, lang)
    s += '<polygon points="195,62 286,200 104,200" fill="none" stroke="%s" stroke-width="2.5"/>\n' % ACCENT
    for side in Q02['sides']:
        x, y = side['at']
        s += '<circle cx="%s" cy="%s" r="7" fill="%s"/>\n' % (x, y, ACCENT)
    for side in Q02['sides']:
        x, y = side['at']
        if side['above']:
            s += text(x, 46, 11, side['title'][lang], 'middle', INK, weight=True)
            s += text(x, 58, 8.5, side['sub'][lang], 'middle', MUTED)
        else:
            s += text(x, 224, 11, side['title'][lang], 'middle', INK, weight=True)
            s += text(x, 237, 8.5, side['sub'][lang], 'middle', MUTED)
    s += text(195, 150, 11, Q02['centre'][lang], 'middle', ACCENT)
    s += footer(Q02['foot'][lang], h, pad=14, size=10)
    return s + '</svg>\n'


# ---------------------------------------------------------------- hospital ch04: five steps
H04 = {
    'h': 390,
    'steps': [
        {'at': (195.0, 66.0), 'label_at': (195.0, 16.0), 'lines': {'ar': ['تحديد', 'المشكلة'], 'en': ['Identify', 'the problem']}},
        {'at': (282.5, 129.6), 'label_at': (288.5, 79.6), 'lines': {'ar': ['جمع', 'المعلومات'], 'en': ['Gather', 'information']}},
        {'at': (249.1, 232.4), 'label_at': (249.1, 280.4), 'lines': {'ar': ['توليد', 'البدائل'], 'en': ['Generate', 'alternatives']}},
        {'at': (140.9, 232.4), 'label_at': (140.9, 280.4), 'lines': {'ar': ['تقييم', 'البدائل'], 'en': ['Evaluate', 'alternatives']}},
        {'at': (107.5, 129.6), 'label_at': (101.5, 79.6), 'lines': {'ar': ['التنفيذ', 'والمتابعة'], 'en': ['Implement and', 'follow up']}},
    ],
    'foot': {'ar': 'خمس خطوات، والمتابعة ترجّعك للمشكلة',
             'en': 'Five steps, and the follow-up takes you back to the problem'},
}

H04_ARROWS = [
    (224.1, 87.2, 251.8, 107.2),
    (271.4, 163.8, 260.8, 196.3),
    (213.1, 232.4, 178.9, 232.4),
    (129.8, 198.2, 119.2, 165.7),
    (136.6, 108.4, 164.3, 88.3),
]


def hospital_ch04(lang):
    h = H04['h']
    s = frame(h, lang)
    for x1, y1, x2, y2 in H04_ARROWS:
        s += ('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="1.6" marker-end="url(#a)"/>\n'
              % (x1, y1, x2, y2, INK))
    s += ('<path d="M 140.5 129.6 C 185.0 174.0 185.0 142.0 160.0 84.0" fill="none" stroke="%s" '
          'stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#t)"/>\n' % ACCENT)
    for i, step in enumerate(H04['steps'], 1):
        cx, cy = step['at']
        lx, ly = step['label_at']
        s += '<circle cx="%s" cy="%s" r="31" fill="%s"/>\n' % (cx, cy, ACCENT)
        s += text(cx, cy + 5, 13, str(i), 'middle', '#ffffff')
        for j, row in enumerate(step['lines'][lang]):
            s += text(lx, ly + 12 * j, 10, row, 'middle', INK)
    s += footer(H04['foot'][lang], h, size=9.5)
    return s + '</svg>\n'


# ---------------------------------------------------------------- hospital ch05: nine duties
H05 = {
    'h': 548,
    'items': [
        {'t': {'ar': 'تخطيط القوى العاملة', 'en': 'Workforce planning'},
         's': {'ar': 'تحديد العدد والمزيج المهني', 'en': 'Numbers and skill mix'}},
        {'t': {'ar': 'تحليل الوظائف والوصف الوظيفي', 'en': 'Job analysis and description'},
         's': {'ar': 'المتطلبات والواجبات والمسؤولية', 'en': 'Requirements, duties, responsibility'}},
        {'t': {'ar': 'الاستقطاب والاختيار', 'en': 'Recruitment and selection'},
         's': {'ar': 'عملية متسقة وشفافة', 'en': 'A consistent, transparent process'}},
        {'t': {'ar': 'التحقق من الاعتمادات', 'en': 'Credential verification'},
         's': {'ar': 'المؤهلات والتراخيص والشهادات', 'en': 'Qualifications, licences, certificates'}},
        {'t': {'ar': 'التوجيه الأولي', 'en': 'Induction'},
         's': {'ar': 'تعريف العامل الجديد بالمكان', 'en': 'Showing the new worker the place'}},
        {'t': {'ar': 'التعليم والتدريب', 'en': 'Education and training'},
         's': {'ar': 'احتياجات التدريب والتعليم المستمر', 'en': 'Training needs and continuing education'}},
        {'t': {'ar': 'تقييم الأداء والكفاءة', 'en': 'Performance and competence review'},
         's': {'ar': 'الأداء واحتياجات التطوير', 'en': 'Performance and development needs'}},
        {'t': {'ar': 'ملفات العاملين والسرية', 'en': 'Personnel files and confidentiality'},
         's': {'ar': 'ملف كامل ودقيق لكل عامل', 'en': 'A complete, accurate file for each worker'}},
        {'t': {'ar': 'الاحتفاظ بالكفاءات', 'en': 'Retention'},
         's': {'ar': 'تقليل دوران العمل', 'en': 'Reducing turnover'}},
    ],
    'foot': {'ar': 'تسع مسؤوليات، والقسم بيسأل عنها كقائمة',
             'en': 'Nine responsibilities, and the department is asked for them as a list'},
}


def hospital_ch05(lang):
    h = H05['h']
    edge = reading_edge(lang)
    s = frame(h, lang)
    top, gap = 34, 56
    bottom = top + gap * (len(H05['items']) - 1)
    s += ('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="2.5"/>\n'
          % (edge['col'], top, edge['col'], bottom, ACCENT))
    for i, item in enumerate(H05['items']):
        y = top + gap * i
        s += '<circle cx="%s" cy="%s" r="15" fill="%s"/>\n' % (edge['col'], y, ACCENT)
        s += text(edge['col'], y + 4, 11, str(i + 1), 'middle', '#ffffff')
        s += text(edge['label'], y - 3, 10.5, item['t'][lang], edge['anchor'], INK)
        s += text(edge['label'], y + 10, 8.5, item['s'][lang], edge['anchor'], MUTED)
    s += footer(H05['foot'][lang], h, pad=16)
    return s + '</svg>\n'


DRAWINGS = [
    ('quality/ch01-fig1', quality_ch01),
    ('quality/ch02-fig1', quality_ch02),
    ('hospital-management/ch04-fig1', hospital_ch04),
    ('hospital-management/ch05-fig1', hospital_ch05),
]


def build():
    out = {}
    for stem, fn in DRAWINGS:
        for lang, suffix in (('ar', ''), ('en', '-en')):
            out[os.path.join(OUT, stem + suffix + '.svg')] = fn(lang)
    return out


def main():
    write = '--write' in sys.argv
    files = build()
    drift = []
    for path, body in files.items():
        old = None
        if os.path.exists(path):
            with open(path, encoding='utf-8') as fh:
                old = fh.read()
        if old != body:
            drift.append(path)
            if write:
                with open(path, 'w', encoding='utf-8') as fh:
                    fh.write(body)
    if write:
        print('wrote %d file(s), %d changed' % (len(files), len(drift)))
        return 0
    if drift:
        print('DRIFT: %d of %d file(s) differ from the template:' % (len(drift), len(files)))
        for p in drift:
            print(' -', os.path.relpath(p, ROOT))
        return 1
    print('all %d drawing(s) match the template' % len(files))
    return 0


if __name__ == '__main__':
    sys.exit(main())
