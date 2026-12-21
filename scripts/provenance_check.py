#!/usr/bin/env python3
"""Does each inlined figure actually show its own source?

The caption, the credit and the licence can all be right while the bytes under the key belong to a
different picture. That happened twice in one night and no reviewer caught it, because a caption
reads correctly over the wrong image.

Method: for every figure key in src/content/*-figures.ts, fetch the figure's own source_url from
Wikimedia, render it at 400px, and compare a 64-bit difference hash against the inlined bytes.
Three bands, never one threshold:
    distance 12 or less  -> match
    distance 26 or more  -> different picture
    13 to 25             -> a human looks
Sources that cannot be hashed are reported as unverified with the reason, never counted as passes:
    svg (a rendered SVG never hashes against its own render), no source_url, fetch failed.

Fetching goes through commons.wikimedia.org/wiki/Special:FilePath/<file>?width=400, not the
upload.wikimedia.org URL as written: the upload host rate-limits (429) while Special:FilePath serves.
Requests are paced, cached per source URL on disk, and resumable: a second run only fetches what the
cache is missing. Nothing here fails a build.

Identity is the content, never the filename. Every row carries the sha256 of its inlined bytes,
and the report carries a by_sha256 index, so a rename cannot make a report read as missing figures.
A renamed key also carries its old name in legacy_key, read from FIGURE_RENAME_MAP (a CSV with
old_key,new_key) when that file is present.

Usage:
    python3 scripts/provenance_check.py                 # use the cache, fetch what is missing
    python3 scripts/provenance_check.py --no-fetch      # offline: cache only, rest unverified
    python3 scripts/provenance_check.py --limit 20      # first 20 entries, for a smoke test
    python3 scripts/provenance_check.py --only KEY...   # named figure keys
"""
import argparse
import base64
import glob
import hashlib
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# The cache lives outside the project: it is a run artifact, not source, and it must never
# reach a build snapshot. Reuse it across runs so a sweep resumes instead of re-fetching.
CACHE = os.environ.get('PROVENANCE_CACHE', '/downloads/provenance-cache')
REPORT = os.environ.get('PROVENANCE_REPORT', '/downloads/figure-provenance.json')
RENAME_MAP = os.environ.get('FIGURE_RENAME_MAP', '/downloads/figure-rename-map.csv')
UA = 'DentaverseLibraryPublisher/1.0 (figure provenance check; contact a98ala@gmail.com)'
PACE_SECONDS = 1.0
BORDER_CROP = 0.04
MATCH_MAX = 12
REVIEW_MAX = 25


def normalise(image_bytes):
    """Greyscale, alpha flattened onto white, then a fixed 4% border crop.

    Both steps earn their place, and both were found by opening images rather than trusting a number:

    * Flatten, because a Gray's plate inlined on white against the same plate served on black scored
      52 of 64 bits apart and read as a different picture.
    * A FIXED fractional crop rather than trimming uniform borders, because a content-dependent trim
      removes a different amount from each render: the tracheal ring at 800x451 lost 9 rows and the
      same ring at 500x282 lost 37, which left the two at different aspect ratios and the hash
      reacting to the stretch (d=26 on one picture). A fixed 4% off each edge is deterministic, so
      the same picture lands on the same grid whatever its resolution.

    Both images are then resized to the hash grid before any comparison.
    """
    from PIL import Image
    im = Image.open(io.BytesIO(image_bytes))
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        background = Image.new('RGBA', im.size, (255, 255, 255, 255))
        im = Image.alpha_composite(background, im)
    im = im.convert('L')
    w, h = im.size
    dx, dy = int(w * BORDER_CROP), int(h * BORDER_CROP)
    if w - 2 * dx > 8 and h - 2 * dy > 8:
        im = im.crop((dx, dy, w - dx, h - dy))
    return im


def dhash(image_bytes):
    """64-bit difference hash: normalise, resize to 9x8, record each left-right step."""
    from PIL import Image
    im = normalise(image_bytes).resize((9, 8), Image.LANCZOS)
    px = list(im.getdata())
    bits = 0
    for row in range(8):
        for col in range(8):
            bits = (bits << 1) | (1 if px[row * 9 + col] > px[row * 9 + col + 1] else 0)
    return bits


def distance(a, b):
    return bin(a ^ b).count('1')


def source_file_name(url):
    """The Commons file name from either a File: page URL or an upload host URL."""
    if '/wiki/File:' in url:
        return urllib.parse.unquote(url.split('/wiki/File:', 1)[1].split('?')[0]).replace('_', ' ')
    if 'Special:FilePath/' in url:
        # .../wiki/Special:FilePath/Name.jpg?width=400 -> Name.jpg
        tail = urllib.parse.unquote(url.split('Special:FilePath/', 1)[1].split('?')[0])
        if tail.lower().endswith('.svg.png'):
            tail = tail[:-4]
        return tail.replace('_', ' ')
    # The thumb branch must come before the upload-host branch: a thumbnail lives on the same
    # host, and its last path segment is the render name (1280px-Name.jpg), which 404s. Getting
    # this order wrong turned 20 healthy sources into "fetch failed" and made a rate-limit story
    # out of a naming bug.
    if 'thumb.wikimedia.org' in url or '/thumb/' in url:
        # .../thumb/1/16/Name.jpg/1280px-Name.jpg -> Name.jpg
        tail = urllib.parse.unquote(url.rsplit('/', 1)[-1])
        tail = re.sub(r'^\d+px-', '', tail)
        # A thumbnail of an SVG is served as Name.svg.png; the file on Commons is Name.svg.
        # Asking for the render name 404s, and a 404 in this report reads as a dead source.
        if tail.lower().endswith('.svg.png'):
            tail = tail[:-4]
        return tail.replace('_', ' ')
    if 'upload.wikimedia.org' in url:
        return urllib.parse.unquote(url.rsplit('/', 1)[-1]).replace('_', ' ')
    return None


def fetch_source(url, allow_fetch=True):
    """Bytes of the source render, or (None, reason)."""
    name = source_file_name(url)
    if not name:
        return None, 'source_url is not a Wikimedia file'
    if name.lower().endswith('.svg'):
        return None, 'svg source (not comparable)'
    key = hashlib.sha1(('400|' + name).encode('utf-8')).hexdigest()
    path = os.path.join(CACHE, key + '.bin')
    if os.path.exists(path):
        with open(path, 'rb') as fh:
            return fh.read(), None
    if not allow_fetch:
        return None, 'not fetched yet (offline run)'
    api = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(name) + '?width=400'
    req = urllib.request.Request(api, headers={'User-Agent': UA})
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            data = resp.read()
    except Exception as exc:
        code = getattr(exc, 'code', None)
        if code:
            # A 404 means the source link is wrong and needs a person; a 429 means wait.
            return None, 'fetch failed: HTTP %s' % code
        return None, 'fetch failed: %s' % type(exc).__name__
    os.makedirs(CACHE, exist_ok=True)
    with open(path, 'wb') as fh:
        fh.write(data)
    time.sleep(PACE_SECONDS)
    return data, None


def inlined_figures():
    """key -> base64 payload, from every figures map."""
    out = {}
    paths = sorted(glob.glob(os.path.join(ROOT, 'src', 'content', '*-figures.ts')))
    paths += sorted(glob.glob(os.path.join(ROOT, 'src', 'content', '*-figures.json')))
    for path in paths:
        with open(path, encoding='utf-8') as fh:
            text = fh.read()
        for m in re.finditer(r'"([^"]+\.(?:webp|png|jpg|jpeg))":\s*"data:image/\w+;base64,([A-Za-z0-9+/=]+)"', text):
            out[m.group(1)] = m.group(2)
    return out


def figure_sources():
    """key -> (chapter, source_url) from the chapter JSONs."""
    out = {}
    for path in sorted(glob.glob(os.path.join(ROOT, 'src', 'content', 'json', '*.json'))):
        if os.path.basename(path) == 'curriculum.json':
            continue
        try:
            with open(path, encoding='utf-8') as fh:
                data = json.load(fh)
        except Exception:
            continue
        for chapter, body in data.items():
            if not isinstance(body, dict):
                continue
            for figure in body.get('figures') or []:
                url = figure.get('url')
                if url:
                    out[url] = (chapter, figure.get('source_url') or '')
    return out


def legacy_names():
    """new key -> old key, from the rename map, so old reports still cross-reference."""
    out = {}
    if not os.path.exists(RENAME_MAP):
        return out
    import csv
    with open(RENAME_MAP, encoding='utf-8') as fh:
        for row in csv.DictReader(fh):
            if row.get('old_key') and row.get('new_key'):
                out[row['new_key']] = row['old_key']
    return out


def main():
    global PACE_SECONDS
    ap = argparse.ArgumentParser()
    ap.add_argument('--no-fetch', action='store_true')
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--only', nargs='*', default=[])
    ap.add_argument('--pace', type=float, default=PACE_SECONDS,
                    help='seconds between fetches; raise it when Wikimedia rate-limits (429)')
    args = ap.parse_args()
    PACE_SECONDS = args.pace

    inlined = inlined_figures()
    sources = figure_sources()
    keys = sorted(inlined)
    if args.only:
        keys = [k for k in keys if k in set(args.only)]
    if args.limit:
        keys = keys[:args.limit]

    rows = []
    counts = {'match': 0, 'different': 0, 'review': 0}
    unverified = {}
    legacy = legacy_names()
    hashes = {}
    for key in keys:
        hashes[key] = hashlib.sha256(base64.b64decode(inlined[key])).hexdigest()
    for key in keys:
        chapter, source_url = sources.get(key, ('', ''))
        row = {'key': key, 'sha256': hashes[key], 'chapter': chapter, 'source_url': source_url}
        if key in legacy:
            row['legacy_key'] = legacy[key]
        if not source_url:
            row.update(verdict='unverified', reason='no source_url')
            unverified['no source_url'] = unverified.get('no source_url', 0) + 1
            rows.append(row)
            continue
        src, reason = fetch_source(source_url, allow_fetch=not args.no_fetch)
        if src is None:
            row.update(verdict='unverified', reason=reason)
            unverified[reason] = unverified.get(reason, 0) + 1
            rows.append(row)
            continue
        try:
            d = distance(dhash(base64.b64decode(inlined[key])), dhash(src))
        except Exception as exc:
            row.update(verdict='unverified', reason='hash failed: %s' % type(exc).__name__)
            unverified['hash failed'] = unverified.get('hash failed', 0) + 1
            rows.append(row)
            continue
        row['distance'] = d
        if d <= MATCH_MAX:
            row['verdict'] = 'match'
        elif d >= REVIEW_MAX + 1:
            row['verdict'] = 'different'
        else:
            row['verdict'] = 'review'
        counts[row['verdict']] += 1
        rows.append(row)

    report = {
        'entries': len(rows),
        'counts': counts,
        'unverified': unverified,
        'unverified_total': sum(unverified.values()),
        'bands': {'match_max': MATCH_MAX, 'review_to': REVIEW_MAX},
        'note': ('A match is the inlined bytes resembling the figure\'s own source render. It is not a '
                 'review of the caption, the credit or the licence. Unverified entries are a hole, '
                 'not a pass.'),
        'by_sha256': {},
        'rows': rows,
    }
    for row in rows:
        report['by_sha256'].setdefault(row['sha256'], []).append(row['key'])
    os.makedirs(os.path.dirname(REPORT), exist_ok=True)
    with open(REPORT, 'w', encoding='utf-8') as fh:
        json.dump(report, fh, ensure_ascii=False, indent=1)

    print('entries %d: match %d, different %d, review %d, unverified %d'
          % (report['entries'], counts['match'], counts['different'], counts['review'], report['unverified_total']))
    for reason, n in sorted(unverified.items(), key=lambda x: -x[1]):
        print('  unverified: %-34s %d' % (reason, n))
    for row in rows:
        if row['verdict'] in ('different', 'review'):
            print('  %-9s d=%-3s %s' % (row['verdict'], row.get('distance'), row['key']))
    return 0


if __name__ == '__main__':
    sys.exit(main())
