"""Rebuild the Arabic mirror inside every English chapter file from the Arabic chapter file.

An English section carries an `arabic` object beside its own blocks: the same section as the
Arabic reader sees it, shown under a toggle. That object is a copy, and copies drift. In
generation 381 the anatomy mirror had fallen eight blocks behind the Arabic file, so the
English page showed the old Arabic sentence next to the new English one, and nobody reading
one language alone could see it.

Run before the gate on every generation. It copies each section's Arabic object straight from
the Arabic chapter file, touches nothing else, and prints how many blocks it corrected. A
chapter whose section count differs between the two files is skipped and reported, not forced.

Usage:
  python3 scripts/mirror_sync.py          # rewrite the mirrors, print the count
  python3 scripts/mirror_sync.py --check  # report drift, change nothing
"""
import copy
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, 'src', 'content')
ARABIC = os.path.join(CONTENT, 'json')

# the English file's subject name does not always match the Arabic file's
ARABIC_FILE = {
    'en-anatomy.json': 'anatomy.json',
    'en-biochemistry.json': 'biochemistry.json',
    'en-biology.json': 'biology.json',
    'en-chemistry.json': 'chemistry.json',
    'en-histology.json': 'histology.json',
    'en-hospital-management.json': 'hospital-management.json',
    'en-human-rights.json': 'human-rights.json',
    'en-physiology.json': 'physiology.json',
    'en-quality.json': 'quality-in-dentistry.json',
}


def main():
    check = '--check' in sys.argv
    total_blocks = 0
    changed_files = []
    skipped = []
    for english, arabic in sorted(ARABIC_FILE.items()):
        ep = os.path.join(CONTENT, english)
        ap = os.path.join(ARABIC, arabic)
        if not os.path.exists(ep) or not os.path.exists(ap):
            skipped.append(f'{english}: missing file')
            continue
        with open(ep, encoding='utf-8') as fh:
            en = json.load(fh)
        with open(ap, encoding='utf-8') as fh:
            ar = json.load(fh)
        file_blocks = 0
        for chapter_id, chapter in en.items():
            if not isinstance(chapter, dict):
                continue
            ar_chapter = ar.get(chapter_id)
            if not isinstance(ar_chapter, dict):
                skipped.append(f'{english}: {chapter_id} has no Arabic chapter')
                continue
            en_sections = chapter.get('sections') or []
            ar_sections = ar_chapter.get('sections') or []
            if len(en_sections) != len(ar_sections):
                skipped.append(f'{english}: {chapter_id} {len(en_sections)} vs {len(ar_sections)} sections')
                continue
            for index, section in enumerate(en_sections):
                if not isinstance(section, dict) or 'arabic' not in section:
                    continue
                wanted = copy.deepcopy(ar_sections[index])
                if section['arabic'] != wanted:
                    if not check:
                        section['arabic'] = wanted
                    file_blocks += 1
        if file_blocks:
            changed_files.append(english)
            total_blocks += file_blocks
            if not check:
                with open(ep, 'w', encoding='utf-8') as fh:
                    json.dump(en, fh, ensure_ascii=False, indent=2)
                    fh.write('\n')
            print(f'{english}: {file_blocks} sections behind')
    for line in skipped:
        print(f'  skipped {line}')
    verb = 'would correct' if check else 'corrected'
    print(f'{verb} {total_blocks} sections in {len(changed_files)} files')
    return 0


if __name__ == '__main__':
    sys.exit(main())
