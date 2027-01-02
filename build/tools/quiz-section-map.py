#!/usr/bin/env python3
"""Place a chapter's quiz items next to the sections their own words point at.

The rule is mechanical and the same for every chapter: take the question and its explanation,
strip Arabic diacritics and stop words, and score each section by the share of the question's
distinctive words (weighted by how rare they are across the chapter's sections) that appear in
that section's text. A question goes inline only when the best section covers at least
COVERAGE of those words, matches at least HITS of them, and beats the runner-up by MARGIN.
Everything else stays in the chapter's quiz block, where it already is.

Nothing here decides that a question "feels" like a section: if the words are not in the
section, the question does not go there.
"""
import json, math, re, sys
from collections import Counter

COVERAGE, HITS, MARGIN = 0.34, 3, 0.08
STOP = set('من في على إلى عن أن إن ما لا هو هي هذا هذه ذلك التي الذي مع أو ثم قد كان كانت يكون وهو وهي كما بين كل بعض غير حيث بعد قبل عند حتى اللي بي منين'.split())

def tokens(text):
    text = re.sub(r'[\u064B-\u0652]', '', text or '')
    return [w for w in re.findall(r'[\u0600-\u06FFA-Za-z]{3,}', text) if w not in STOP]

def build(subject, chapter_id, out_path):
    chapter = json.load(open(f'content/json/{subject}.json'))[chapter_id]
    sections, quiz = chapter['sections'], chapter.get('quiz') or []
    section_text = [' '.join((b.get('x') or '') for b in s.get('blocks', [])) for s in sections]
    counts = [Counter(tokens(t)) for t in section_text]
    df = Counter()
    for c in counts:
        for w in set(c):
            df[w] += 1
    n = len(sections)
    idf = {w: math.log((n + 1) / (df[w] + 1)) + 1 for w in df}

    placed, left = {}, []
    for index, item in enumerate(quiz):
        words = set(tokens((item.get('q') or '') + ' ' + (item.get('why') or '')))
        scored = []
        for si, c in enumerate(counts):
            hit = [w for w in words if w in c]
            num = sum(idf.get(w, 1) for w in hit)
            den = sum(idf.get(w, 1) for w in words) or 1
            scored.append((num / den, si, len(hit)))
        scored.sort(reverse=True)
        best, second = scored[0], scored[1]
        if best[0] >= COVERAGE and best[2] >= HITS and (best[0] - second[0]) >= MARGIN:
            placed[str(index)] = {
                'section': best[1], 'coverage': round(best[0], 3), 'hits': best[2],
                'q': item.get('q') or '', 'qEn': item.get('qEn') or '',
                'options': item.get('options') or [], 'optionsEn': item.get('optionsEn') or [],
                'answer': item.get('answer', 0), 'why': item.get('why') or '', 'whyEn': item.get('whyEn') or '',
            }
        else:
            left.append({'quiz': index, 'best_section': best[1], 'coverage': round(best[0], 3),
                         'second_coverage': round(second[0], 3), 'question': (item.get('q') or '')[:70]})

    data = {'chapter': chapter_id, 'rule': {'coverage': COVERAGE, 'hits': HITS, 'margin': MARGIN},
            'quiz_items': len(quiz), 'placed': placed, 'left_in_bank': left}
    with open(out_path, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print(f'{chapter_id}: {len(quiz)} questions, {len(placed)} placed inline, {len(left)} left in the bank')

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2], sys.argv[3])
