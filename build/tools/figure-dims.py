"""Intrinsic size of every inlined figure, so the page can reserve the box before the image
decodes. Writes src/content/figure-dims.json: { url: [width, height] }.

Why: the figures are inlined as data URIs in a map that a page fetches only when it needs one, so
until that map arrives a chapter renders figures with no <img> at all and the box has no height.
The reader gets a hole that fills in later and the text reflows around it. With the size known at
build time the box can be reserved from the first paint.
"""
import base64, json, os, re, struct

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'content')
inline = json.load(open(os.path.join(SRC, 'figures-inline.json'), encoding='utf-8'))


def webp_size(raw):
    if raw[:4] != b'RIFF' or raw[8:12] != b'WEBP':
        return None
    kind = raw[12:16]
    if kind == b'VP8X':
        w = 1 + int.from_bytes(raw[24:27], 'little')
        h = 1 + int.from_bytes(raw[27:30], 'little')
        return w, h
    if kind == b'VP8 ':
        # lossy: 3-byte frame tag, then the 3-byte start code 9d 01 2a, then 14-bit width/height
        i = raw.find(b'\x9d\x01\x2a')
        if i < 0 or i + 7 > len(raw):
            return None
        w = int.from_bytes(raw[i + 3:i + 5], 'little') & 0x3fff
        h = int.from_bytes(raw[i + 5:i + 7], 'little') & 0x3fff
        return w, h
    if kind == b'VP8L':
        b = raw[21:25]
        bits = int.from_bytes(b, 'little')
        w = (bits & 0x3FFF) + 1
        h = ((bits >> 14) & 0x3FFF) + 1
        return w, h
    return None


def svg_size(text):
    head = text[:4000]
    vb = re.search(r'viewBox\s*=\s*["\']([\d.\-+eE\s,]+)["\']', head)
    w = re.search(r'\bwidth\s*=\s*["\']([\d.]+)', head)
    h = re.search(r'\bheight\s*=\s*["\']([\d.]+)', head)
    if w and h:
        return int(float(w.group(1))), int(float(h.group(1)))
    if vb:
        parts = re.split(r'[\s,]+', vb.group(1).strip())
        if len(parts) == 4:
            return int(float(parts[2])), int(float(parts[3]))
    return None


def size_of(uri):
    try:
        header, payload = uri.split(',', 1)
        if header.startswith('data:image/svg+xml'):
            text = base64.b64decode(payload).decode('utf-8', 'replace') if ';base64' in header else payload
            return svg_size(text)
        if ';base64' in header:
            raw = base64.b64decode(payload[:200000])
            return webp_size(raw)
    except Exception:
        return None
    return None


out, missing = {}, []
for url, uri in inline.items():
    if not isinstance(uri, str) or not uri.startswith('data:'):
        missing.append(url)
        continue
    got = size_of(uri)
    if got and got[0] > 0 and got[1] > 0:
        out[url] = [got[0], got[1]]
    else:
        missing.append(url)

path = os.path.join(SRC, 'figure-dims.json')
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('figure sizes: %d of %d written, %d without a size%s' % (
    len(out), len(inline), len(missing), (' (' + ', '.join(missing[:3]) + ')') if missing else ''))
