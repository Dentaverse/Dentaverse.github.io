# Dentaverse Library — handoff

Live File: https://files.instinct.com/cwxz0jkhgduq-dentaverse-library
File id: file-01M9XKV5YWN00H7XWNRV09188Y · access ANYONE_WITH_LINK

## Publishing
1. `tools file checkout --file-id <id> --path /downloads/dvlive2` — take the **current generation**; other agents publish too.
2. `python3 scripts/publish_gate.py` — must pass. On refusal either fix the content or, for a reviewed false positive, add the entry to `scripts/gate-allowlist.json` with a written reason.
3. `tools file build --file-id <id> --operation-id <unique> --path /downloads/dvlive2`
4. `tools file publish --file-id <id> --generation <current> --operation-id <unique> --revision-id <build revision> --preview-images '[]'`

## State at this handoff (generation 172, filerevision-01M9ZS0TGEH4YT1974HKEB8YH7)

7 subjects, 77 chapters, 2286 sections, 1162 questions.

- gen 151 removed the dental anatomy subject (moved to `src/content/held/`).
- gen 152 removed the duplicated authoring section «ملاحظة على الصور» from six biology chapters.
- gen 153 removed five book previews that contained people (113 to 108 preview images).
- gen 154 rebuilt anatomy theory: 15 chapters, 597 sections, 703 terms, 44 figures, 225 questions.
- gen 155 applied the anatomy audit corrections (587 sections), quiz-answer persistence, and the six biology figures.
- gen 156 replaced biology, physiology, histology and human rights with the audited files (616/369/306/68 sections), with the six biology figures re-applied from `scripts/biology-figures.json`.
- gen 157 read the address-bar payload back into the record on every boot, not only when the record was empty, so a reload no longer drops the quiz answers.

## Open items
- Quiz answers persist per question in the same store as chapter progress, including across a reload. Verified at the payload level; the on-screen marks after a reload still need a visual check.
- The six inlined biology images add about 3.7 MB to the bundle; shrinking the PNGs would speed up first load.
- ch14 induced-fit diagram is the delivered image with English labels (parent allowed it as-is).
- biology-ch16 carries one pre-existing figure (NHGRI karyotype) that renders twice: as the opener hero and in the figure block. Parent asked whether to drop it.
- Parent asked whether the removed guinea-worm and ranula previews should be restored; no answer yet.

## Chapters that stay empty on purpose (generation 177)

No licensed photograph teaches these chapters without identifiable people in the frame, and drawings are not allowed, so they carry no figures by decision, not by omission.

- quality-in-dentistry-ch01 - no licensed photograph teaches it without people in frame; drawings not allowed.
- quality-in-dentistry-ch02 - same reason.
- hospital-management-ch04 - same reason.
- hospital-management-ch05 - same reason.

## Publish checklist: the browser check is mandatory (from generation 378)

Nothing in this pipeline type-checks. `scripts/publish_gate.py` checks content, and the build
service compiles without type checking, so an undeclared name ships and only fails in a browser.
Generation 377 went live with `Uncaught ReferenceError: keepName is not defined` in the sign-up
card, and the host answered it with a red "This site reported an application error" bar on every
page. No console message showed it; the host reports it over its own bridge.

So every generation, before it is called good:

1. Open the build's preview URL in the browser.
2. Enter a name in the sign-up card with the box unticked, press the entry button, and confirm the
   card closes with no profile parameter in the address.
3. Repeat through «دخول من غير بيانات», and once with the box ticked (the name should then appear
   in the link).
4. Read the host's diagnostic channel: the frame posts messages tagged `"type":"diagnostic"` for
   anything the page throws. Any diagnostic blocks the publish and belongs in the report.
5. State that result in the publish report, next to the three numbers.

The check needs a browser, so it lives in this routine rather than inside the gate script.

## Guards: what each one refuses, and the mistake it caught

Every line below earned its place by catching something real. If you change a guard, say here what it stopped catching.

0. **Diff every incoming file against the base it names before applying anything.** By 17 December 2026 this one check had caught three separate mistakes in a single day: a chapter-only file read as a whole-subject deletion that truncated two files to 25 bytes; a base-380 file that would have reverted the Arabic spelling pass, 110 reverted strings the first time and 43 the second; and a reviewer's own text-search edit that corrupted a sources array. None of the three came from the content being wrong. All three came from applying without looking at the base.

1. **`scripts/apply_leaves.py` compares only the chapters the incoming file carries.** It refuses to treat an absent chapter as a deletion. Caught: a chapter-only file from a reviewer read by a whole-subject merge looked exactly like a subject with twenty chapters deleted, and truncated two human-rights files to 25 bytes. Fixed the same minute; the rule is now mechanical, not judgment.
2. **`scripts/publish_gate.py` compares a figure's record against the chapter's current image name.** It refuses a publish when the base64 record says one file and the chapter JSON says another. Caught: chemistry ch04 would have reverted the ch03 sodium-picture swap, shipping the wrong image under the right caption.
3. **The figure crop guard refuses a smaller replacement.** Caught: physiology ch06-fig2 offered at 1280x937 against a 2200x1611 original, which would have silently downscaled a published figure.
4. **`url_unchecked` in the gate.** Every URL in a chapter must appear in `scripts/url-status.json` or the publish is refused. Caught: sources added from a reviewer's file without anyone opening the page. The publisher re-opens each new URL and writes the entry; a reviewer's cache entry is an assertion, not a check.
5. **Arabic-Indic digits are refused in `src/App.tsx`.** Caught: numerals written into source where the runtime helper `dvNum()` / `arDigits()` belongs.
6. **The mandatory browser check before every publish.** Open the build preview, enter a name, press the button, read the host's diagnostic channel, and refuse to call a generation good until it stays silent. Caught: `Uncaught ReferenceError: keepName is not defined`, which shipped in generation 377 because nothing in this pipeline type-checks. Content gate green, build green, page broken.
7. **`mirror_sync.py --check` reports rather than rewrites.** It refuses to force a chapter where the English mirror is not a straight copy of the Arabic. Caught: 48 sections whose mirror block is a table with no rows, which a blind rebuild would have written as empty tables.

**When a guard is wrong, the fix is an allowlist entry with a written reason and a plan to leave it**, in `scripts/gate-allowlist.json`. Never a quiet bypass.

## Diagnosing a build refusal in two minutes

When `tools file build` fails and the diagnostics are empty, the question is whether the tree or the service is at fault. Do this before you change a single file:

1. Take the last revision that published and `tools file checkout` it into a fresh directory.
2. `cp -a` that checkout to a second path, so you have two byte-identical trees.
3. Build both, one after the other.

If the copy fails while the original succeeds, the tree is not implicated and the refusal is the service. If both fail, the tree is implicated and the bisect begins.

Learned on 17 December 2026: five refusals in a hundred seconds, then a control build of the published revision that succeeded, then a byte-for-byte copy of that same revision that failed eighty-five seconds later. Bisecting the content first cost an hour and proved nothing. The copy experiment answers it in two builds.

Two further rules from the same morning. **Do not call a refusal transient** until the copy experiment says so, and do not call it the service either: report the timestamps and the experiment, once. And **never publish to catch up** after an outage without running the checks you deferred during it; a queue that waits is cheap, a generation that ships unchecked is not.

## Block parity: how the comparison is run (from generation 420)

The English and Arabic trees are compared section by section, counting blocks, to catch the
systematic omissions that are invisible inside one file: a dropped closing line, a block added to
one language only, a map or a table that never made it across.

**Pair the files by chapter id, never by filename.** The Arabic tree is `src/content/json/` and the
English tree is `src/content/en-<subject>.json`. For nine subjects the two names agree after
stripping `en-` and adding `.json`. For one they do not: the quality subject is
`src/content/json/quality-in-dentistry.json` in Arabic and `src/content/en-quality.json` in
English, and its chapter keys are `quality-chNN` in both. A scan that pairs by filename looks for
`quality.json`, finds nothing, and reports "this subject has no Arabic" — which reads in a summary
exactly like "this subject is clean". Pair on the chapter keys (`quality-ch02` exists in both
files) or hold the explicit subject → Arabic-file map.

**Report the count with what was compared.** "Ten files identical, 14005 blocks each side" is a
statement about ten files that were read. "All matched" is also what a scan that skipped a file
prints. Name the files and the totals.

Method in use at generation 420 (`/tmp/parity_vs_arabic_files.py`, worth keeping in `scripts/`):
for each `en-<subject>.json`, open the Arabic file, walk the English chapters, and for each section
compare `len(blocks)` against `len(arabic file section.blocks)` at the same index. A section whose
Arabic is missing is a problem to report, not a zero.

**An empty mirror is a question, not a finding.** `en-english.json` carries no `arabic` mirror
inside it, which is how it came to be reported as "not comparable" in one pass. `src/content/json/english.json`
exists, holds 62 blocks, and matches its English. So a file with no Arabic inside it is not a file
without an Arabic counterpart: the absence says only that the mirror was not written into that
file. Go and look at the Arabic tree before recording either a gap or a pass, and never let a
missing mirror stand in a report as a clean result.

## Checking the spoken language of a session video (anatomy ch21 practical)

The page tells you, but only if you read the right field. YouTube generates the auto-caption in
the language of the audio and lists that track first in the player's captionTracks; every track
after it is a translation. So the test is: open the watch page, read the caption tracks, and look
at the first one.

The trap: a plain fetch of the page returns the translated transcript, so a video whose speech is
Arabic will hand you fluent English and look English. Three of the eleven session videos did
exactly that. Never judge from the transcript a fetch returns; judge from the order of the tracks.

Two states only, and they go on the page: Arabic (first caption track is Arabic) and not
established (no caption tracks at all). There is no third state where we assume.

The eleven, as settled on 17 December 2026:

| Session | Channel | State | Test |
|---|---|---|---|
| 1 | Dr Ahmad Osama | Arabic | caption order, first track Arabic auto |
| 2 | Ahmed Fawaz | Arabic | caption order, and the Arabic transcript read |
| 3 | Apex Academy | Arabic | caption order, single Arabic track |
| 4 scapula | DR AMR Mosafer | Arabic | caption order, English listed second |
| 4 humerus | DR AMR Mosafer | Arabic | caption order |
| 5 femur | DR AMR Mosafer | Arabic | caption order |
| 6 nasal wall | Ahmed Fawaz | Arabic | caption order, Spanish and English after Arabic |
| 7 aortic arch | Ahmed Fawaz | Arabic | caption order |
| 8 stomach, duodenum | Ahmed Fawaz | Arabic | caption order |
| 9 coronal kidney section | Dr. Ahmed Salman | not established | no caption tracks, no description; marked on the page |
| 10 brain surfaces | Prof. Sherif Mohammed Zaki | Arabic | caption order, single Arabic track |

Sessions 1 and 2 replaced Dr. Ahmed Salman's uploads, which had captions disabled and could not be
settled either way. Session 9 keeps his upload because the Arabic alternatives found were all under
three minutes and none showed a coronal section.

## قاعدة التعليق على الصورة (تُقرأ مع قاعدة الرسم)

التعليق بيتكتب من الصورة **ومعاها سجل المصدر** في `scripts/figure-sizes.json` (عنوان الملف الأصلي على كومنز لكل صورة). الاتنين مع بعض، ومفيش واحد منهم يكفي لوحده.

- السجل بيأكد التعليق الأصلي → التعليق الأصلي صح، ومتغيّرش لمجرد إن الصورة مش بتورّي التفصيلة بوضوح.
- السجل والصورة الاتنين بيقولوا إن الأصل غلط → صحّح. دي الأخطاء الحقيقية (طحال بدل عقدة، أبهر بدل شريان، مضاد حيوي بدل حُفَر أجار).
- السجل بيقول حاجة والصورة بتوري حاجة تانية → ده مش عيب تعليق، ده صورة غلط أو ملف متسمّي غلط، وبيتعملّه بند لوحده في سجل العيوب. متظبطش التعليق عشان يطابق الصورة.
- صورة مفيهاش سجل مصدر → مصدرها مش معروف، وده بند قايم لوحده.

الغلط اللي حصل فعلًا (ديسمبر 2026): أربع صور اتشالت من المكتبة لأن التعليق اتقرأ من الصورة لوحدها، والسجل كان بيقول إن التعليقات الأصلية صح. اترجعت كلها. والدرس: الصورة مش دليل كافي على هوية المادة اللي جواها.

## قاعدة الملف: الاسم والنوع ادعاءات، مش حقائق

اقرا البايتات. امتداد الملف ونوع الـdata URL ممكن يغلطوا: صورة مسماة `.png` ومضمّنة كـ`data:image/png` وطلعت بايتاتها WebP. القارئ اللي بيثق في الاسم بيعتبر الصورة «غير مقروءة» بدل ما يقول المشكلة الحقيقية.

## قاعدة الفحص: لما فحص يعدّي كل حاجة، اسأل هو مش شايف إيه

الفحص اللي بيقول «تمام» على حاجة هو مش باصص عليها هو أخطر من الفحص اللي بيفشل. أمثلة من ليلة واحدة: سجل الأحجام عدّى 321 صورة وهو قارئ 303 بس (كان بيدوّر على webp ومش شايف الـ18 PNG)؛ فحص التطابق عدّى أربع رسومات وفيها نص عربي؛ والبوابة عدّت فوترين خارج حدود الرسم. التلاتة كانوا أخضر والحاجة اللي بيحميوها مكسورة، والتلاتة اتلقطوا بعين بني آدم بتبص على الملف نفسه.

## The page is not the tree

Three times in one day the file in the tree was right and the page served yesterday's copy.
Every check in the gate read the source, so every check passed. A caption can be right and a
size can be right while the bytes on the page are from the day before.

`scripts/figure_bytes_check.py` decodes every inlined figure and compares its sha256 with the
file it was made from. It runs as gate check 11 and reports `figure_bytes {compared, identical,
stale}`; if it compares nothing it fails as `figure_bytes_unmeasured` rather than passing blind.
Its limit is real: it can only compare figures that have a source file under `src/photos`, which
is 8 of the 101 inlined. The other 93 come from outside the tree and are recorded only in
`figure-sizes.json`, so for them a stale copy is still invisible to the gate.

A check that reads only the source tells you the tree is sound. It cannot tell you what the
page serves. When a defect is found on the page and the tree is clean, the missing check is a
hash of the bytes that ship, not another look at the source.

The host is why everything is inlined: a built project is served from
`filerevision-<id>.instinctusercontent.com` behind a `?lease=` token that expires **60 seconds**
after the page opens, and every asset returns 401 without it. The page must be complete on the
first byte because it cannot fetch anything later.

## Two things that will bite the next person

**A card must not point at a figure path.** The image files are not in the tree: they are inlined at
build time, and only 68 of 325 figures exist in `src/content/figures-inline.ts`. Pointing a subject
card at `images/chemistry/…` gives a broken image on the home page, not a missing one — it looks like
a bug in the card, not in the path. I did exactly that on 18 Dec and the home page went from four
placeholder tiles to four broken images. Covers now carry their own inlined data URLs in
`src/photos/covers-extra.ts`, each with its author and licence recorded in `src/covers.ts`.

**188 of 325 figures have no label list.** The caption check (`scripts/caption_check.py`, wired into
the gate) compares a caption to the picture's own words: labels, OCR if a cache exists, and the text
of the section the figure sits in. Current numbers: 106 pass, 31 warn, 0 fail, **188 unverifiable
because the figure carries no labels at all**. Unverifiable is not wrong — nothing independent can
vouch for those captions yet. That is the next quality job after years two to five: generate labels
or OCR for the 188, then re-run the check and expect real findings.

## 19:33 — next run: drop @instinct/files, build locally, split the bundle
Decision from main: no more platform build service. Replace the package with local code.

Surface actually imported:
- src/App.tsx line 2-23: Bullets, ButtonLink, Callout, Caption, Closing, Facts, FileCard, Group,
  Header, Link, NavLink, Paragraph, Route, Routes, Row, Rows, Table, Text, TextField,
  useLocalState, useLocation.
- src/main.tsx: FileRouter.

Plan:
1. Create src/kit/ with: a history-API router (Router, Routes, Route, Link, NavLink, useLocation,
   useNavigate) that reads location.pathname on load, pushes on navigation and listens to popstate;
   FileCard (page shell); useLocalState (localStorage-backed with the viewer-store shape
   {value, setValue, saved:{ready}}); and the presentation components, ported from how they render
   today in the built page (inspect the live DOM at 390 for their classes).
2. Point App.tsx and main.tsx at ./kit and delete the @instinct/files import.
3. Build locally: node + esbuild (or vite) from the workspace box, output to /tmp/site2, with code
   splitting: entry shell, per-subject chapter chunks, exam/cards/glossary chunks, images lazy.
4. Keep the index.html host patch (`configuration.host = location.origin` is no longer needed once the
   kit is ours; the router now reads the real path) and keep 404.html for GitHub Pages.
5. Push /tmp/site2 to the repo, verify a chapter deep link, back/forward, the sign-in card and its
   persistence, header and card at 390/1280, then measure first load on a throttled profile.
6. Also fold in: remove «دنتافيرس» from the loading screen and the <title>/application-name, put
   "Dr Abdullah" (loading screen) and keep the title as the library name without the Arabic brand.

Nothing published from these changes until main/user approve the previews.

## Rebuilding from this repository alone

```
npm install
node build.mjs          # writes ./dist/<stamp>/ plus the pages beside it
```

`build.mjs` takes two optional paths: `DV_SRC` (defaults to the repo root) and `DV_OUT` (defaults to `dist`).
Before esbuild runs it does two generated steps, both from `scripts/split-content.mjs`:

- `splitContent()` writes `src/content/split/<subject>/<chapter>.json` for every chapter, Arabic and English, and the loader map `src/content/chapter-loaders.ts`. That is what lets a chapter route import only its own chapter instead of its whole subject.
- `cardCount()` counts the flashcard decks from the ten glossaries and writes `src/content/card-count.ts`, so the home screen can print the number without loading the glossaries.

Both outputs are generated, so they are not committed. Deleting them and rebuilding reproduces them exactly.
