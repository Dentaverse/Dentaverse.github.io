"""Apply an incoming chapter file's changes onto the canonical subject file, leaf by leaf.

A reviewer's checkout is a snapshot. When it sends a whole subject file built on an older
generation, copying it in silently reverts every fix that landed in that subject since.
That is how chemistry lost ch01, ch02, ch04 and ch07 while ch03 landed.

So a whole file is never copied in. Its changes are computed against the base generation it
names, and only those leaves are written onto the canonical file at the current generation.

Usage:
  python3 scripts/apply_leaves.py --canonical src/content/json/chemistry.json \
      --base /path/to/base/chemistry.json --incoming /downloads/new-chemistry.json [--apply]

Without --apply it reports what it would change. A leaf where the canonical file already
differs from the base (both sides changed) is a conflict: it is reported and left alone,
because guessing which side wins is how content goes missing.
"""
import argparse
import json
import sys

MISSING = object()


def get(node, path):
    for step in path:
        if isinstance(step, int):
            if not isinstance(node, list) or step >= len(node):
                return MISSING
            node = node[step]
        else:
            if not isinstance(node, dict) or step not in node:
                return MISSING
            node = node[step]
    return node


def set_in(node, path, value):
    for step in path[:-1]:
        node = node[step]
    node[path[-1]] = value


def differences(base, incoming, path=()):
    if isinstance(base, dict) and isinstance(incoming, dict):
        out = []
        # a chapter-only file leaves every other chapter absent, and an absent chapter is not a
        # deletion: it means the sender did not carry it. Only keys the incoming file holds are
        # compared, so a chapter is never removed by omission.
        for key in sorted(set(base) & set(incoming)):
            out += differences(base[key], incoming[key], path + (key,))
        return out
    if isinstance(base, list) and isinstance(incoming, list) and len(base) == len(incoming):
        out = []
        for index, (left, right) in enumerate(zip(base, incoming)):
            out += differences(left, right, path + (index,))
        return out
    if base is MISSING and incoming is MISSING:
        return []
    if base == incoming:
        return []
    return [(path, base, incoming)]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--canonical', required=True)
    parser.add_argument('--base', required=True)
    parser.add_argument('--incoming', required=True)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()

    with open(args.base, encoding='utf-8') as fh:
        base = json.load(fh)
    with open(args.incoming, encoding='utf-8') as fh:
        incoming = json.load(fh)
    with open(args.canonical, encoding='utf-8') as fh:
        canonical = json.load(fh)

    applied, conflicts, blocked = 0, [], []
    for path, old, new in differences(base, incoming):
        current = get(canonical, path)
        if current is MISSING:
            blocked.append(('path absent from the canonical file', path))
            continue
        if new is MISSING:
            # the incoming file removed this leaf; only dict keys can be removed safely
            if isinstance(path[-1], int):
                blocked.append(('list element removed', path))
                continue
            parent = get(canonical, path[:-1])
            if isinstance(parent, dict) and path[-1] in parent:
                del parent[path[-1]]
                applied += 1
            continue
        if current != old and current != new:
            conflicts.append((path, old, current, new))
            continue
        set_in(canonical, list(path), new)
        applied += 1

    for label, path in blocked:
        print(f'  blocked: {label}: {"".join(str(p) for p in path)}')
    for path, old, current, new in conflicts:
        where = ''.join(str(p) for p in path)
        print(f'  conflict at {where}: base {str(old)[:50]!r} | canonical {str(current)[:50]!r} | incoming {str(new)[:50]!r}')
    verb = 'applied' if args.apply else 'would apply'
    print(f'{verb} {applied} leaves; {len(conflicts)} conflicts; {len(blocked)} blocked')
    if args.apply:
        with open(args.canonical, 'w', encoding='utf-8') as fh:
            json.dump(canonical, fh, ensure_ascii=False, indent=2)
            fh.write('\n')
    return 0


if __name__ == '__main__':
    sys.exit(main())
