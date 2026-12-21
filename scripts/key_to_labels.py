#!/usr/bin/env python3
"""Convert a figure's numbered key into a bilingual labels list.

A key is a promise that the numbers point at something in the picture. Where the
picture prints no numbers, the promise is empty and the key becomes labels.
Words printed in the picture and a number in the key is the same empty promise,
quieter, so --shape labels converts as well. Only --shape numbers keeps the key.
Usage: python3 scripts/key_to_labels.py <url> [<url> ...]
       python3 scripts/key_to_labels.py --shape numbers|labels|nothing <url> [...]
"""
import json, glob, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHAPE = os.path.join(ROOT, 'key-shape.json')

def main():
    args = sys.argv[1:]
    shape = None
    if args and args[0] == '--shape':
        shape = args[1]
        args = args[2:]
    record = json.load(open(SHAPE, encoding='utf-8')) if os.path.exists(SHAPE) else {}
    done = []
    for path in sorted(glob.glob(os.path.join(ROOT, 'src/content/json/*.json'))):
        d = json.load(open(path, encoding='utf-8'))
        changed = False
        for cid, ch in d.items():
            if not isinstance(ch, dict):
                continue
            for f in ch.get('figures') or []:
                if f.get('url') not in args:
                    continue
                if f.get('marks'):
                    # the page draws numbers on this picture, so its list stays numbered
                    record[f['url']] = 'numbers'
                    done.append((cid, f['url'], 'numbers(marks)', bool(f.get('labels')), bool(f.get('key'))))
                    continue
                if shape:
                    record[f['url']] = shape
                if record.get(f['url']) == 'numbers':
                    # a picture that prints numbers keeps its numbered list, whatever the shape asked
                    shape = 'numbers'
                if shape in ('nothing', 'labels'):
                    key = f.get('key')
                    if isinstance(key, list) and key:
                        f['labels'] = [{'ar': e.get('ar', ''), 'en': e.get('en', '')} for e in key]
                        f.pop('key')
                        changed = True
                done.append((cid, f['url'], shape, bool(f.get('labels')), bool(f.get('key'))))
        if changed:
            open(path, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    json.dump(record, open(SHAPE, 'w', encoding='utf-8'), ensure_ascii=False, indent=2, sort_keys=True)
    for row in done:
        print(*row)
    if not done:
        print('no figure matched')

if __name__ == '__main__':
    main()
