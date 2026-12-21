#!/usr/bin/env python3
"""Compare every inlined figure's bytes against the file it was made from.

Why this file exists
  Three times in one day the file in the tree was right and the copy the page served was
  old: the inline map had not been regenerated after the source changed. Every other check
  reads the source, so all of them passed. A caption and a size can both be right while the
  bytes on the page are from yesterday. Only a hash sees that.
"""
import base64, glob, hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, 'scripts', 'figure-bytes.json')
PAT = re.compile(r'"(images/[^"]+)":\s*"data:image/[a-z+]+;base64,([A-Za-z0-9+/=]+)"')


def inline_map():
    seen = {}
    for path in sorted(glob.glob(os.path.join(ROOT, 'src', 'content', '*.ts'))):
        with open(path, encoding='utf-8') as fh:
            text = fh.read()
        for url, b64 in PAT.findall(text):
            seen[url] = (base64.b64decode(b64), os.path.relpath(path, ROOT))
    return seen


def compare():
    inline = inline_map()
    files = {}
    for path in sorted(glob.glob(os.path.join(ROOT, 'src', 'photos', '**', '*'), recursive=True)):
        if os.path.isfile(path):
            key = 'images/' + os.path.relpath(path, os.path.join(ROOT, 'src', 'photos')).replace(os.sep, '/')
            files[key] = path
    manifest = {}
    if os.path.exists(MANIFEST):
        with open(MANIFEST, encoding='utf-8') as fh:
            manifest = json.load(fh).get('figures') or {}
    changed, unrecorded = [], []
    for key, (raw, where) in inline.items():
        digest = hashlib.sha256(raw).hexdigest()
        if key not in manifest:
            unrecorded.append(key)
        elif manifest[key] != digest:
            changed.append({'figure': key, 'inline': where, 'bytes': len(raw)})
    bad, missing, ok = [], [], 0
    for key, path in files.items():
        if key not in inline:
            missing.append(key)
            continue
        raw = open(path, 'rb').read()
        got, where = inline[key]
        if hashlib.sha256(raw).hexdigest() != hashlib.sha256(got).hexdigest():
            bad.append({'figure': key, 'inline': where, 'inline_bytes': len(got), 'source_bytes': len(raw)})
        else:
            ok += 1
    return {'compared': len(files), 'identical': ok, 'stale': bad, 'not_inlined': missing,
            'inlined': len(inline), 'changed_since_record': changed, 'unrecorded': unrecorded}


def record():
    inline = inline_map()
    figures = {key: hashlib.sha256(raw).hexdigest() for key, (raw, _where) in sorted(inline.items())}
    with open(MANIFEST, 'w', encoding='utf-8') as fh:
        json.dump({'note': 'sha256 of every inlined figure, recorded when it entered the map. '
                           'scripts/figure_bytes_check.py compares the map against these on every '
                           'build, so a figure cannot change without the gate saying so.',
                   'count': len(figures), 'figures': figures}, fh, ensure_ascii=False, indent=2)
    return len(figures)


def main():
    if '--record' in sys.argv:
        print('recorded %d figure hash(es) in %s' % (record(), os.path.relpath(MANIFEST, ROOT)))
        return 0
    rows = compare()
    print(json.dumps(rows, ensure_ascii=False, indent=2))
    return 1 if rows['stale'] else 0


if __name__ == '__main__':
    sys.exit(main())
