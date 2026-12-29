# Held content — not shipped

The dental anatomy subject was taken off the site at the student's request (Dec 16, 2026).
Its chapter data and figures live here so it can be restored without rebuilding it from
the lectures. Nothing in this folder is imported by the app; the build carries it as an
inert file and no route, catalogue entry or navigation link points at it.

To bring it back: move `dental-anatomy.json` into `src/content/json/`, move
`dental-figures.ts` back into `src/content/`, restore the import in
`src/content/figures-inline.ts`, the map entry in `src/content/lazy.ts`, the catalogue row
in `src/catalog.ts`, the `subjectChapterLists['dental-anatomy'] = dentalList;` line in
`src/content/generated.ts`, and the route in `src/App.tsx`. All of it is in git history
too (commit before the removal).
