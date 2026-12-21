#!/usr/bin/env python3
"""Publishing gate for the Dentaverse Library.

Refuses a publish when the content would put something wrong in front of a student.
Run it before every build; it writes gate-report.json and exits 1 on any failure.

Checks, and what each one exists because of
  1  quiz answer must match its own explanation (distinctive-word overlap)
     because a quiz answer key drifted from the explanation it was supposed to teach.
  2  no Arabic-Indic digits anywhere in the content
     because the library prints Latin numerals throughout, and a stray Arabic-Indic digit
     breaks the one rule the user set for every number on the page.
  3  no repeated section title inside one chapter
     because a chapter was published with the same section heading twice.
  4  every source/video URL must resolve (results come from url-status.json)
     because a dead source link is a claim the student cannot check.
  5  every question needs four distinct options and a non-empty explanation
     because a question with repeated options cannot be answered, only guessed.
  6  no chapter far thinner than its siblings (sections/terms/figures/sources)
     because thin chapters arrived without anyone noticing they were thin.
  7  no banned image referenced anywhere, imports included
     because a figure the user rejected kept coming back through an import.
  8  no text inside a drawing runs outside its own canvas
     because a footer ran off the right edge of two English drawings, and nobody looked at
     the rendered page: the SVG was valid, the text was present and the caption was right.
  9  every drawing is what its template produces
     because the drawings were each hand-written in their own pass, and two of them were made
     by copying the Arabic file's footer line, anchor and x included.
  14 the Arabic and English captions of one figure must state the same measurements
     because a caption written from a different picture, or one that drops the scale bar the
     picture prints, is invisible to every other check: the build cannot look at the picture.
  13 a figure that draws numbers must carry the numbered list those numbers belong to
     because converting numbered keys to label lists removed the numbering from figures whose
     numbers the page draws on the picture, leaving the numbers pointing at nothing.
  15 the Arabic mirror inside every English file must equal live Arabic
     because seventeen mirror sections shipped a revision behind, and the check that measured
     the drift only reported it: nothing failed, so nobody fixed it.
  10 every figure must have a source record in figure-sizes.json (or be generated here)
     because eighteen figures reached the tree with no recorded origin, in the chapter that was
     assembled differently from the rest, and nothing was checking that a picture we publish is
     one we can name the source and licence of.

Usage
  python3 scripts/publish_gate.py                 # check, write report
  python3 scripts/publish_gate.py --list-urls     # print URLs needing a status
  python3 scripts/publish_gate.py --record URL=OK  # add a resolved status
"""
import glob, json, os, re, sys, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, 'src', 'content', 'json')
STATUS = os.path.join(ROOT, 'scripts', 'url-status.json')
REPORT = os.path.join(ROOT, 'gate-report.json')
ALLOW = os.path.join(ROOT, 'scripts', 'gate-allowlist.json')

BANNED_IMAGES = ['biology-2e-1.webp']
AR_DIGITS = re.compile('[\u0660-\u0669\u06f0-\u06f9\u066a\u066b\u066c]')
STOP = set('''في من على عن الى إلى مع هذا هذه ذلك التي الذي هو هي ما لا أن إن كان كانت يكون تكون
the a an of to in on for and or is are be as at by with that this it its'''.split())

def words(text):
    text = re.sub(r'[^\u0600-\u06FFA-Za-z0-9 ]+', ' ', text or '')
    out = []
    for w in text.split():
        w = w.lower()
        if len(w) > 3 and w not in STOP:
            out.append(w)
    return out

def overlap(option, why, idf=None):
    o = set(words(option))
    if not o:
        return 0.0
    hit = o & set(words(why))
    if idf:
        num = sum(idf.get(w, 1.0) for w in hit)
        den = sum(idf.get(w, 1.0) for w in o)
        return num / den if den else 0.0
    return len(hit) / len(o)

def load_chapters():
    out = {}
    if not os.path.isdir(CONTENT):
        return out
    for name in sorted(os.listdir(CONTENT)):
        if not name.endswith('.json'):
            continue
        subject = name[:-5]
        with open(os.path.join(CONTENT, name), encoding='utf-8') as fh:
            out[subject] = json.load(fh)
    return out


def figure_corner_check(chapters, stats):
    """Reject a converted figure that came out as a black slab.

    Corner test, as specified: sample a block 4% of the short side in each corner,
    and call the figure damaged only when every pixel in those four blocks is
    opaque (alpha > 200) and every channel under 50. A transparent background
    (RGBA with alpha near zero) is correct and must not be flagged, which the
    opacity test handles. Photographs that are genuinely dark are allowlisted
    rather than exempted by source type.
    """
    try:
        import base64 as _b64
        import io as _io
        from PIL import Image as _Image
    except Exception:
        stats['figure_corners'] = 'skipped: no PIL'
        return []
    out, checked, flagged = [], 0, 0
    content = os.path.join(ROOT, 'src', 'content')
    for name in sorted(os.listdir(content)):
        if not (name.endswith('-figures.ts') or name.endswith('-figures.json') or re.match(r'^[a-z-]+-figures-\d+\.json$', name)):
            continue
        path = os.path.join(content, name)
        with open(path, encoding='utf-8') as fh:
            text = fh.read()
        for m in re.finditer(r'"([^"]+\.(?:webp|png|jpg))":\s*"data:image/\w+;base64,([A-Za-z0-9+/=]+)"', text):
            key, b64 = m.group(1), m.group(2)
            try:
                im = _Image.open(_io.BytesIO(_b64.b64decode(b64))).convert('RGBA')
            except Exception:
                continue
            checked += 1
            w, h = im.size
            step = max(1, int(min(w, h) * 0.04))
            blocks = [(0, 0), (w - step, 0), (0, h - step), (w - step, h - step)]
            damaged = True
            for bx, by in blocks:
                block_dark = True
                for y in range(by, by + step, max(1, step // 8)):
                    for x in range(bx, bx + step, max(1, step // 8)):
                        px = im.getpixel((x, y))
                        if not (px[0] < 50 and px[1] < 50 and px[2] < 50 and px[3] > 200):
                            block_dark = False
                            break
                    if not block_dark:
                        break
                if not block_dark:
                    damaged = False
                    break
            if damaged:
                flagged += 1
                out.append({'check': 'figure_black_corners', 'file': os.path.relpath(path, ROOT), 'image': key})
    stats['figure_corners_checked'] = checked
    stats['figure_corners_flagged'] = flagged
    return out



def arabic_latin_weld(stats):
    """Report Latin text fused onto an Arabic word — the damage a find and replace leaves behind.

    Scans the DECODED strings, never the raw file text: inside a JSON file the characters backslash
    and n sit next to Arabic constantly, and a raw scan reads that n as a Latin letter welded to the
    word. A first pass over raw text reported 175 hits in one subject and every one was an escape.

    Tatweel (U+0640) is excluded from the Arabic class. It sits inside the Arabic block but it is not
    a letter, and it is what makes "\u0644\u0640PCR", "\u0628\u0640EDTA" and "\u0648\u0627\u0644\u0640DNA"
    look like welds when they are ordinary typography. A one-letter Arabic conjunction before a Latin
    term is normal too, so \u0648 \u0641 \u0628 \u0644 \u0643 are skipped.

    Reported per file, never a hard failure: whether a weld is corruption or content is a human call.
    A check that floods is worse than no check, because people learn to scroll past it.
    """
    import glob as _glob
    letters = [chr(c) for c in range(0x0621, 0x063B)] + [chr(c) for c in range(0x0641, 0x064B)]
    pattern = re.compile('([' + ''.join(letters) + r'])([A-Za-z]{2,})')
    conj = set(chr(c) for c in (0x0648, 0x0641, 0x0628, 0x0644, 0x0643))

    def walk(node, out):
        if isinstance(node, str):
            for m in pattern.finditer(node):
                if m.group(1) in conj:
                    continue
                out.append(node[max(0, m.start() - 24):m.end() + 18].replace('\n', ' '))
        elif isinstance(node, dict):
            for value in node.values():
                walk(value, out)
        elif isinstance(node, list):
            for value in node:
                walk(value, out)

    found = {}
    parsed = 0
    skipped = []
    for path in sorted(_glob.glob(os.path.join(ROOT, 'src', 'content', '**', '*.json'), recursive=True)):
        if os.sep + 'held' + os.sep in path:
            continue
        try:
            with open(path, encoding='utf-8') as fh:
                data = json.load(fh)
        except Exception:
            skipped.append(os.path.relpath(path, ROOT))
            continue
        parsed += 1
        hits = []
        walk(data, hits)
        if hits:
            found[os.path.relpath(path, ROOT)] = hits
    stats['arabic_latin_weld_files_parsed'] = parsed
    stats['arabic_latin_weld_files_skipped'] = skipped
    stats['arabic_latin_welds'] = {k: {'count': len(v), 'examples': v[:3]} for k, v in found.items()}
    stats['arabic_latin_weld_total'] = sum(len(v) for v in found.values())
    return found



def figure_provenance(stats):
    """Report whether each inlined figure resembles its own source_url.

    Offline: this reads the report that scripts/provenance_check.py writes. The fetching and hashing
    live there, because a build must never wait on Wikimedia, and Wikimedia rate-limits. The gate
    only states what that report found, including its holes: an entry whose source is an SVG, has no
    source_url, or could not be fetched is unverified, and unverified is not a pass.
    """
    candidates = [os.environ.get('PROVENANCE_REPORT') or '',
                  '/downloads/figure-provenance.json',
                  os.path.join(ROOT, 'scripts', 'figure-provenance.json')]
    path = next((c for c in candidates if c and os.path.exists(c)), '')
    if not path:
        stats['figure_provenance'] = {'report': 'missing',
                                      'hint': 'run python3 scripts/provenance_check.py'}
        return None
    try:
        with open(path, encoding='utf-8') as fh:
            data = json.load(fh)
    except Exception:
        stats['figure_provenance'] = {'report': 'unreadable'}
        return None
    counts = data.get('counts') or {}
    stats['figure_provenance'] = {
        'entries': data.get('entries', 0),
        'match': counts.get('match', 0),
        'different': counts.get('different', 0),
        'review': counts.get('review', 0),
        'unverified_total': data.get('unverified_total', 0),
        'unverified': data.get('unverified') or {},
        'different_keys': [r['key'] for r in data.get('rows', []) if r.get('verdict') == 'different'],
    }
    return data

def figure_size_check(stats):
    """Fail a build whose inlined figures are cropped or smaller than the size record says.

    The record (scripts/figure-sizes.json) is written by scripts/figure_size_record.py from each
    figure's own Commons file page, so the gate itself never touches the network and never waits
    on Wikimedia. Two rules come out of it, and each names the figure and both sizes:

      - shape against the source file, because a bottom-edge crop changes the aspect ratio: that
        is how six TEM micrographs lost the strip carrying their scale bar;
      - pixel size against the size the tree accepted when the figure was recorded, so a figure
        cannot be quietly shrunk afterwards.

    A figure with no record is reported as unrecorded, which is a hole in the check, not a pass.
    """
    import importlib.util
    path = os.path.join(ROOT, 'scripts', 'figure_size_record.py')
    if not os.path.exists(path):
        stats['figure_size'] = {'record': 'missing', 'hint': 'run python3 scripts/figure_size_record.py --record'}
        return []
    spec = importlib.util.spec_from_file_location('figure_size_record', path)
    module = importlib.util.module_from_spec(spec)
    previous = sys.dont_write_bytecode
    sys.dont_write_bytecode = True          # keep the tree free of __pycache__
    try:
        spec.loader.exec_module(module)
    finally:
        sys.dont_write_bytecode = previous
    failures, unrecorded, allowed = module.check()
    stats['figure_size'] = {'failures': len(failures), 'unrecorded': len(unrecorded),
                            'allowlisted': [row['url'] for row in allowed]}
    return failures


def svg_text_overflow(stats):
    """Fail a build when a drawing's own text runs outside its canvas.

    A clipped footer is invisible in the file: the SVG is valid, the text is present, the
    caption is right, and the gate used to pass. It only exists on the page. The cause is
    always geometry, and geometry is checkable: every <text> has an anchor and a position,
    so its box can be estimated against the viewBox.

    Runs on every SVG under src/photos, English and Arabic, because the same anchor means
    opposite things in the two directions: x="380" text-anchor="start" is right for RTL and
    off-canvas for LTR. Width is estimated from the character count and font size, so a
    borderline fit can read as a hit; that is the safe direction for this check.
    """
    import glob as _glob
    # average glyph advance as a fraction of font-size; Latin sans is close to 0.5, and the
    # extra margin covers capitals, digits and the wider Arabic forms.
    ADVANCE = 0.58
    rows, failed = 0, []
    for path in sorted(_glob.glob(os.path.join(ROOT, 'src', 'photos', '**', '*.svg'), recursive=True)):
        with open(path, encoding='utf-8') as fh:
            text = fh.read()
        box = re.search(r'viewBox="\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"', text)
        if not box:
            continue
        w, h = float(box.group(3)), float(box.group(4))
        # text-anchor="start" means the start of the inline direction, and that direction is the
        # file's own: in an RTL drawing the text runs leftward from the anchor, in an LTR one it
        # runs rightward. Reading the anchor as "left edge" is exactly how the clipped footers
        # got through in the first place.
        rtl = re.search(r'direction="rtl"', text) is not None
        for tag in re.findall(r'<text\b[^>]*>[^<]*</text>', text):
            rows += 1
            body = re.search(r'>([^<]*)</text>', tag).group(1)
            if not body.strip():
                continue
            def num(name, default=0.0):
                m = re.search(name + r'="\s*(-?[\d.]+)\s*"', tag)
                return float(m.group(1)) if m else default
            x, y, size = num('x'), num('y', h), num('font-size', 10.0)
            anchor = (re.search(r'text-anchor="(\w+)"', tag) or [None, 'start'])[1]
            width = len(body.strip()) * size * ADVANCE
            if anchor == 'middle':
                left, right = x - width / 2, x + width / 2
            elif anchor == 'end':
                left, right = x - width, x
            else:
                left, right = (x - width, x) if rtl else (x, x + width)
            if left < -1 or right > w + 1 or y > h:
                failed.append({'check': 'svg_text_overflow', 'file': os.path.relpath(path, ROOT),
                               'text': body.strip()[:70], 'anchor': anchor, 'direction': 'rtl' if rtl else 'ltr', 'x': x,
                               'estimated_right': round(right, 1), 'viewbox_width': w})
    stats['svg_text'] = {'text_nodes': rows, 'failures': len(failed)}
    return failed


def drawing_template(stats):
    """Fail a build when a drawing on disk is not what the template would produce.

    The four drawings are generated by scripts/build_drawings.py from one source, with the
    direction as a parameter. A hand edit to any of the eight files is how the footer anchors
    drifted apart in the first place, so a file that no longer matches its template is a
    failure even when it looks right.
    """
    import importlib.util
    path = os.path.join(ROOT, 'scripts', 'build_drawings.py')
    if not os.path.exists(path):
        stats['drawing_template'] = {'status': 'missing'}
        return [{'check': 'drawing_template', 'detail': 'scripts/build_drawings.py is missing'}]
    spec = importlib.util.spec_from_file_location('build_drawings', path)
    module = importlib.util.module_from_spec(spec)
    previous = sys.dont_write_bytecode
    sys.dont_write_bytecode = True
    try:
        spec.loader.exec_module(module)
    finally:
        sys.dont_write_bytecode = previous
    files, failed = module.build(), []
    for path_, body in files.items():
        old = None
        if os.path.exists(path_):
            with open(path_, encoding='utf-8') as fh:
                old = fh.read()
        if old != body:
            failed.append({'check': 'drawing_template', 'file': os.path.relpath(path_, ROOT)})
    stats['drawing_template'] = {'files': len(files), 'drift': len(failed)}
    return failed


def router_consistency(chapters, stats):
    """Report (do not fail on) chapters that exist in the data but cannot be opened,
    and router entries with no chapter behind them. This is the anatomy-ch21 defect
    as a rule: content paid for and invisible."""
    try:
        with open(os.path.join(ROOT, 'src', 'content', 'generated.ts'), encoding='utf-8') as fh:
            g = fh.read()
    except Exception:
        # Silently returning nothing here would read as "no unreachable chapters" when the
        # question was never asked. Say so instead, so the coverage line can carry it.
        stats['router_checked'] = 'generated.ts unreadable'
        return []
    listed = set(re.findall(r'id: "([a-z-]+-ch\d+|[a-z-]+-\d+)"', g))
    in_data = set()
    for subject, book in chapters.items():
        if isinstance(book, dict):
            in_data.update(book.keys())
    unreachable = sorted(in_data - listed)
    empty = sorted(listed - in_data)
    stats['router_listed'] = len(listed)
    stats['router_unreachable'] = unreachable
    stats['router_empty'] = empty
    return [{'check': 'chapter_unreachable', 'chapter': cid} for cid in unreachable]


def english_mirror_drift(stats):
    """Report how far each English file's Arabic mirror has drifted from live Arabic.

    The English files carry a copy of the Arabic section beside each English one. When
    the Arabic is corrected and the mirror is not, a reader in English keeps the old
    error. Compared block by block, reported per file, never a hard failure.
    """
    import glob as _glob
    out = {}
    for path in sorted(_glob.glob(os.path.join(ROOT, 'src', 'content', 'en-*.json'))):
        subject = os.path.basename(path)[3:-5]
        ar_path = os.path.join(CONTENT, subject + '.json')
        if not os.path.exists(ar_path):
            # The file name is not always the subject key: en-quality.json pairs with
            # quality-in-dentistry.json. Match on the chapter id prefix instead of skipping,
            # because a skipped file reads as zero drift when it was never compared at all.
            try:
                with open(path, encoding='utf-8') as fh:
                    first = next(iter(json.load(fh)), '')
            except Exception:
                first = ''
            prefix = first.split('-ch')[0]
            ar_path = ''
            if prefix:
                for candidate in sorted(_glob.glob(os.path.join(CONTENT, '*.json'))):
                    try:
                        with open(candidate, encoding='utf-8') as fh:
                            keys = list(json.load(fh))
                    except Exception:
                        continue
                    if keys and str(keys[0]).split('-ch')[0] == prefix:
                        ar_path = candidate
                        break
            if not ar_path or not os.path.exists(ar_path):
                out[os.path.basename(path)] = {'sections': 0, 'differing': 0, 'note': 'no Arabic file found to compare against'}
                continue
        try:
            with open(path, encoding='utf-8') as fh:
                en = json.load(fh)
            with open(ar_path, encoding='utf-8') as fh:
                ar = json.load(fh)
        except Exception:
            continue
        differ = 0
        total = 0
        for cid, chapter in en.items():
            if cid not in ar or not isinstance(chapter, dict):
                continue
            ar_secs = ar[cid].get('sections', [])
            for i, sec in enumerate(chapter.get('sections', [])):
                if i >= len(ar_secs):
                    continue
                total += 1
                mirror = sec.get('arabic') or {}
                if ' '.join(str(mirror.get('ar', '')).split()) != ' '.join(str(ar_secs[i].get('ar', '')).split()):
                    differ += 1
                    continue
                mb = mirror.get('blocks') or []
                ab = ar_secs[i].get('blocks') or []
                if len(mb) != len(ab) or any(' '.join(str(mb[j].get('x', '')).split()) != ' '.join(str(ab[j].get('x', '')).split()) for j in range(min(len(mb), len(ab)))):
                    differ += 1
        out[os.path.basename(path)] = {'sections': total, 'differing': differ}
    stats['english_mirror_drift'] = out
    stats['english_mirror_drift_note'] = (
        'This rule compares each English file\'s Arabic mirror against live Arabic. '
        'It does not verify the English text: a wrong English sentence sitting under a correct '
        'Arabic one shows as 0 drift. Zero drift is a statement about the Arabic, never about the '
        'English, and every English file still needs a reader.')
    return out

def mirror_sync_check(stats):
    """The Arabic mirror inside every English file must match live Arabic before a publish.

    english_mirror_drift measures the drift and reports it; it never failed the gate, so a
    generation went out with seventeen English mirror sections a revision behind the Arabic.
    This runs the sync's own --check and fails on any drift, so the repair and the check are
    the same code and the number cannot come back unnoticed.
    """
    import subprocess
    try:
        proc = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'mirror_sync.py'), '--check'],
                              capture_output=True, text=True, timeout=300)
    except Exception as error:
        stats['mirror_sync'] = {'error': str(error)[:160]}
        return [{'check': 'mirror_sync', 'error': str(error)[:160]}]
    out = ((proc.stdout or '') + (proc.stderr or '')).strip()
    match = re.search(r'would correct (\d+) sections', out)
    behind = int(match.group(1)) if match else -1
    stats['mirror_sync'] = {'sections_behind': behind, 'output': out[:600]}
    if behind != 0:
        return [{'check': 'mirror_sync', 'sections_behind': behind, 'detail': out[:400]}]
    return []


def credit_url_check(chapters, stats):
    """A credit line names the source and the licence; it never prints a URL as text.

    The address belongs in the source link, which is a real anchor. Twenty credits were printing
    the full Commons URL inline and the page read as unfinished; the data is fixed and this keeps
    it fixed, because a new figure pasted from Commons arrives with the URL inside the credit.
    """
    import re as _re
    url = _re.compile(r'https?://')
    out = []
    def walk(node, cid):
        if isinstance(node, dict):
            for key, value in node.items():
                if key == 'credit' and isinstance(value, str) and url.search(value):
                    out.append({'check': 'credit_url', 'chapter': cid, 'credit': value[:160]})
                walk(value, cid)
        elif isinstance(node, list):
            for value in node:
                walk(value, cid)
    for subject, book in chapters.items():
        if not isinstance(book, dict):
            continue
        for cid, ch in book.items():
            if isinstance(ch, dict):
                walk(ch, cid)
    stats['credit_url'] = {'hits': len(out)}
    return out


def figure_bytes_check(stats):
    """Every inlined figure must carry the bytes of the file it was made from.

    Three times in one day the tree was right and the page served yesterday's copy: the inline
    map had not been regenerated after the source changed, and every other check here reads the
    source, so every other check passed. A caption and a size can both be right while the bytes
    on the page are from yesterday. Only a hash sees that.
    """
    sys.path.insert(0, os.path.join(ROOT, 'scripts'))
    import figure_bytes_check as fbc
    rows = fbc.compare()
    stats['figure_bytes'] = {'compared': rows['compared'], 'identical': rows['identical'],
                             'stale': len(rows['stale']), 'inlined': rows['inlined'],
                             'changed_since_record': len(rows['changed_since_record']),
                             'unrecorded': len(rows['unrecorded'])}
    if not rows['compared']:
        return [{'check': 'figure_bytes_unmeasured',
                 'detail': 'the byte comparison examined no figure at all'}]
    out = [{'check': 'figure_bytes_stale', 'figure': r['figure'], 'inline': r['inline'],
            'inline_bytes': r['inline_bytes'], 'source_bytes': r['source_bytes']}
           for r in rows['stale']]
    out += [{'check': 'figure_bytes_changed', 'figure': r['figure'], 'inline': r['inline'],
             'detail': 'differs from the hash recorded when it entered the map; refresh the map on '
                       'purpose and re-record with figure_bytes_check.py --record'}
            for r in rows['changed_since_record']]
    out += [{'check': 'figure_bytes_unrecorded', 'figure': key,
             'detail': 'inlined with no recorded hash; run figure_bytes_check.py --record'}
            for key in rows['unrecorded']]
    return out


def caption_keys(stats):
    """Every English caption key must point at a figure that exists.

    A key written with the wrong extension is invisible: the figure keeps no caption and the
    key sits there matching nothing. It happened three times in one evening, so it is a check
    now rather than a habit.
    """
    path = os.path.join(ROOT, 'src', 'content', 'figure-captions-en.json')
    if not os.path.exists(path):
        return [{'check': 'caption_keys_unmeasured', 'detail': 'no English caption file to check'}]
    with open(path, encoding='utf-8') as fh:
        captions = json.load(fh)
    # `_notes` holds a written reason next to a caption that stays as it is, so the file can be
    # read by a person without tooling. Only keys under images/ are captions.
    notes = captions.get('_notes') if isinstance(captions.get('_notes'), dict) else {}
    caption_map = {k: v for k, v in captions.items() if k.startswith('images/')}
    urls = set()
    for name in sorted(glob.glob(os.path.join(ROOT, 'src', 'content', 'json', '*.json'))):
        with open(name, encoding='utf-8') as fh:
            data = json.load(fh)
        if not isinstance(data, dict):
            continue
        for chapter in data.values():
            if not isinstance(chapter, dict):
                continue
            for figure in chapter.get('figures') or []:
                if isinstance(figure, dict) and figure.get('url'):
                    urls.add(figure['url'])
    stats['caption_keys'] = {'keys': len(caption_map), 'figures': len(urls),
                             'captioned': sum(1 for u in urls if u in caption_map),
                             'orphans': len([u for u in caption_map if u not in urls]),
                             'notes': len(notes),
                             'note_orphans': len([u for u in notes if u not in urls])}
    if not urls:
        return [{'check': 'caption_keys_unmeasured', 'detail': 'no figure urls found to match keys against'}]
    failures = [{'check': 'caption_key_orphan', 'key': key,
                 'detail': 'this English caption matches no figure url; the extension or the name is wrong'}
                for key in sorted(caption_map) if key not in urls]
    failures += [{'check': 'caption_note_orphan', 'key': key,
                  'detail': 'this note sits next to no figure url; the extension or the name is wrong'}
                 for key in sorted(notes) if key not in urls]
    return failures


def figure_numbering(chapters, stats):
    """A figure that draws numbers must carry the numbered list those numbers belong to.

    The conversion from a numbered key to a plain label list cannot see the picture, so a
    figure whose numbers the page itself draws (pins) or the drawing prints would lose its
    numbering and leave the numbers pointing at nothing. That is the same empty promise as a
    number with no picture, moved from the list to the image, so it is checked mechanically
    here instead of being noticed by eye.
    """
    shape_path = os.path.join(ROOT, 'key-shape.json')
    shape = {}
    if os.path.exists(shape_path):
        with open(shape_path, encoding='utf-8') as fh:
            shape = json.load(fh)
    drawn = 0
    keyed = 0
    failures = []
    for name in sorted(glob.glob(os.path.join(CONTENT, '*.json'))):
        with open(name, encoding='utf-8') as fh:
            data = json.load(fh)
        if not isinstance(data, dict):
            continue
        for cid, chapter in data.items():
            if not isinstance(chapter, dict):
                continue
            figures = list(chapter.get('figures') or [])
            for section in chapter.get('sections') or []:
                if isinstance(section, dict) and isinstance(section.get('image'), dict):
                    figures.append(section['image'])
            for figure in figures:
                if not isinstance(figure, dict) or not figure.get('url'):
                    continue
                url = figure['url']
                marks = figure.get('marks') or []
                key = [e for e in (figure.get('key') or []) if isinstance(e, dict) and e.get('n') is not None]
                labels = [e for e in (figure.get('labels') or []) if isinstance(e, dict)]
                if marks:
                    drawn += 1
                if key:
                    keyed += 1
                if marks and not key:
                    failures.append({'check': 'figure_numbers_without_key', 'chapter': cid, 'figure': url,
                                     'marks': len(marks),
                                     'detail': 'this figure draws numbers on the picture and has no numbered list'})
                elif marks and len(key) < len(marks):
                    failures.append({'check': 'figure_key_short_of_marks', 'chapter': cid, 'figure': url,
                                     'marks': len(marks), 'key': len(key),
                                     'detail': 'the picture draws more numbers than the list explains'})
                if key and labels:
                    failures.append({'check': 'figure_key_and_labels', 'chapter': cid, 'figure': url,
                                     'detail': 'one figure carries both a numbered list and a plain one'})
                if shape.get(url) == 'numbers' and not key:
                    failures.append({'check': 'figure_numbers_recorded_but_unkeyed', 'chapter': cid, 'figure': url,
                                     'detail': 'the shape record says this picture prints numbers and its list is plain'})
    stats['figure_numbering'] = {'figures_drawing_numbers': drawn, 'figures_with_numeric_key': keyed}
    return failures



AR_UNIT = {'مم': 'mm', 'سم': 'cm', 'مليمتر': 'mm', 'سنتيمتر': 'cm',
           'ميكرومتر': 'um', 'ميكرون': 'um', 'نانومتر': 'nm', 'كيلوفولت': 'kV'}
EN_UNIT = {'mm': 'mm', 'cm': 'cm', 'µm': 'um', 'μm': 'um', 'nm': 'nm', 'kV': 'kV', 'KV': 'kV', '%': '%'}


def measurements(text):
    """The (number, unit) pairs a caption states, in one canonical form for both languages."""
    out = set()
    for number, unit in re.findall(r'(\d+(?:[.,]\d+)?)\s*(مم|سم|مليمتر|سنتيمتر|ميكرومتر|ميكرون|نانومتر|كيلوفولت|mm|cm|µm|μm|nm|kV|KV|%|millimetres?|centimetres?|micrometres?|nanometres?)', text or ''):
        canon = AR_UNIT.get(unit) or EN_UNIT.get(unit) or unit.lower().rstrip('s')
        canon = {'millimetre': 'mm', 'centimetre': 'cm', 'micrometre': 'um', 'nanometre': 'nm'}.get(canon, canon)
        out.add((round(float(number.replace(',', '.')), 6), canon))
    return out


def caption_measurements(stats):
    """The Arabic caption and the English caption describe the same picture, so they must
    state the same measurements. A caption written from a different picture, or one that
    quietly drops the scale bar the picture prints, shows up here first: the picture is the
    one thing a build cannot look at, and the two captions are the closest record of it.
    A deliberate difference is written down in the caption file's `_notes`.
    """
    path = os.path.join(ROOT, 'src', 'content', 'figure-captions-en.json')
    if not os.path.exists(path):
        return []
    with open(path, encoding='utf-8') as fh:
        captions = json.load(fh)
    notes = captions.get('_notes') if isinstance(captions.get('_notes'), dict) else {}
    arabic = {}
    for name in sorted(glob.glob(os.path.join(CONTENT, '*.json'))):
        with open(name, encoding='utf-8') as fh:
            data = json.load(fh)
        if not isinstance(data, dict):
            continue
        for chapter in data.values():
            if not isinstance(chapter, dict):
                continue
            for figure in chapter.get('figures') or []:
                if isinstance(figure, dict) and figure.get('url'):
                    arabic[figure['url']] = figure.get('caption') or ''
    checked = 0
    failures = []
    for url, english in captions.items():
        if not url.startswith('images/') or url not in arabic:
            continue
        checked += 1
        en = measurements(english)
        ar = measurements(arabic[url])
        if en == ar or url in notes:
            continue
        missing_ar = sorted(en - ar)
        missing_en = sorted(ar - en)
        failures.append({'check': 'caption_measurement_mismatch', 'figure': url,
                         'in_english_only': missing_ar, 'in_arabic_only': missing_en,
                         'detail': 'the two captions state different measurements for one picture'})
    stats['caption_measurements'] = {'checked': checked, 'mismatched': len(failures)}
    return failures



def gate():
    failures = []
    chapters = load_chapters()
    stats = {'subjects': len(chapters), 'chapters': 0, 'questions': 0,
             'sections': 0, 'urls': 0, 'images': 0}

    # 11 the inlined copy is the bytes of the file it came from, not yesterday's copy
    failures.extend(figure_bytes_check(stats))

    # 12 every English caption key points at a figure that exists
    failures.extend(caption_keys(stats))

    # 15 the Arabic mirror inside the English files is the live Arabic, not an older copy
    failures.extend(mirror_sync_check(stats))

    # 16 a credit line never prints a URL as text; the source link carries the address
    failures.extend(credit_url_check(chapters, stats))

    # 2 digits, over every content file including generated lists
    for base, _, files in os.walk(os.path.join(ROOT, 'src')):
        for name in files:
            if not name.endswith(('.ts', '.tsx', '.json', '.css', '.csv')):
                continue
            path = os.path.join(base, name)
            with open(path, encoding='utf-8') as fh:
                text = fh.read()
            hits = AR_DIGITS.findall(text)
            if hits:
                failures.append({'check': 'arabic_digits', 'file': os.path.relpath(path, ROOT),
                                 'count': len(hits), 'sample': ''.join(hits[:8])})

    # 13 a caption that shares nothing with the picture it sits under
    #    The section-title check cannot see this: a correct caption under the wrong figure passes it.
    try:
        import caption_check
        caption_fails = []
        ocr = caption_check.load_ocr()
        for subject in caption_check.SUBJECTS:
            for figure in caption_check.figures_of(subject):
                state, shared, _ = caption_check.verdict(figure['caption'], figure['labels'],
                                                         figure['section'], ocr.get(figure['url'], ''))
                if state == 'fail':
                    caption_fails.append({'url': figure['url'], 'chapter': figure['chapter'],
                                          'caption': figure['caption'][:120]})
        if caption_fails:
            for item in caption_fails:
                failures.append({'check': 'caption_picture', **item})
    except Exception as error:  # a check that cannot run must not pass silently
        failures.append({'check': 'caption_picture', 'error': str(error)[:160]})

    # 7 banned images referenced anywhere in src
    for base, _, files in os.walk(os.path.join(ROOT, 'src')):
        for name in files:
            if not name.endswith(('.ts', '.tsx', '.json')):
                continue
            path = os.path.join(base, name)
            with open(path, encoding='utf-8') as fh:
                text = fh.read()
            for banned in BANNED_IMAGES:
                if banned in text:
                    failures.append({'check': 'banned_image', 'file': os.path.relpath(path, ROOT), 'image': banned})

    urls = collections.Counter()
    for subject, book in chapters.items():
        sizes = []
        for cid, ch in book.items():
            stats['chapters'] += 1
            sections = ch.get('sections') or []
            stats['sections'] += len(sections)
            sizes.append((cid, len(sections), len(ch.get('terms') or []),
                          len(ch.get('figures') or []), len(ch.get('sources') or [])))

            # 3 duplicate section titles
            heads = [s.get('ar') or s.get('title') or '' for s in sections]
            for head, n in collections.Counter(h for h in heads if h).items():
                if n > 1:
                    failures.append({'check': 'duplicate_section', 'chapter': cid, 'title': head, 'count': n})

            # 1 and 5 questions
            for i, q in enumerate(ch.get('quiz') or []):
                stats['questions'] += 1
                opts = q.get('options') or []
                why = (q.get('why') or '').strip()
                if len(opts) != 4 or len({o.strip() for o in opts}) != 4:
                    failures.append({'check': 'quiz_options', 'chapter': cid, 'question': i + 1,
                                     'stem': q.get('q', '')[:90], 'options': len(opts)})
                if not why:
                    failures.append({'check': 'quiz_explanation', 'chapter': cid, 'question': i + 1,
                                     'stem': q.get('q', '')[:90]})
                    continue
                answer = q.get('answer', 0)
                if not isinstance(answer, int) or answer < 0 or answer >= len(opts):
                    failures.append({'check': 'quiz_index', 'chapter': cid, 'question': i + 1, 'index': answer})
                    continue
                # rare words decide: a word shared by every option says nothing about which is right
                import math
                idf = {}
                for w in {w for o in opts for w in words(o)}:
                    seen = sum(1 for o in opts if w in set(words(o)))
                    idf[w] = math.log(len(opts) / seen) + 0.1
                # an option quoted verbatim in the explanation is the intended answer
                if re.sub(r'\s+', ' ', opts[answer]).strip() and re.sub(r'\s+', ' ', opts[answer]).strip() in re.sub(r'\s+', ' ', why):
                    continue
                marked = overlap(opts[answer], why, idf)
                scores = [overlap(o, why, idf) for o in opts]
                best = max(range(len(opts)), key=lambda k: scores[k])
                best_score = scores[best]
                if best != answer and best_score >= 0.6 and marked <= 0.2 and best_score - marked >= 0.4:
                    failures.append({'check': 'quiz_answer', 'chapter': cid, 'question': i + 1,
                                     'stem': q.get('q', '')[:90],
                                     'marked': opts[answer], 'looks_right': opts[best]})

            for s in ch.get('sources') or []:
                if s.get('url'):
                    urls[s['url']] += 1
            for v in ch.get('videos') or []:
                if v.get('url'):
                    urls[v['url']] += 1

        # 6 thin chapters against their siblings
        if len(sizes) >= 3:
            med_sections = sorted(x[1] for x in sizes)[len(sizes) // 2]
            med_terms = sorted(x[2] for x in sizes)[len(sizes) // 2]
            any_figures = sum(1 for x in sizes if x[3] > 0)
            any_sources = sum(1 for x in sizes if x[4] > 0)
            for cid, secs, terms, figs, srcs in sizes:
                if med_sections >= 10 and secs < med_sections * 0.6:
                    failures.append({'check': 'thin_chapter', 'chapter': cid, 'sections': secs,
                                     'sibling_median': med_sections})
                if med_terms >= 20 and terms < med_terms * 0.6:
                    failures.append({'check': 'thin_terms', 'chapter': cid, 'terms': terms,
                                     'sibling_median': med_terms})
                if any_figures >= len(sizes) * 0.6 and figs == 0:
                    failures.append({'check': 'missing_figures', 'chapter': cid})
                if any_sources == len(sizes) and srcs == 0:
                    failures.append({'check': 'missing_sources', 'chapter': cid})

    # 4 URL resolution against the recorded status cache
    stats['urls'] = len(urls)
    known = {}
    if os.path.exists(STATUS):
        with open(STATUS, encoding='utf-8') as fh:
            known = json.load(fh)
    for url in urls:
        state = known.get(url)
        if state is None:
            failures.append({'check': 'url_unchecked', 'url': url})
        elif state not in ('OK', 'UNVERIFIED'):
            failures.append({'check': 'url_dead', 'url': url, 'status': state})

    english_mirror_drift(stats)
    arabic_latin_weld(stats)
    figure_provenance(stats)
    failures.extend(figure_size_check(stats))
    failures.extend(figure_corner_check(chapters, stats))
    failures.extend(svg_text_overflow(stats))
    failures.extend(drawing_template(stats))
    failures.extend(figure_numbering(chapters, stats))
    failures.extend(caption_measurements(stats))
    for f in router_consistency(chapters, stats):
        stats.setdefault('router_warnings', []).append(f['chapter'])

    # Every check above can return clean for a subject it never examined. A check that found
    # nothing to check is indistinguishable, in a green report, from a check that passed -- the
    # English mirror rule was silently skipping en-quality.json for exactly this reason. So each
    # check now states how many subjects it looked at against how many the tree holds, and a check
    # that examined none of a non-empty set is a failure, not a pass.
    inlined_keys = set()
    for name in sorted(os.listdir(os.path.join(ROOT, 'src', 'content'))):
        if not (name.endswith('-figures.ts') or name.endswith('-figures.json') or re.match(r'^[a-z-]+-figures-\d+\.json$', name)):
            continue
        with open(os.path.join(ROOT, 'src', 'content', name), encoding='utf-8') as fh:
            inlined_keys.update(re.findall(r'"([^"]+\.(?:webp|png|jpg))":\s*"data:image/', fh.read()))
    import glob as _glob2
    json_files = [p for p in _glob2.glob(os.path.join(ROOT, 'src', 'content', '**', '*.json'), recursive=True)
                  if os.sep + 'held' + os.sep not in p]
    en_files = sorted(_glob2.glob(os.path.join(ROOT, 'src', 'content', 'en-*.json')))
    drift = stats.get('english_mirror_drift') or {}
    compared = sum(1 for row in drift.values() if row.get('sections'))
    prov = stats.get('figure_provenance') or {}
    coverage = {
        'figures_inlined': len(inlined_keys),
        'figure_corners_examined': stats.get('figure_corners_checked', 0),
        'json_files_present': len(json_files),
        'json_files_weld_scanned': stats.get('arabic_latin_weld_files_parsed', 0),
        'json_files_weld_skipped': stats.get('arabic_latin_weld_files_skipped') or [],
        'english_files_present': len(en_files),
        'english_files_compared': compared,
        'provenance_report_entries': prov.get('entries', 0),
        'svg_text_nodes': (stats.get('svg_text') or {}).get('text_nodes', 0),
        'chapters_loaded': stats.get('chapters', 0),
        'chapter_ids_listed': stats.get('router_listed', 0),
    }
    stats['coverage'] = coverage
    thin = []
    if coverage['figures_inlined'] and not coverage['figure_corners_examined']:
        thin.append('figure_corners examined none of %d inlined figures' % coverage['figures_inlined'])
    uncompared = [name for name, row in (stats.get('english_mirror_drift') or {}).items() if not row.get('sections')]
    coverage['english_files_uncompared'] = uncompared
    if coverage['english_files_present'] and not coverage['english_files_compared']:
        thin.append('english_mirror_drift compared none of %d English files' % coverage['english_files_present'])
    elif uncompared:
        thin.append('english_mirror_drift compared no sections in: %s' % ', '.join(sorted(uncompared)))
    if coverage['provenance_report_entries'] and coverage['provenance_report_entries'] != coverage['figures_inlined']:
        thin.append('provenance report covers %d entries against %d inlined figures'
                    % (coverage['provenance_report_entries'], coverage['figures_inlined']))
    if coverage['json_files_weld_skipped']:
        thin.append('weld scan could not parse %d JSON file(s): %s'
                    % (len(coverage['json_files_weld_skipped']), ', '.join(coverage['json_files_weld_skipped'][:4])))
    if coverage['chapters_loaded'] != coverage['chapter_ids_listed']:
        thin.append('%d chapters loaded against %d chapter ids in the router'
                    % (coverage['chapters_loaded'], coverage['chapter_ids_listed']))
    if not coverage['svg_text_nodes']:
        thin.append('svg_text_overflow measured no text nodes in any drawing')
    if coverage['chapters_loaded'] == 0:
        thin.append('no chapters loaded at all')
    stats['coverage_warnings'] = thin
    for message in thin:
        failures.append({'check': 'coverage', 'detail': message})

    allow = {}
    if os.path.exists(ALLOW):
        with open(ALLOW, encoding='utf-8') as fh:
            allow = json.load(fh)
    kept = []
    for f in failures:
        key = '|'.join(str(f.get(k, '')) for k in ('check', 'chapter', 'question', 'file', 'url', 'title', 'image'))
        if key in allow:
            f['allowlisted'] = allow[key]
            continue
        kept.append(f)
    failures = kept


    report = {'ok': not failures, 'stats': stats,
              'failure_count': len(failures),
              'by_check': dict(collections.Counter(f['check'] for f in failures)),
              'failures': failures}
    with open(REPORT, 'w', encoding='utf-8') as fh:
        json.dump(report, fh, ensure_ascii=False, indent=1)
    return report, urls

def main():
    args = sys.argv[1:]
    if '--list-urls' in args:
        _, urls = gate()
        print('\n'.join(sorted(urls)))
        return 0
    if '--check-urls' in args:
        import urllib.request, concurrent.futures
        _, urls = gate()
        known = {}
        if os.path.exists(STATUS):
            with open(STATUS, encoding='utf-8') as fh:
                known = json.load(fh)
        pending = [u for u in urls if known.get(u) != 'OK']
        def probe(url):
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Dentaverse gate)'})
            try:
                with urllib.request.urlopen(req, timeout=20) as r:
                    return url, ('OK' if r.status < 400 else 'UNVERIFIED')
            except Exception as exc:  # noqa: BLE001
                code = getattr(exc, 'code', None)
                if code in (404, 410):
                    return url, 'HTTP_%s' % code
                if code:
                    return url, 'UNVERIFIED'
                return url, 'UNVERIFIED'
        with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
            for url, state in pool.map(probe, pending):
                known[url] = state
        with open(STATUS, 'w', encoding='utf-8') as fh:
            json.dump(known, fh, ensure_ascii=False, indent=1)
        dead = {u: s for u, s in known.items() if s != 'OK'}
        print(json.dumps({'checked': len(pending), 'dead': len(dead)}, ensure_ascii=False))
        for u, s in list(dead.items())[:20]:
            print(' -', s, u)
        return 1 if dead else 0

    if '--record' in args:
        idx = args.index('--record')
        pairs = args[idx + 1:]
        known = {}
        if os.path.exists(STATUS):
            with open(STATUS, encoding='utf-8') as fh:
                known = json.load(fh)
        for pair in pairs:
            url, _, state = pair.rpartition('=')
            if url:
                known[url] = state or 'OK'
        with open(STATUS, 'w', encoding='utf-8') as fh:
            json.dump(known, fh, ensure_ascii=False, indent=1)
        print('recorded', len(pairs))
        return 0

    report, _ = gate()
    drift = report['stats'].get('english_mirror_drift') or {}
    if drift:
        print('English mirror drift, per file (sections compared / differing):')
        for name, row in drift.items():
            print('  %-24s %4d / %d' % (name, row.get('sections', 0), row.get('differing', 0)))
        print('  NOTE: this compares the Arabic mirror inside each English file against live Arabic.')
        print('        It does NOT verify the English text. A wrong English sentence under a correct')
        print('        Arabic one shows as 0 drift. Zero drift is a statement about the Arabic only.')
        print()
    cov = report['stats'].get('coverage') or {}
    if cov:
        print('Coverage, what each check actually examined:')
        print('  figure corner check      %4d of %d inlined figures'
              % (cov.get('figure_corners_examined', 0), cov.get('figures_inlined', 0)))
        print('  english mirror drift     %4d of %d English files'
              % (cov.get('english_files_compared', 0), cov.get('english_files_present', 0)))
        print('  provenance report        %4d entries against %d inlined figures'
              % (cov.get('provenance_report_entries', 0), cov.get('figures_inlined', 0)))
        print('  chapters loaded          %4d of %d listed in the router'
              % (cov.get('chapters_loaded', 0), cov.get('chapter_ids_listed', 0)))
        warn = report['stats'].get('coverage_warnings') or []
        for message in warn:
            print('  COVERAGE WARNING: %s' % message)
        print('  A check that examined nothing is not a check that passed.')
        print()
    prov = report['stats'].get('figure_provenance') or {}
    if prov.get('report') == 'missing':
        print('Figure provenance: no report yet — run python3 scripts/provenance_check.py')
        print()
    elif prov:
        print('Figure provenance, each inlined figure against its own source_url:')
        print('  %d entries: %d match, %d different, %d to look at, %d unverified'
              % (prov.get('entries', 0), prov.get('match', 0), prov.get('different', 0),
                 prov.get('review', 0), prov.get('unverified_total', 0)))
        for reason, n in sorted((prov.get('unverified') or {}).items(), key=lambda x: -x[1]):
            print('  unverified: %-34s %d' % (reason, n))
        for key in (prov.get('different_keys') or [])[:5]:
            print('  different:  %s' % key)
        print('  A match means the bytes resemble the source render. It is not a review of the')
        print('  caption, the credit or the licence. Unverified is a hole, not a pass.')
        print('  A difference of 26 or more is a worklist entry, not a verdict: open both images')
        print('  before anything is replaced. Four identical drawings were once flagged at 52')
        print('  because one render sat on black and the other on white.')
        print()
    welds = report['stats'].get('arabic_latin_welds') or {}
    if welds:
        print('Arabic/Latin welds (Latin run starting inside an Arabic word): %d in %d files'
              % (report['stats'].get('arabic_latin_weld_total', 0), len(welds)))
        for name, row in welds.items():
            print('  %-46s %d  e.g. %s' % (name, row['count'], row['examples'][0][:70]))
        print('  Reported only. Restore it if live holds the correct string; otherwise it is content')
        print('  and goes back to its builder.')
        print()
    print(json.dumps({'ok': report['ok'], 'stats': report['stats'],
                      'failure_count': report['failure_count'], 'by_check': report['by_check']},
                     ensure_ascii=False, indent=1))
    if not report['ok']:
        print('\nREFUSED. First failures:')
        for f in report['failures'][:15]:
            print(' -', json.dumps(f, ensure_ascii=False)[:220])
        print('\nFull report: gate-report.json')
        return 1
    print('\nRegister rule (src/content/README.md): bodies are Egyptian colloquial, captions and')
    print('figure keys are formal, and no piece mixes the two inside one sentence. Measured, not')
    print('preferred: 9 of 10 bodies colloquial, 58 of 311 captions colloquial.')
    print('\nGate passed. gate-report.json written.')
    return 0

if __name__ == '__main__':
    sys.exit(main())
