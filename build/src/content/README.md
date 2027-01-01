# Content house rules

## Register

**Bodies are Egyptian colloquial. Captions and figure keys are formal. No piece mixes the two inside one sentence.**

This is measured, not preferred. Counted at generation 327 across every body block and every caption in the ten subject files, per 1,000 characters:

| subject | body: colloquial / formal | captions colloquial |
|---|---|---|
| quality | 8.2 / 0.1 | 0 of 5 |
| anatomy | 6.2 / 0.7 | 6 of 71 |
| physiology | 5.0 / 0.5 | 6 of 40 |
| histology | 4.2 / 0.5 | 23 of 68 |
| biology | 4.0 / 1.1 | 16 of 36 |
| biochemistry | 2.8 / 1.2 | 5 of 40 |
| human rights | 2.6 / 1.1 | 0 of 6 |
| chemistry | 1.0 / 1.3 | 1 of 38 |
| hospital | 0.9 / 2.4 | 1 of 7 |

Nine of ten bodies are colloquial; hospital management is the one formal body. Captions run formal by about four to one (58 colloquial of 311), and they are formal even in chapters whose body is colloquial — human rights ch02 has a colloquial body at 3.3 per 1,000 and two formal captions, zero colloquial.

Markers counted as colloquial: «اللي»، «مش»، «ده/دي»، «حاجة»، «عشان»، «كده»، «لسه»، «برضه»، «بتاع»، and the «بيـ» imperfect prefix. Formal: «الذي/التي»، «ليس»، «هذا/هذه»، «حيث»، «بينما»، «كذلك»، «قد»، «لم».

The rule follows from the numbers: a caption that changes register mid-sentence is wrong in any chapter, and a caption written in the body's dialect is in the minority of its own chapter. If the library ever moves to colloquial captions, it moves all at once, by a measured decision, not one caption at a time.

## Figures

- Every figure carries `source_url`, `credit` and `license`. A figure with no `source_url` carries a `provenance` note saying what was searched and why it could not be established — a labelled hole, never a blank.
- An image that derives from a Commons file gets a derivative statement in the credit, including when labels or letters were added to an originally unlabelled file.
- Images are never compressed or downscaled to fit a check.
- Adding a figure means recording its source size in the same step: run `python3 scripts/figure_size_record.py --record`, which reads the pixel size from the figure's own Commons file page and writes it to `scripts/figure-sizes.json` together with the size the tree accepted. The gate compares every inlined figure against that record and fails the build when a stored copy is shaped differently from its source (a crop, which is how six TEM micrographs lost the strip carrying their scale bar) or smaller than it was accepted at. The gate never fetches anything: the record is refreshed when the figure is added or its `source_url` changes, and a stale record fails the build rather than passing it. A figure the guard flags but the tree keeps goes into `scripts/figure-sizes-allow.json` with a written reason, and leaves that file when the figure is fixed.
- A hash is a worklist, never a verdict: anything the provenance sweep flags at 26 or more is opened by eye before it is replaced.
- Identity is the content, not the name. Every figure in the provenance report carries the sha256 of its inlined bytes, and the baseline carries a `by_sha256` index, so a rename can never read as a missing figure. Two keys with identical bytes are the same picture, which is how a figure with no source can sometimes be given one from its twin — but only after the twin's own link is fetched and answers.
- "different 0 across 249 figures" is a statement about content, not about filenames: 249 figures matching their own source by their own bytes. A count of names that line up would mean nothing.

## Verifying a published change

The tree and the page are two different claims. Check both.

**In the tree**, after a fresh checkout of the published revision: every `url` in a chapter's `figures` array resolves to a key in that subject's `-figures.ts` map, no blob is left unreferenced, the chapter and figure counts match what you expected, and no two figure keys in one chapter share a number.

**On the page**, because the tree can be right while the page is broken: open the published revision and read the bundle it actually serves. The served bundle is the one place that shows what a student gets. It escapes Arabic as `\uXXXX`, so decode before searching for a string, and it carries both the chapter data and the inlined images, so you can confirm every figure reference has a blob behind it. A rename, a moved key, or an image swap can look perfect in source and fail here.

**A note on the sign-up sheet.** A chapter will not render in a browser until a name is entered on the "قبل ما تبدأ" sheet, which is by design. So a browser check of a chapter needs a name typed into it, and if you do not want to put one in, the served-bundle check above is the substitute and is the stronger evidence for anything that is not purely visual. This is not a defect; it is the one thing that stops a stranger opening a chapter without saying who they are.

## A drawn figure ships both languages in the same generation

Text inside a picture is the one thing the block parity check cannot see: it compares the Arabic
mirror with the Arabic body, and a label baked into an SVG is invisible to it. Four drawings sat
in chapters that have an English twin with their labels in Arabic, and an English reader opening
hospital ch04 saw an Arabic diagram under an English caption.

So a figure whose text is inside the image carries two files, `url` and `urlEn`, and the English
reader prefers `urlEn`. A figure with no `urlEn` falls back to `url`, which is what every
photograph and micrograph does. Both files are inlined in `figures-inline.ts`, the English labels
are written in plain English rather than translated from the colloquial Arabic, the Arabic keeps
its own labels and its colloquial foot line, and the English caption for the figure goes into
`figure-captions-en.json` in the same pass.

## Where chapter text is edited, and where it is not

`content/split/` is generated. `build.mjs` runs `scripts/split-content.mjs` before esbuild, and that
script deletes `content/split` and rewrites it from the canonical files every build. An edit made in
`content/split/anatomy/anatomy-ch18.json` is gone after the next build, with no error and no diff to
show for it.

The canonical files are:

- **Arabic**: `content/json/<subject>.json`, a map of chapter id to chapter (`anatomy-ch18`, and so on).
- **English mirror**: `content/en-<subject>.json`, the same ids, with `headingEn`, English `blocks`
  and the `arabic` copy of the same section.

A section added to a chapter goes into both, at the same index, so the two readings stay in step.
If they disagree the English reader and the Arabic reader get different chapters.
