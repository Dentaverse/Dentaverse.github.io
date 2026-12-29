# build/

This folder is the source the site is compiled from. Nothing here is served directly:
`build.mjs` compiles it into the `vm*` folder that the pages point at.

- `src/` — the app source: pages, chapter content (`src/content/*.json`), styles, icons.
  The audio files live in the repo's own `audio/` folder and are not copied here.
- `scripts/` — `split-content.mjs` and `compile-cue.mjs`, used by the build.
- `static/` — static pages and files copied through to the output.
- `build.mjs` — the build itself. It reads `DV_ROOT` (default this folder), writes to
  `DV_OUT`, names the build with `DV_STAMP`, and runs esbuild from `node_modules`.

Publishing is automatic: `.github/workflows/publish.yml` runs on every push that touches
this folder — it builds, runs the content checks in `tools/ci/run_all.py`, and commits the
result to `main` the same way a manual publish does.
