"""A stable id for every quiz question, so a stored answer can find its question again.

Why: answers are stored per chapter by position in the quiz array. Insert or delete one question and
every position after it shifts, so a student would be shown "you got this wrong" for a question he
never saw. The id is a hash of the Arabic question text, which does not move when the array does.
Questions are never edited silently - if the Arabic text changes, the id changes and the old answer
is dropped rather than matched to the wrong question (see the migration in the app).

Writes src/content/quiz-ids.json: { "<chapterId>": ["<id>", ...] } in quiz order.
"""
import glob, hashlib, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'content')


def ident(text):
    normal = re.sub(r'\s+', ' ', (text or '').strip())
    return hashlib.sha1(normal.encode('utf-8')).hexdigest()[:8]


out, chapters, items, dupes = {}, 0, 0, []
for path in sorted(glob.glob(os.path.join(SRC, 'json', '*.json'))):
    data = json.load(open(path, encoding='utf-8'))
    for chapter, body in data.items():
        quiz = body.get('quiz') or []
        if not quiz:
            continue
        ids = [ident(item.get('q')) for item in quiz]
        if len(set(ids)) != len(ids):
            dupes.append(chapter)
        out[chapter] = ids
        chapters += 1
        items += len(ids)

json.dump(out, open(os.path.join(SRC, 'quiz-ids.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, separators=(',', ':'), sort_keys=True)
print('quiz ids: %d chapters, %d questions, %d chapters with a repeated id%s' % (
    chapters, items, len(dupes), (' (' + ', '.join(dupes[:3]) + ')') if dupes else ''))
