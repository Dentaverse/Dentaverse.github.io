#!/usr/bin/env python3
"""Establish provenance for figures whose source_url is empty.

Ten of the twelve entries with no source_url do carry a credit naming an author and a licence; the
URL field is simply blank. This searches Wikimedia Commons by that credit and subject, fetches the
top candidates, and keeps only a candidate whose bytes hash close to the inlined image. A match is
evidence, not a guess: the same normalise-and-hash the provenance sweep uses decides it.

Writes /downloads/provenance-recovered.json with, per key, either the matched file (title, url,
artist, licence, distance) or a reason nothing matched.
"""
import base64
import hashlib
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from provenance_check import dhash, distance, MATCH_MAX  # noqa: E402

UA = 'DentaverseLibraryPublisher/1.0 (figure provenance recovery; contact a98ala@gmail.com)'
CACHE = '/downloads/provenance-cache'
OUT = '/downloads/provenance-recovered.json'
PACE = 1.0


def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return json.loads(resp.read().decode('utf-8'))


def search(term, limit=6):
    try:
        data = api({'action': 'query', 'format': 'json', 'generator': 'search',
                    'gsrsearch': term, 'gsrnamespace': 6, 'gsrlimit': limit,
                    'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 400})
    except Exception as exc:
        return [], 'search failed: %s' % type(exc).__name__
    pages = (data.get('query') or {}).get('pages') or {}
    out = []
    for page in pages.values():
        info = (page.get('imageinfo') or [{}])[0]
        meta = info.get('extmetadata') or {}
        out.append({
            'title': page.get('title'),
            'name': page.get('title', '').replace('File:', ''),
            'artist': re.sub('<[^>]+>', '', (meta.get('Artist') or {}).get('value', '')),
            'licence': (meta.get('LicenseShortName') or {}).get('value', ''),
        })
    return out, None


def fetch(name):
    key = hashlib.sha1(('400|' + name).encode('utf-8')).hexdigest()
    path = os.path.join(CACHE, key + '.bin')
    if os.path.exists(path):
        with open(path, 'rb') as fh:
            return fh.read()
    url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(name) + '?width=400'
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            data = resp.read()
    except Exception:
        return None
    os.makedirs(CACHE, exist_ok=True)
    with open(path, 'wb') as fh:
        fh.write(data)
    time.sleep(PACE)
    return data


def main():
    targets = json.load(open('/tmp/recover-targets.json', encoding='utf-8'))
    only = set(sys.argv[1:])
    results = {}
    if os.path.exists(OUT):
        results = json.load(open(OUT, encoding='utf-8'))
    for item in targets:
        key = item['key']
        if only and key not in only:
            continue
        if key in results and results[key].get('status') == 'matched':
            continue
        inlined = base64.b64decode(item['b64'])
        candidates, err = search(item['query'])
        if err:
            results[key] = {'status': 'search_failed', 'reason': err}
            print(key, 'search failed', err)
            continue
        best = None
        for cand in candidates:
            data = fetch(cand['name'])
            if not data:
                continue
            try:
                d = distance(dhash(inlined), dhash(data))
            except Exception:
                continue
            if best is None or d < best['distance']:
                best = {'distance': d, **cand}
        if best and best['distance'] <= MATCH_MAX:
            results[key] = {'status': 'matched', **best}
            print(key, 'MATCH d=%d' % best['distance'], best['title'], '|', best['licence'])
        elif best:
            results[key] = {'status': 'no_match', 'closest': best}
            print(key, 'no match, closest d=%d' % best['distance'], best['title'])
        else:
            results[key] = {'status': 'no_match', 'closest': None}
            print(key, 'no candidates fetched')
        with open(OUT, 'w', encoding='utf-8') as fh:
            json.dump(results, fh, ensure_ascii=False, indent=1)
    with open(OUT, 'w', encoding='utf-8') as fh:
        json.dump(results, fh, ensure_ascii=False, indent=1)
    print('written', OUT)


if __name__ == '__main__':
    main()
