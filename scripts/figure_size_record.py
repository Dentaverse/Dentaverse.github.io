"""Record each inlined figure's source pixel size, and check stored copies against it.

The library inlines every figure as a base64 data URL, so a figure can be quietly
cropped or shrunk without anything noticing: that is how six TEM micrographs lost
the bottom strip that carried their scale bar. This script keeps a record of the
source file's pixel size for every inlined figure, and `publish_gate.py` fails a
build when a stored copy is smaller than its record or shaped differently.

Usage:
  python3 scripts/figure_size_record.py --record     # fill or refresh from Wikimedia (network)
  python3 scripts/figure_size_record.py --check      # compare the stored copies to the record

Run --record whenever a figure is added or its source_url changes. A figure with no
record is reported as unrecorded, and an entry whose source_url no longer matches the
chapter data is a failure: a stale record would bless the very defect this catches.

The record lives in scripts/figure-sizes.json and is committed with the tree, because
a build must never wait on Wikimedia: the fetch happens here, once per figure.
"""
import base64
import collections
import json
import os
import re
import struct
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RECORD = os.path.join(ROOT, 'scripts', 'figure-sizes.json')
API = 'https://commons.wikimedia.org/w/api.php'
UA = 'InstinctFileBot/1.0 (dentaverse library figure size record)'
INLINE = re.compile(r'"(images/[^"]+)":\s*"data:image/(webp|png|jpeg|jpg);base64,([A-Za-z0-9+/=]+)"')
ASPECT_TOLERANCE = 0.01  # 1%


def webp_size(raw):
    """Width and height of a WebP file, read from its header."""
    if len(raw) < 30 or raw[:4] != b'RIFF' or raw[8:12] != b'WEBP':
        return None
    fmt = raw[12:16]
    if fmt == b'VP8 ':
        if raw[23:26] != b'\x9d\x01\x2a':
            return None
        w, h = struct.unpack('<HH', raw[26:30])
        return w & 0x3fff, h & 0x3fff
    if fmt == b'VP8L':
        bits = int.from_bytes(raw[21:25], 'little')
        return (bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1
    if fmt == b'VP8X':
        w = int.from_bytes(raw[24:27], 'little') + 1
        h = int.from_bytes(raw[27:30], 'little') + 1
        return w, h
    return None


def png_size(raw):
    """Width and height of a PNG file, read from its IHDR chunk."""
    if len(raw) < 24 or raw[:8] != b'\x89PNG\r\n\x1a\n' or raw[12:16] != b'IHDR':
        return None
    return struct.unpack('>II', raw[16:24])


def jpeg_size(raw):
    """Width and height of a JPEG file, read by walking its marker segments."""
    if len(raw) < 4 or raw[:2] != b'\xff\xd8':
        return None
    i = 2
    while i + 9 < len(raw):
        if raw[i] != 0xFF:
            i += 1
            continue
        marker = raw[i + 1]
        if marker in (0xD8, 0xD9) or 0xD0 <= marker <= 0xD7:
            i += 2
            continue
        length = struct.unpack('>H', raw[i + 2:i + 4])[0]
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            h, w = struct.unpack('>HH', raw[i + 5:i + 9])
            return w, h
        i += 2 + length
    return None


def image_size(raw, mime):
    """Width and height for any inlined format we ship.

    The magic bytes win over the declared mime type: one figure is inlined as
    data:image/png while its bytes are WebP, and a reader that trusts the label
    reports the figure as unreadable instead of reporting the real problem.
    """
    if raw[:4] == b'RIFF' and raw[8:12] == b'WEBP':
        return webp_size(raw)
    if raw[:8] == b'\x89PNG\r\n\x1a\n':
        return png_size(raw)
    if raw[:2] == b'\xff\xd8':
        return jpeg_size(raw)
    if mime == 'webp':
        return webp_size(raw)
    if mime == 'png':
        return png_size(raw)
    if mime in ('jpeg', 'jpg'):
        return jpeg_size(raw)
    return None


def load_inlined():
    """url -> (width, height, bytes) for every inlined figure in the tree."""
    out = {}
    folder = os.path.join(ROOT, 'src', 'content')
    for name in sorted(os.listdir(folder)):
        if not (name.endswith('-figures.ts') or name.endswith('-figures.json')):
            continue
        with open(os.path.join(folder, name), encoding='utf-8') as fh:
            text = fh.read()
        for url, mime, b64 in INLINE.findall(text):
            raw = base64.b64decode(b64)
            size = image_size(raw, mime)
            out[url] = (size[0], size[1], len(raw)) if size else (None, None, len(raw))
    return out


def load_sources():
    """url -> source_url, from the chapter data."""
    out = {}
    folder = os.path.join(ROOT, 'src', 'content', 'json')
    for name in sorted(os.listdir(folder)):
        if not name.endswith('.json'):
            continue
        with open(os.path.join(folder, name), encoding='utf-8') as fh:
            data = json.load(fh)
        for chapter in data.values():
            if not isinstance(chapter, dict):
                continue
            for figure in chapter.get('figures') or []:
                url = figure.get('url')
                if url:
                    out[url] = figure.get('source_url') or ''
    return out


def title_of(source_url):
    """The Commons file title named by a file page URL, or ''."""
    if not source_url:
        return ''
    parsed = urllib.parse.urlparse(source_url)
    if parsed.netloc and 'wikimedia.org' not in parsed.netloc:
        return ''
    # the title is read from the raw URL, because urlparse splits a path segment at its first
    # ';' and two file titles here carry one ("...Mammal;_section.jpg")
    marker = '/wiki/'
    at = source_url.find(marker)
    if at != -1:
        raw = source_url[at + len(marker):]
        raw = raw.split('#')[0].split('?')[0]
        return urllib.parse.unquote(raw).replace('_', ' ')
    query = urllib.parse.parse_qs(parsed.query)
    if 'title' in query:
        return query['title'][0].replace('_', ' ')
    return ''


def fetch_sizes(titles):
    """title -> (width, height) from the Commons imageinfo API, batched."""
    sizes = {}
    wanted = [t for t in dict.fromkeys(titles) if t]
    # 20 titles a request: 40 long file titles overflow the query string and the API answers
    # for only part of the batch, which is how two figures stayed unrecorded
    for start in range(0, len(wanted), 20):
        batch = wanted[start:start + 20]
        params = {'action': 'query', 'format': 'json', 'prop': 'imageinfo',
                  'iiprop': 'size', 'titles': '|'.join(batch)}
        url = API + '?' + urllib.parse.urlencode(params)
        data = None
        for attempt in range(3):
            try:
                request = urllib.request.Request(url, headers={'User-Agent': UA})
                with urllib.request.urlopen(request, timeout=45) as response:
                    data = json.loads(response.read().decode('utf-8'))
                break
            except urllib.error.HTTPError as error:
                if error.code in (429, 503) and attempt < 2:
                    time.sleep(5 * (attempt + 1))
                    continue
                print(f'  batch failed: HTTP {error.code}', file=sys.stderr)
                break
            except Exception as error:  # network trouble must not lose the batch
                print(f'  batch failed: {error}', file=sys.stderr)
                break
        if not data:
            continue
        for page in (data.get('query') or {}).get('pages', {}).values():
            info = (page.get('imageinfo') or [{}])[0]
            if info.get('width') and info.get('height'):
                sizes[page.get('title', '')] = (info['width'], info['height'])
        time.sleep(1)
    return sizes


def load_allow():
    path = os.path.join(ROOT, 'scripts', 'figure-sizes-allow.json')
    if not os.path.exists(path):
        return {}
    with open(path, encoding='utf-8') as fh:
        return {k: v for k, v in json.load(fh).items() if not k.startswith('_')}


def load_record():
    if not os.path.exists(RECORD):
        return {'note': 'Source pixel size of every inlined figure, recorded from its Commons file page.',
                'figures': {}}
    with open(RECORD, encoding='utf-8') as fh:
        data = json.load(fh)
    data.setdefault('figures', {})
    return data


def record():
    inlined = load_inlined()
    sources = load_sources()
    data = load_record()
    figures = data['figures']
    need = []
    for url, source_url in sources.items():
        if url not in inlined:
            continue
        entry = figures.get(url) or {}
        if entry.get('source_url') != source_url or not entry.get('width'):
            need.append(url)
    print(f'{len(inlined)} inlined figures, {len(sources)} with chapter data, {len(need)} to record')
    if need:
        titles = {url: title_of(sources[url]) for url in need}
        sizes = fetch_sizes([t for t in titles.values() if t])
        for url in need:
            title = titles[url]
            size = sizes.get(title)
            if not size:
                print(f'  no size from Commons: {url} ({title or "no title"})')
                continue
            stored = inlined.get(url) or (None, None, 0)
            figures[url] = {'source_url': sources[url], 'title': title,
                            'width': size[0], 'height': size[1],
                            'accepted_width': stored[0], 'accepted_height': stored[1]}
            print(f'  recorded {url}: {size[0]}x{size[1]}')
    # The accepted size is the size the tree holds when a figure is added or replaced, and it is
    # what the guard measures later shrinkage against. Recording a copy smaller than the one
    # already accepted is refused unless --force is passed, so a careless --record cannot bless
    # the very shrink the guard exists to catch.
    shrunk = []
    for url, entry in figures.items():
        if not entry.get('width'):
            continue
        stored = inlined.get(url)
        if not stored or not stored[0]:
            continue
        aw, ah = entry.get('accepted_width'), entry.get('accepted_height')
        if aw and ah and (stored[0] < aw or stored[1] < ah) and '--force' not in sys.argv:
            shrunk.append(f'{url}: stored {stored[0]}x{stored[1]} is smaller than accepted {aw}x{ah}')
            continue
        entry['accepted_width'], entry['accepted_height'] = stored[0], stored[1]
    for line in shrunk:
        print(f'  NOT recorded, smaller than accepted (use --force to accept): {line}')
    data['updated'] = time.strftime('%Y-%m-%d')
    with open(RECORD, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1, sort_keys=True)
        fh.write('\n')
    print(f'{len(figures)} entries in {os.path.relpath(RECORD, ROOT)}')


def check():
    """Failures for figures whose stored copy is cropped or smaller than it was accepted at.

    Two rules, both keyed on the record:
      - shape against the source file: a bottom-edge crop changes the aspect, which is the
        defect that took the scale bar off six TEM micrographs;
      - pixel size against the accepted size: a figure that was in the tree at a given size
        and is now smaller has been shrunk since it was recorded.
    """
    inlined = load_inlined()
    sources = load_sources()
    figures = load_record()['figures']
    allow = load_allow()
    failures, unrecorded, allowed = [], [], []
    for url, (width, height, _size) in sorted(inlined.items()):
        entry = figures.get(url)
        if entry and entry.get('generated'):
            continue
        if not entry or not entry.get('width'):
            if url in allow:
                allowed.append({'url': url, 'detail': 'no source record', 'allowlisted': allow[url]})
            else:
                unrecorded.append(url)
                failures.append({'check': 'figure_source_record', 'url': url,
                                 'detail': 'no entry in figure-sizes.json: a figure whose source we cannot name cannot be published'})
            continue
        problem = None
        if entry.get('source_url') != sources.get(url):
            problem = (f'record is for {entry.get("source_url")!r}, chapter data now says '
                       f'{sources.get(url)!r}; re-run --record')
        elif width is None:
            problem = 'stored copy is not a readable WebP'
        else:
            sw, sh = entry['width'], entry['height']
            stored_ratio, source_ratio = width / height, sw / sh
            if abs(stored_ratio - source_ratio) / source_ratio > ASPECT_TOLERANCE:
                problem = (f'stored {width}x{height}, source {sw}x{sh} '
                           f'(shape {stored_ratio:.3f} against {source_ratio:.3f})')
            else:
                aw, ah = entry.get('accepted_width'), entry.get('accepted_height')
                if aw and ah and (width < aw or height < ah):
                    problem = (f'stored {width}x{height}, accepted at {aw}x{ah} '
                               f'(source {sw}x{sh})')
        if not problem:
            continue
        if url in allow:
            allowed.append({'url': url, 'detail': problem, 'allowlisted': allow[url]})
        else:
            failures.append({'check': 'figure_size', 'url': url, 'detail': problem})
    # figures referenced by the chapters but never inlined (a .jpg still shipped as a file)
    for url in sorted(sources):
        if url in inlined:
            continue
        entry = figures.get(url)
        if entry and entry.get('generated'):
            continue
        if entry and entry.get('width'):
            continue
        if url in allow:
            allowed.append({'url': url, 'detail': 'no source record', 'allowlisted': allow[url]})
        else:
            unrecorded.append(url)
            failures.append({'check': 'figure_source_record', 'url': url,
                             'detail': 'no entry in figure-sizes.json: a figure whose source we cannot name cannot be published'})
    return failures, unrecorded, allowed


def main():
    if '--record' in sys.argv:
        record()
        return 0
    if '--check' in sys.argv:
        failures, unrecorded, allowed = check()
        for row in failures:
            print(f'FAIL {row["url"]}: {row["detail"]}')
        for row in allowed:
            print(f'allowlisted {row["url"]}: {row["detail"]} ({row["allowlisted"]})')
        if unrecorded:
            print(f'{len(unrecorded)} figures have no size record (run --record)')
        print(f'{len(failures)} failures')
        return 1 if failures else 0
    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main())
