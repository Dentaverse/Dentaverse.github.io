import json, glob, os

# subject key -> Arabic file. The one that is not simply <subject>.json is quality.
AR_FILE = {
    'anatomy': 'anatomy.json', 'biochemistry': 'biochemistry.json', 'biology': 'biology.json',
    'chemistry': 'chemistry.json', 'english': 'english.json', 'histology': 'histology.json',
    'hospital-management': 'hospital-management.json', 'human-rights': 'human-rights.json',
    'physiology': 'physiology.json', 'quality': 'quality-in-dentistry.json',
}
root = '/downloads/t4/src/content/'
print('%-22s %-26s %6s %6s %6s %s' % ('english file', 'arabic file compared', 'en', 'ar', 'short', 'note'))
tot_en = tot_ar = 0
problems = []
for en_path in sorted(glob.glob(root + 'en-*.json')):
    subj = os.path.basename(en_path)[3:-5]
    ar_path = root + 'json/' + AR_FILE[subj]
    en = json.load(open(en_path, encoding='utf-8'))
    ar = json.load(open(ar_path, encoding='utf-8'))
    e = a = 0
    short = []
    for cid, ch in en.items():
        ar_ch = ar.get(cid) or {}
        for i, s in enumerate(ch.get('sections') or [], 1):
            eb = len(s.get('blocks') or [])
            ab = len(((ar_ch.get('sections') or [])[i - 1].get('blocks') or [])) if i - 1 < len(ar_ch.get('sections') or []) else None
            if ab is None:
                problems.append((subj, cid, i, 'no arabic section'))
                continue
            e += eb
            a += ab
            if eb != ab:
                short.append((cid, i, eb, ab))
    tot_en += e
    tot_ar += a
    print('%-22s %-26s %6d %6d %6d %s' % ('en-' + subj + '.json', AR_FILE[subj], e, a, len(short),
                                          ('MISMATCH ' + str(short[:3])) if short else 'identical'))
print('%-22s %-26s %6d %6d' % ('TOTAL', '', tot_en, tot_ar))
print('problems:', problems)
