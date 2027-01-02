import * as esbuild from 'esbuild';
import path from 'path';
import fs from 'fs';
import { splitContent, cardCount } from './scripts/split-content.mjs';
import { compileSearch } from './scripts/compile-cue.mjs';

/* The source root and the output root are configurable so the same build runs here and in
   GitHub Actions: DV_ROOT points at this repo's build/ folder, DV_OUT at the output folder. */
const src = process.env.DV_ROOT || '/downloads/dv-live509';
const outRoot = process.env.DV_OUT || '/tmp/site2';
const SITE = 'https://dentaverse.github.io';
/* Every build lands in its own folder and the address points at that folder. A browser that kept
   yesterday's index.html asks for yesterday's folder, which is still there, so an update can never
   leave a returning student on a page whose files were replaced underneath it. */
const stamp = process.env.DV_STAMP || ('v' + Date.now().toString(36));
const out = path.join(outRoot, stamp);
fs.rmSync(outRoot, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

/* The footer's date is the day this build was made, written into the source before esbuild runs,
   so it can never be a hand-typed date that falls behind the build. */
{
  const now = new Date();
  const cairo = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  fs.writeFileSync(path.join(src, 'src/build-stamp.ts'),
    `/* Written by the build at publish time. Do not edit by hand. */\nexport const PUBLISHED_AT = '${cairo}';\n`);
  console.log('published date', cairo);
}

/* One file per chapter before esbuild runs, so a chapter route imports only itself. */
const split = splitContent(path.join(src, 'src'));
const cards = cardCount(path.join(src, 'src'));
const search = compileSearch(src);

/* One card per term. The glossaries were written chapter by chapter, so the same English term can
   arrive twice with two different definitions. They are merged here, at build time, on the English
   key (case and spacing ignored) so the rule holds for every future glossary too: the first row
   keeps its place, the definitions are joined, and the chapters are united. */
{
  const dir = path.join(src, 'src/content');
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('-glossary.json'))) {
    const full = path.join(dir, file);
    const raw = fs.readFileSync(full, 'utf8');
    const rows = JSON.parse(raw);
    if (!Array.isArray(rows)) continue;
    /* One key per term, the way the reviewer asked: lowercase, no hyphens, no spaces, and a plural
       trailing s dropped (so «Buccinators» and «Buccinator» are one card). Digits are kept on
       purpose: «sp² hybridisation» and «sp hybridisation» are different terms, and so are
       «Gram-positive» and «Gram-negative». A word ending in ss/us/is keeps its s. */
    const key = (row) => {
      let k = String(row.en ?? '').toLowerCase().replace(/[\s\-_]+/g, '');
      if (k.length > 4 && k.endsWith('s') && !/(ss|us|is)$/.test(k)) k = k.slice(0, -1);
      return k;
    };
    /* A name that carries the same term with a word added is folded in explicitly. */
    const PAIR = {
      massetermuscle: 'masseter',
      buccinatormuscle: 'buccinator',
      '70s': '70sribosome',
      km: 'michaelisconstantkm',
      /* The same tissue under two names, and the same neuron part under two names. */
      'spongy(cancellous)bone': 'cancellous(spongy)bone',
      'hypodermis(subcutaneous)': 'hypodermis',
      'soma(perikaryon)': 'nervecellbody',
      fungi: 'fungus',
      '5′cap': 'cap',
    };
    const groups = new Map();
    for (const row of rows) {
      const raw = key(row);
      const k = PAIR[raw] ?? raw;
      if (!k) continue;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(row);
    }
    const out = [];
    const seen = new Set();
    for (const row of rows) {
      const rawKey = key(row);
      const k = PAIR[rawKey] ?? rawKey;
      if (!k || !seen.has(k)) {
        if (k) {
          seen.add(k);
          const group = groups.get(k);
          if (group.length > 1) {
            const defs = [...new Set(group.map((r) => String(r.definition ?? '').trim()).filter(Boolean))];
            const defsEn = [...new Set(group.map((r) => String(r.definitionEn ?? '').trim()).filter(Boolean))];
            const chapters = [...new Set(group.flatMap((r) => r.chapters ?? []))].sort((a, b) => a - b);
            if (defs.length) row.definition = defs.join(' ');
            if (defsEn.length) row.definitionEn = defsEn.join(' ');
            if (chapters.length) row.chapters = chapters;
            const names = group.map((r) => String(r.ar ?? '').trim()).filter(Boolean);
            if (names.length) row.ar = names.sort((a, b) => a.length - b.length)[0];
            /* The names the merge folded away stay searchable on the one card. */
            const keepEn = String(row.en ?? '').trim().toLowerCase();
            const syn = [...new Set(group.flatMap((r) => [String(r.en ?? '').trim(), String(r.ar ?? '').trim()])
                .filter((s) => s && s.toLowerCase() !== keepEn && s !== String(row.ar ?? '').trim()))];
            if (syn.length) row.syn = syn;
          }
        }
        out.push(row);
      }
    }
    /* Search synonyms the reviewer named, so a student who types the long name lands on the card:
       «Masseter muscle» finds «Masseter». */
    const SYNONYMS = {
      masseter: ['Masseter muscle', 'muscle of mastication'],
      /* The same constant is written with and without the brackets in the two subjects; searching
         either spelling finds the card in whichever glossary the reader is in. */
      michaelisconstantkm: ['Michaelis constant (Km)'],
      'michaelisconstant(km)': ['Michaelis constant Km'],
    };
    let touched = false;
    for (const row of out) {
      const extra = SYNONYMS[key(row)];
      if (!extra) continue;
      const have = new Set([String(row.en ?? '').trim().toLowerCase(), ...(row.syn ?? []).map((s) => s.toLowerCase())]);
      const add = extra.filter((s) => !have.has(s.toLowerCase()));
      if (add.length) { row.syn = [...(row.syn ?? []), ...add]; touched = true; }
    }
    /* The reviewer's check: a definition that explains a different term. Two signals are reliable
       without a reader: the same definition text under two different terms, and a definition that
       opens by naming another term in the same glossary. Both are printed as a review list. */
    {
      const byText = new Map();
      for (const row of out) {
        const text = String(row.definition ?? '').replace(/\s+/g, ' ').trim();
        if (text.length < 20) continue;
        const list = byText.get(text) ?? [];
        list.push(row);
        byText.set(text, list);
      }
      for (const [, list] of byText) {
        if (list.length < 2) continue;
        const names = list.map((r) => String(r.en ?? '')).filter(Boolean);
        if (new Set(names.map((n) => n.toLowerCase())).size > 1) {
          console.log('DUP-DEFINITION', file, names.join(' = '));
        }
      }
      for (const row of out) {
        const text = String(row.definition ?? '').replace(/\s+/g, ' ').trim();
        if (!text) continue;
        const head = text.slice(0, 48).toLowerCase();
        for (const other of out) {
          if (other === row) continue;
          const en = String(other.en ?? '').trim().toLowerCase();
          if (en.length < 4) continue;
          if (head.startsWith(en + ' ') || head.startsWith(en + ':')) {
            console.log('DEFINITION-NAMES-OTHER', file, String(row.en ?? ''), '->', String(other.en ?? ''));
            break;
          }
        }
      }
    }
    if (out.length !== rows.length) {
      fs.writeFileSync(full, JSON.stringify(out, null, 1) + '\n');
      console.log('glossary', file, rows.length, '->', out.length);
    } else if (touched) {
      fs.writeFileSync(full, JSON.stringify(out, null, 1) + '\n');
      console.log('glossary synonyms', file);
    }
  }
}
/* The glossary hub shows how many terms each subject carries. The number is counted here, from the
   files themselves, so it can never drift from the glossary it describes. */
{
  const dir = path.join(src, 'src/content');
  const counts = {};
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('-glossary.json'))) {
    const key = file.replace('-glossary.json', '');
    try {
      const rows = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      counts[key] = Array.isArray(rows) ? rows.filter((row) => String(row.definition ?? '').trim().length > 0).length : 0;
    } catch { counts[key] = 0; }
  }
  fs.writeFileSync(path.join(src, 'src/content/glossary-counts.ts'),
    '/* Written by the build from the glossary files: how many defined terms each subject carries. */\n'
    + 'export const glossaryCounts: Record<string, number> = ' + JSON.stringify(counts, null, 4) + ';\n');
  console.log('glossary counts', Object.keys(counts).length, 'subjects');
}

console.log('split', split.chapters, 'chapters', split.english, 'english; cards', cards);
console.log('cue search', search.terms, 'terms in', search.chapters, 'chapters,', search.unmatched, 'with no section');

/* The app only needs path and title for an in-app navigation; the descriptions are the build's.
   Written before the bundle so the bundle never carries every description. */
/* The chapter page only asks «has this chapter a rescue page?», so the ids travel alone and the
   pages themselves stay in a chunk that loads when a rescue page is opened. */
/* The chapter list marks a chapter as «explained» when its text exists. That question is answered
   from the ids alone, so the text itself can stay out of the bundle until a chapter opens. */
{
  const chapterSrc = fs.readFileSync(path.join(src, 'src/chapter.ts'), 'utf8');
  const block = chapterSrc.slice(chapterSrc.indexOf('export const chaptersContent'));
  const ids = [...block.matchAll(/^\s{4}([A-Za-z][A-Za-z0-9_]*),?$/gm)].map((m) => m[1]);
  fs.writeFileSync(path.join(src, 'src/content/chapter-ids.json'), JSON.stringify(ids));
  console.log('chapter ids', ids.length);
}

/* The footer prints how many links the sources page draws. That number is counted here so the
   table itself can load with the sources page instead of with every page. */
{
  const idx = JSON.parse(fs.readFileSync(path.join(src, 'src/content/sources-index.json'), 'utf8'));
  const links = idx.reduce((total, chapter) => total + chapter.sources.filter((s) => /^https?:/i.test(s.url || '')).length, 0);
  /* One number, the one the page draws: a source cited by three chapters is one source, keyed by its
     link or, when a printed reference has none, by its title, counted once per subject. */
  const seen = new Map();
  for (const chapter of idx) {
    const key = chapter.subjectAr || '';
    const bucket = seen.get(key) || new Set();
    for (const source of chapter.sources) {
      const id = (source.url || '').trim() || (source.title || '').trim();
      if (id) bucket.add(id);
    }
    seen.set(key, bucket);
  }
  const entries = [...seen.values()].reduce((total, bucket) => total + bucket.size, 0);
  fs.writeFileSync(path.join(src, 'src/content/sources-count.json'), JSON.stringify({ sources: entries, links }));
  console.log('sources', entries, 'links', links);
}

/* The library's headline numbers are counted here, from the catalog and the chapter files, so the
   footer, the subject pages and the sources page can never disagree and a subject that leaves the
   library takes its chapters out of the count with it. */
{
  const catalogSrc = fs.readFileSync(path.join(src, 'src/catalog.ts'), 'utf8');
  const subjects = [...catalogSrc.matchAll(/\{ key: '[^']+', en: [^\n]*?chapters: (\d+)/g)];
  const chapters = subjects.reduce((total, m) => total + Number(m[1]), 0);
  const jsonDir = path.join(src, 'src/content/json');
  let figures = 0;
  for (const file of fs.readdirSync(jsonDir).filter((f) => f.endsWith('.json'))) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(jsonDir, file), 'utf8'));
      for (const chapter of Object.values(data)) figures += (chapter?.figures ?? []).length;
    } catch { /* a file that does not parse is reported by the build that reads it properly */ }
  }
  const counts = JSON.parse(fs.readFileSync(path.join(src, 'src/content/sources-count.json'), 'utf8'));
  /* Practice questions, counted once each: a question that sits in a chapter's own quiz and again in
     the subject's bank is one question, so the home page can print the real total and not a sum of
     two lists that overlap. Keyed on the stem with punctuation and case folded away. */
  const fold = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const stems = new Set();
  let terms = 0;
  for (const file of fs.readdirSync(jsonDir).filter((f) => f.endsWith('.json'))) {
    const key = file.replace(/\.json$/, '');
    try {
      const data = JSON.parse(fs.readFileSync(path.join(jsonDir, file), 'utf8'));
      for (const chapter of Object.values(data)) {
        for (const q of (chapter?.quiz ?? [])) stems.add(fold(q?.qEn || q?.q));
        for (const q of (chapter?.essays ?? [])) stems.add(fold(q?.qEn || q?.q));
        terms += (chapter?.terms ?? []).length;
      }
      const bankFile = path.join(src, 'src/content', `${key}-question-bank.json`);
      if (fs.existsSync(bankFile)) {
        const bank = JSON.parse(fs.readFileSync(bankFile, 'utf8'));
        for (const chapter of Object.values(bank)) {
          for (const q of (chapter?.mcq ?? [])) stems.add(fold(q?.stemEn || q?.stem));
          for (const q of (chapter?.essays ?? [])) stems.add(fold(q?.qEn || q?.q));
        }
      }
    } catch { /* a file that does not parse is reported by the build that reads it properly */ }
  }
  stems.delete('');
  const questions = stems.size;
  const stats = { subjects: subjects.length, chapters, sources: counts.sources, figures, questions, terms };
  fs.writeFileSync(path.join(src, 'src/content/stats.json'), JSON.stringify(stats));
  console.log('library stats', JSON.stringify(stats));
}

{
  const rescueSrc = fs.readFileSync(path.join(src, 'src/rescue.ts'), 'utf8');
  const ids = [...rescueSrc.matchAll(/"id": "([^"]+)"/g)].map((m) => m[1]);
  fs.writeFileSync(path.join(src, 'src/content/rescue-ids.json'), JSON.stringify(ids));
  console.log('rescue ids', ids.length);
}

{
  const routeList = JSON.parse(fs.readFileSync(path.join(src, 'src/content/routes.json'), 'utf8'));
  fs.writeFileSync(path.join(src, 'src/content/route-titles.json'),
    JSON.stringify(routeList.map((route) => [route.path, route.title])));
}

/* The dashboard lists a student's mistakes, but it must not carry 1458 questions. One static file
   per subject holds only what a row shows, keyed by the question id the answers are stored under. */
{
  const questionIds = JSON.parse(fs.readFileSync(path.join(src, 'src/content/quiz-ids.json'), 'utf8'));
  const contentDir = path.join(src, 'src/content/json');
  const mistakesDir = path.join(outRoot, 'mistakes');
  fs.mkdirSync(mistakesDir, { recursive: true });
  let rows = 0;
  for (const file of fs.readdirSync(contentDir).filter((name) => name.endsWith('.json'))) {
    const subject = file.replace(/\.json$/, '');
    const chapters = JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf8'));
    const out = [];
    for (const [chapterId, chapter] of Object.entries(chapters)) {
      const ids = questionIds[chapterId] || [];
      (chapter.quiz || []).forEach((item, position) => {
        const id = ids[position];
        if (!id) return;
        out.push({
          id, pos: position, ch: chapterId,
          chAr: chapter.titleAr || chapterId, chEn: chapter.titleEn || chapter.titleAr || chapterId,
          section: typeof item.section === 'number' ? item.section : null,
          q: item.q, qEn: item.qEn || '', options: item.options, optionsEn: item.optionsEn || [],
          answer: item.answer, why: item.why || '', whyEn: item.whyEn || '',
        });
      });
    }
    fs.writeFileSync(path.join(mistakesDir, subject + '.json'), JSON.stringify(out));
    rows += out.length;
  }
  console.log('mistakes rows', rows);
}

const result = await esbuild.build({
  entryPoints: [path.join(src, 'src/main.tsx')],
  bundle: true,
  outdir: out,
  splitting: true,
  format: 'esm',
  minify: true,
  sourcemap: false,
  target: ['es2020'],
  jsx: 'automatic',
  loader: { '.png': 'file', '.jpg': 'file', '.jpeg': 'file', '.webp': 'file', '.woff2': 'file', '.woff': 'file', '.ttf': 'file', '.otf': 'file', '.svg': 'file' },
  assetNames: 'assets/[name]-[hash]',
  chunkNames: 'chunks/[name]-[hash]',
  entryNames: '[name]',
  define: { 'process.env.NODE_ENV': '"production"' },
  publicPath: `/${stamp}/`,
  nodePaths: [process.env.DV_NODE_PATH || path.join(src, 'node_modules')],
  logLevel: 'warning',
  metafile: true,
});


/* One font is preloaded, not two. The Arabic face (Cairo) is what the first screen draws with, and
   preloading it keeps the title from swapping late. The Latin face (IBM Plex Sans Arabic) is 43 KB
   and is fetched when the stylesheet asks for it; font-display: swap means the reader sees the
   fallback briefly rather than nothing, and the first screen no longer pays for a font it does not
   draw with. */
{
  const assets = fs.readdirSync(path.join(out, 'assets'));
  const wanted = assets.filter((f) => /\.woff2?$/.test(f) && /^(cairo|plexar)/.test(f));
  const pick = [];
  for (const f of wanted) {
    if (f.startsWith('cairo') && !pick.some((x) => x.startsWith('cairo'))) pick.push(f);
  }
  FONT_PRELOAD = pick.map((f) => `<link rel="preload" as="font" type="font/${f.endsWith('.woff2') ? 'woff2' : 'woff'}" href="/${stamp}/assets/${f}" crossorigin>`).join('\n');
  console.log('font preload', pick.join(' '));
}

try { fs.writeFileSync("/tmp/metafile.json", JSON.stringify(result.metafile)); } catch {}

/* ---- the offline set, per year ---------------------------------------------------
   A student who installs the app should be able to read the whole year with the network off,
   not only the chapters they happened to open. The bundler's metafile says which output file
   came from which source, so the text of a year can be named exactly: chapter bodies, the
   glossaries, the question banks, the night sheets and the search index. Figures and photos are
   deliberately left out — they are the weight, and they stay on demand. */
{
  const SUBJECT_YEAR = { histology: 1, anatomy: 1, physiology: 1, biology: 1, biochemistry: 1,
    'hospital-management': 1, 'human-rights': 1, 'quality-in-dentistry': 1, english: 1 };
  const years = {};
  for (const [file, info] of Object.entries(result.metafile.outputs)) {
    if (!file.endsWith('.js')) continue;
    const inputs = Object.keys(info.inputs || {});
    const subjects = new Set();
    let text = false;
    for (const input of inputs) {
      const m = input.match(/content\/json\/([a-z-]+)\.json$/);
      if (m && SUBJECT_YEAR[m[1]]) { subjects.add(SUBJECT_YEAR[m[1]]); text = true; }
      if (/content\/([a-z-]+)-(glossary|question-bank|night-sheets)\.json$/.test(input)) { text = true; subjects.add(1); }
      if (/chapterSearch|sources-index|cue-search|cue-cases/.test(input)) { text = true; subjects.add(1); }
      if (/content\/fig\//.test(input)) text = false;
    }
    if (!text || subjects.size === 0) continue;
    const norm = file.split(path.sep).join('/');
    const at = norm.indexOf('/' + stamp + '/');
    const url = at >= 0 ? norm.slice(at) : '/' + stamp + '/' + path.basename(file);
    for (const year of subjects) {
      years[year] = years[year] || [];
      if (!years[year].includes(url)) years[year].push(url);
    }
  }
  const sizes = {};
  for (const [year, urls] of Object.entries(years)) {
    sizes[year] = urls.reduce((total, url) => {
      try { return total + fs.statSync(path.join(outRoot, url)).size; } catch { return total; }
    }, 0);
  }
  fs.writeFileSync(path.join(outRoot, 'precache.json'), JSON.stringify({ stamp, years, sizes }, null, 1));
  console.log('precache years', Object.keys(years).map((y) => y + ':' + years[y].length + ' files ' + Math.round(sizes[y] / 1024) + 'KB').join(' '));
}

/* Filled once the bundle is written: the fonts the first screen needs. */
var FONT_PRELOAD;

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* One document per route: GitHub Pages answers /histology/histology-ch02 with that folder's
   index.html and a real 200, so a shared link carries its own title and preview instead of a 404. */
/* His name rides on every page title, so a link sent on WhatsApp shows whose library it is.
   The library name stays on the page; the title carries the author. */
const AUTHOR = 'Dr. Abdullah El-Sebaey';
const withAuthor = (title) => {
  const base = String(title).replace(/\s*—\s*Dentaverse Library\s*$/, '').replace(/\s*—\s*Dr\. Abdullah El-Sebaey\s*$/, '').trim();
  return `${base} — ${AUTHOR}`;
};
/* Privacy decision 2026-12-31: ordinary aggregate statistics only (Google Tag Manager).
   Microsoft Clarity session recording is removed and must not be re-added. */
const TRACKING = `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TJ7SX52N"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());</script>`;

/* The nine subject pages are read in English by default: the subject name, the title and the
   description are English, and the Arabic comes back with the translation button. The shell stays
   right-to-left as it always was; the page's own content sets its direction. */
const EN_SUBJECT_ROOTS = new Set(['/anatomy', '/histology', '/physiology', '/biology', '/biochemistry', '/hospital-management', '/human-rights', '/quality-in-dentistry', '/english']);
const langFor = (routePath) => (EN_SUBJECT_ROOTS.has(routePath) ? { lang: 'en' } : {});
/* The first screen a reader sees is the library itself, in the served HTML, styled inline so it
   needs no stylesheet and no script to draw. On a slow phone the bundle takes seconds; a loading
   word for seven seconds loses the reader, a real header and title for one second does not.
   React replaces this node as soon as it mounts. */
const bootScreen = (options = {}) => {
  const ar = (options.lang || 'ar') === 'ar';
  const title = options.bootTitle || (ar ? 'مكتبة دنتافيرس' : 'Dentaverse Library');
  const sub = options.bootSub || (ar ? 'كتب وملخصات لطلبة طب الأسنان' : 'Books and summaries for dental students');
  const cta = ar ? 'ابدأ المذاكرة' : 'Start studying';
  return `<div style="min-height:100vh;background:#fdfcf8;color:#14130f;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:${ar ? 'rtl' : 'ltr'}">
<div style="background:#0b3b57;color:#fff;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px">
<span style="font-weight:700;font-size:15px">${esc(title)}</span>
<span style="font-size:12px;opacity:.85">Dr. Abdullah El-Sebaey</span>
</div>
<div style="padding:28px 18px;max-width:640px;margin:0 auto">
<h1 style="margin:0 0 10px;font-size:26px;line-height:1.35;font-weight:800">${esc(title)}</h1>
<p style="margin:0 0 18px;font-size:15px;line-height:1.8;color:#4a5a66">${esc(sub)}</p>
<span style="display:inline-block;background:#0b3b57;color:#fff;border-radius:10px;padding:12px 20px;font-weight:700;font-size:15px">${cta}</span>
</div></div>`;
};

const page = (title, description, url, options = {}) => `<!doctype html>
<html lang="${options.lang || 'ar'}" dir="${options.dir || 'rtl'}"${options.htmlClass ? ` class="${options.htmlClass}"` : ''}>
<head>
<meta charset="utf-8">${TRACKING}
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#0b3b57">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0b1622">
<meta name="color-scheme" content="light dark">
<script>try{var t=localStorage.getItem("dv-theme");document.documentElement.setAttribute("data-theme",t==="dark"||t==="light"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"))}catch(e){}</script>
<title>${esc(withAuthor(title))}</title>
<meta name="description" content="${esc(description)}">
<meta name="application-name" content="Dentaverse Library — Dr. Abdullah El-Sebaey">
<link rel="canonical" href="${esc(url)}">
${options.robots ? `<meta name="robots" content="${options.robots}">\n` : (options.noindex ? '<meta name="robots" content="noindex,follow">\n' : '')}
<meta property="og:title" content="${esc(withAuthor(title))}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Dr. Abdullah El-Sebaey">
<meta property="og:locale" content="ar_EG">
<meta property="og:image" content="${SITE}/icons/icon-512.png">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta property="og:image:alt" content="Dentaverse Library — Dr. Abdullah El-Sebaey">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/icons/icon-512.png">
${options.jsonLd ? `<script type="application/ld+json">${JSON.stringify(options.jsonLd)}</script>` : ''}
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png">
<link rel="icon" type="image/png" sizes="48x48" href="/icons/favicon-48.png">
<link rel="icon" type="image/png" sizes="96x96" href="/icons/favicon-96.png">
<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/${stamp}/main.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="/${stamp}/main.css"></noscript>
${FONT_PRELOAD}</head>
<body>
<div id="root">${bootScreen({ ...options, bootTitle: title })}</div>
<script>
/* A deep link arrives as /?dv=<path>; put the real path back before the app boots. */
(function () {
  try {
    var m = location.search.match(/[?&]dv=([^&]*)/);
    if (!m) return;
    var path = decodeURIComponent(m[1]);
    if (path && path.charAt(0) === '/') history.replaceState(history.state, '', path);
  } catch (e) {}
})();
</script>
<script>
/* A file that fails to load leaves a blank page and no way out. This puts a real message and a
   retry on the screen instead, and keeps the failure visible in the title for a quick check. */
var dvShowLoadFailure = function () {
  try {
    var root = document.getElementById("root");
    if (root && !root.textContent.trim()) {
      root.innerHTML = '<div style="font-family:system-ui;direction:rtl;padding:40px 20px;text-align:center">' +
        '<p style="font-size:17px;margin:0 0 10px">الصفحة ما نزلتش كاملة.</p>' +
        '<p style="color:#666;font-size:14px;margin:0 0 18px">غالبًا النت قطع في النص. جرّب تاني.</p>' +
        '<button onclick="location.reload()" style="font:inherit;padding:10px 22px;border-radius:999px;border:1px solid #0b3b57;background:#0b3b57;color:#fff">إعادة المحاولة</button></div>';
    }
  } catch (err) {}
};
/* Only a failed script or stylesheet, or a root still empty after twelve seconds, is a load
   failure: a single missing image must not replace the whole page with an error. */
window.addEventListener("error", function (e) {
  var t = e && e.target;
  if (t && (t.tagName === "SCRIPT" || t.tagName === "LINK")) dvShowLoadFailure();
}, true);
setTimeout(dvShowLoadFailure, 12000);
window.addEventListener("unhandledrejection", function (e) { try { console.warn("unhandled", e.reason); } catch (err) {} });
</script>
<script type="module" src="/${stamp}/main.js"></script>
<script>
/* Keep the shell on the device: a second visit or a lost signal opens the library instead of a
   blank page. Hashed files never change, so they are served from the cache; a page request
   goes to the network first and only falls back to the cache when the network is gone. */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    var reloading = false;
    navigator.serviceWorker.register('/sw.js').then(function (reg) {
      try { reg.update(); } catch (e) {}
      /* A page left open still notices a new build within a minute. */
      setInterval(function () { try { reg.update(); } catch (e) {} }, 60000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { try { reg.update(); } catch (e) {} } });
      if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      reg.addEventListener('updatefound', function () {
        var next = reg.installing;
        if (!next) return;
        next.addEventListener('statechange', function () {
          if (next.state === 'installed' && navigator.serviceWorker.controller) {
            next.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });
    }).catch(function () {});
    /* A new build took over: reload once so the page in front of him is the new one. The
       counter stops a reload loop if a browser keeps re-registering. */
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) return;
      reloading = true;
      var n = 0;
      try { n = Number(sessionStorage.getItem('dv-sw-reload') || '0'); } catch (e) {}
      if (n >= 2) return;
      try { sessionStorage.setItem('dv-sw-reload', String(n + 1)); } catch (e) {}
      window.location.reload();
    });
    /* Once the page has been open for a while, the counter resets. */
    setTimeout(function () { try { sessionStorage.removeItem('dv-sw-reload'); } catch (e) {} }, 12000);
    /* Ask the worker to hold this year's reading, now and whenever the year changes. */
    window.addEventListener('dv-year', function (event) {
      var year = (event && event.detail) || 1;
      var send = function () {
        if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: 'PRECACHE_YEAR', year: year });
      };
      if (navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(send); else send();
    });
  });
}
</script>
<script>
/* These three do not draw anything: the visitor counter, the interface patches and the analytics
   tag. They used to be requested alongside the bundle; now they arrive after the page is up, so
   the first screen is not waiting on them. */
window.addEventListener('load', function () {
  var later = ['/visitor.js?v=10', '/ux-patch.js?v=2', '/${stamp}/analytics.js'];
  var i = 0;
  var next = function () {
    if (i >= later.length) return;
    var s = document.createElement('script');
    s.src = later[i++];
    s.defer = true;
    s.onload = next; s.onerror = next;
    document.body.appendChild(s);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(next, { timeout: 2000 }); else setTimeout(next, 300);
});
</script>
</body>
</html>
`;

const routes = JSON.parse(fs.readFileSync(path.join(src, 'src/content/routes.json'), 'utf8'));

/* Structured data, built from the same titles the page itself carries: a chapter is a
   LearningResource inside its subject's Course, a subject page is the Course, and a question
   bank is an FAQPage whose answers are that bank's own first questions. */
const cleanTitle = (value) => String(value).replace(/\s*—\s*Dentaverse Library\s*$/, '').trim();
const subjectOfPath = (pathname) => {
  const key = (pathname.match(/^\/([a-z-]+)/) || [])[1] || '';
  const subject = routes.find((r) => r.path === '/' + key);
  return { key, name: subject ? cleanTitle(subject.title) : '' };
};
const faqFor = (key) => {
  if (!key) return null;
  const file = path.join(src, 'src/content', key + '-question-bank.json');
  if (!fs.existsSync(file)) return null;
  let bank;
  try { bank = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
  const questions = [];
  for (const chapter of Object.values(bank)) {
    for (const q of chapter?.mcq ?? []) {
      const name = String(q.stemEn || q.stem || '').trim();
      const answer = String(q.answer_text || (q.options ?? [])[q.answer_index] || '').trim();
      if (!name || !answer) continue;
      const why = String(q.explanation || '').trim();
      questions.push({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text: why ? `${answer} — ${why}` : answer },
      });
      if (questions.length >= 12) break;
    }
    if (questions.length >= 12) break;
  }
  if (!questions.length) return null;
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: questions };
};
const jsonLdFor = (route, url) => {
  const { key, name } = subjectOfPath(route.path);
  const title = cleanTitle(route.title);
  if (/^\/[a-z-]+\/[a-z0-9-]*ch\d+$/.test(route.path)) {
    return {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: title,
      description: route.description,
      inLanguage: 'ar',
      learningResourceType: 'شرح شابتر',
      educationalLevel: 'جامعي — سنة أولى طب أسنان',
      isPartOf: { '@type': 'Course', name: name || 'Dentaverse Library', url: `${SITE}/${key}/` },
      author: { '@type': 'Person', name: AUTHOR },
      publisher: { '@type': 'Organization', name: 'Dentaverse Library' },
      url,
    };
  }
  if (/^\/[a-z-]+\/bank$/.test(route.path)) {
    const faq = faqFor(key);
    return faq ? { ...faq, name: `${title} — ${name}`.trim(), url, inLanguage: 'ar' } : null;
  }
  if (/^\/[a-z-]+$/.test(route.path) && name) {
    return {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name,
      description: route.description,
      inLanguage: 'ar',
      provider: { '@type': 'Organization', name: 'Dentaverse Library', sameAs: SITE + '/' },
      author: { '@type': 'Person', name: AUTHOR },
      url,
    };
  }
  return null;
};
fs.writeFileSync(path.join(outRoot, 'index.html'), page('Dentaverse Library — Dr. Abdullah El-Sebaey', routes[0].description, SITE + '/', { jsonLd: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Dentaverse Library', alternateName: 'مكتبة دنتافيرس', url: SITE + '/', inLanguage: 'ar', author: { '@type': 'Person', name: AUTHOR } } }));
/* Reader tools, not pages: a crawler that lands on one sees an empty shell, and an empty shell in an
   index is worse than a page that is not there. They stay reachable and say what they are (noindex,
   follow), but they are not advertised in the sitemap. */
const APP_ONLY = /^\/(grades|progress|homework|today|cards|dashboard)(\/|$)/;
for (const route of routes) {
  if (route.path === '/') continue;
  const dir = path.join(outRoot, route.path.replace(/^\//, ''));
  fs.mkdirSync(dir, { recursive: true });
  /* «quality» is an old alias that now redirects; its canonical address is the subject's real one,
     and it stays out of the sitemap so a search engine only ever sees one URL per chapter. */
  const canonical = route.path.replace(/^\/quality(?=\/|$)/, '/quality-in-dentistry');
  /* A print view is the same chapter on paper: its canonical address is the chapter page itself,
     and it stays out of the index, so a search engine only ever sees one page per chapter. */
  const isPrint = route.path.startsWith('/print/');
  const canonicalPath = isPrint ? canonical.replace(/^\/print\//, '/') : canonical;
  /* The pages are served at the slashed address, so the canonical is the slashed address too: it
     must never point at a URL that only answers with a 301. */
  const canonicalUrl = SITE + (canonicalPath === '/' ? '/' : canonicalPath + '/');
  /* The short «quality» address is an alias, not a second copy of the chapter: it answers with a
     one-line redirect to the subject's real address, so an old link still lands on the page while
     the site keeps one canonical URL per chapter. */
  const hopPage = (target) => '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + route.title + '</title><meta http-equiv="refresh" content="0;url=' + target + '"><link rel="canonical" href="' + target + '"><meta name="robots" content="noindex"></head><body><a href="' + target + '">' + route.title + '</a></body></html>';
  /* The print view of a quality chapter also has an alias (/print/quality/...). The real page lives
     at the subject's own key; the alias answers with the same one-line redirect the chapter alias
     uses, instead of a second full copy whose canonical pointed back at the alias address. */
  if (route.path.startsWith('/print/quality/')) {
    const realPath = route.path.replace('/print/quality/', '/print/quality-in-dentistry/');
    const realDir = path.join(outRoot, realPath.replace(/^\//, ''));
    fs.mkdirSync(realDir, { recursive: true });
    const realUrl = SITE + realPath.replace(/^\/print\//, '/') + '/';
    fs.writeFileSync(path.join(realDir, 'index.html'), page(route.title, route.description, realUrl, { noindex: true, jsonLd: jsonLdFor({ ...route, path: realPath.replace(/^\/print\//, '/') }, realUrl) }));
    fs.writeFileSync(path.join(outRoot, realPath.replace(/^\//, '') + '.html'), page(route.title, route.description, realUrl, { noindex: true, jsonLd: jsonLdFor({ ...route, path: realPath.replace(/^\/print\//, '/') }, realUrl) }));
    const hop = hopPage(SITE + realPath + '/');
    fs.writeFileSync(path.join(dir, 'index.html'), hop);
    fs.writeFileSync(path.join(outRoot, route.path.replace(/^\//, '') + '.html'), hop);
    continue;
  }
  if (/^\/quality(\/|$)/.test(route.path) && route.path !== '/quality-in-dentistry') {
    const target = SITE + canonicalPath + '/';
    fs.writeFileSync(path.join(dir, 'index.html'), hopPage(target));
    continue;
  }
  /* The design sample is not approved yet, so it is noindex, nofollow until the owner accepts the
     design: a search engine must not index an unapproved design under his name. */
  const sampleRobots = /^\/sample(\/|$)/.test(route.path) ? { robots: 'noindex, nofollow' }
    : (APP_ONLY.test(route.path) ? { robots: 'noindex, follow' } : {});
  /* A chapter's reader mode is a class on <html> that changes the layout - the nav goes, the sheet's
     padding goes, the section bar sticks. The app added it on mount, which moved everything on the
     page after the reader was already looking at it (the single largest layout shift measured on
     /anatomy/anatomy-ch01: value 1.0). Written here, it is there before the first paint. */
  const chapterHtmlClass = !isPrint && /-[a-z-]*ch\d+$/.test(route.path) ? 'dv-reel-mode' : '';
  fs.writeFileSync(path.join(dir, 'index.html'), page(route.title, route.description, canonicalUrl, { ...langFor(route.path), ...sampleRobots, noindex: isPrint, jsonLd: jsonLdFor(route, canonicalUrl), htmlClass: chapterHtmlClass }));
  /* The print views are linked without a trailing slash, and a folder answered that address with a
     301 to the slashed one. A sibling document serves it as it was written, so the saved-PDF link
     answers 200 in one hop. */
  if (route.path.startsWith('/print/') || route.path === '/exam/papers') {
    fs.writeFileSync(path.join(outRoot, route.path.replace(/^\//, '') + '.html'), page(route.title, route.description, canonicalUrl, { ...langFor(route.path), ...sampleRobots, noindex: isPrint, jsonLd: jsonLdFor(route, canonicalUrl) }));
  }
}

/* The chemistry section is gone on the owner's decision, and it is gone for good: its old
   addresses are not redirected anywhere, they simply answer 404 like any address that never
   existed. Nothing in the build writes a /chemistry page. */
/* A rename leaves every old address dead, so the new one has to be discoverable: a sitemap of
   every route the build wrote, and a robots file that points at it. */
const buildDate = new Date().toISOString().slice(0, 10);
/* A lastmod of the build date told a search engine that all 263 pages changed every time anything
   shipped, which is not true and is the one thing a crawler penalises. Each page carries the date
   its own source last changed: a subject's pages the day that subject's content file last changed,
   the book shelf the day the book data changed, everything else the day the app last changed.
   The dates come from build/src/content/sitemap-dates.json, written from git history (the CI
   checkout is one commit deep, so it cannot read history itself) and refreshed when content moves. */
const sitemapDates = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(src, 'src/content/sitemap-dates.json'), 'utf8')); }
  catch { return null; }
})();
const lastmodFor = (routePath) => {
  if (!sitemapDates) return buildDate;
  const first = routePath.split('/').filter(Boolean)[0] || '';
  if (first === 'books' || first === 'glossary') return sitemapDates.books || buildDate;
  const subject = sitemapDates.subjects && sitemapDates.subjects[first];
  if (subject) return subject;
  return sitemapDates.app || buildDate;
};
const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
  /* Print views and the «quality» alias stay out of the sitemap: each chapter has one address
     that a search engine should see, and the print view points at it. */
  .concat(routes.filter((route) => !/^\/quality(\/|$)/.test(route.path) && !route.path.startsWith('/print/') && !/^\/sample(\/|$)/.test(route.path) && !APP_ONLY.test(route.path)).map((route) => `  <url><loc>${SITE}${route.path === '/' ? '/' : route.path + '/'}</loc><lastmod>${lastmodFor(route.path)}</lastmod></url>`))
  /* The public static pages are not routes, so they were missing from the sitemap even though
     the site links to them and none of them asks to stay out of the index. */
  .concat(['/apk/'].map((path) => `  <url><loc>${SITE}${path}</loc><lastmod>${buildDate}</lastmod></url>`))
  .concat(['</urlset>', ''])
  .join('\n');
fs.writeFileSync(path.join(outRoot, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(outRoot, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

/* The same document answers an address the site does not have, so a typo lands on the library
   instead of a host error page. */
const chapterRouteCount = new Set(routes.map((route) => (route.path.match(/([a-z-]+-ch\d+)$/) || [])[1]).filter(Boolean)).size;
/* The owner's 404 from 2026-12-27: an address the site does not have never shows a 404 page.
   The deleted chemistry section and anything unrecognised go quietly home, while the app-only
   routes are left for the app to render. The script is kept in src/pwa/404-redirect.js so a
   rebuild re-applies it from source, and every asset path below is the build being published. */
{
  const redirectScript = fs.readFileSync(src + '/src/pwa/404-redirect.js', 'utf8').trim();
  const homeFallback = '<div id="root"></div>'
    + '<style>#root:not(:empty)~#dv-home-fallback{display:none}</style>'
    + '<div id="dv-home-fallback" style="font-family:system-ui;direction:rtl;padding:40px 20px;text-align:center">'
    + '<p style="font-size:17px;margin:0 0 14px">بنودّيك للرئيسية…</p>'
    + '<p style="margin:0"><a href="/" style="display:inline-block;padding:12px 22px;border-radius:12px;background:#0b3b57;color:#fff;text-decoration:none;font-size:15px">الرئيسية</a></p></div>';
  let notFound = page('Dentaverse Library', `المكتبة فيها ${chapterRouteCount} شابتر لطلاب طب الأسنان.`, SITE + '/');
  notFound = notFound.replace('<meta charset="utf-8">' + TRACKING,
    '<meta charset="utf-8">' + '<script>\n' + redirectScript + '\n</script>'
    + '<noscript><meta http-equiv="refresh" content="0;url=/"></noscript>' + TRACKING);
  notFound = notFound.replace('<div id="root"></div>', homeFallback);
  notFound = notFound.replace('<meta name="twitter:title" content="Dentaverse Library">',
    '<meta name="twitter:title" content="Dentaverse Library — Dr. Abdullah El-Sebaey">');
  fs.writeFileSync(path.join(outRoot, '404.html'), notFound);
}

const manifestJson = JSON.stringify({
  name: 'Dentaverse Library — Dr. Abdullah El-Sebaey',
  short_name: 'Dentaverse',
  id: '/',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#f6f4ef',
  theme_color: '#0b3b57',
  lang: 'ar',
  dir: 'rtl',
  description: 'مكتبة تعليمية لسنة أولى طب أسنان: شباتر مشروحة بالإنجليزي مع ترجمة عربية، مصطلحات، أسئلة وامتحانات.',
  categories: ['education', 'medical'],
  shortcuts: [
    { name: 'محاكي الامتحان', url: '/exam', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
    { name: 'كروت المراجعة', url: '/cards', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
    { name: 'المسرد', url: '/glossary', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
  ],
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2);
/* One manifest, two addresses: the link tag names /manifest.webmanifest, and a reader (or a tool)
   that asks for /manifest.json out of habit gets the same file instead of a 404. */
fs.writeFileSync(path.join(outRoot, 'manifest.webmanifest'), manifestJson);
fs.writeFileSync(path.join(outRoot, 'manifest.json'), manifestJson);

/* The home-screen icons are copied beside the build, at a stable path the manifest can name. */
/* The spoken summaries are served as plain files: they are never part of the offline set, so a
   reader who never presses play never downloads them. */
{
  const from = src + '/src/audio';
  const to = outRoot + '/audio';
  const walk = (src, dest) => {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      const s = path.join(src, entry.name);
      const d = path.join(dest, entry.name);
      if (entry.isDirectory()) walk(s, d); else fs.copyFileSync(s, d);
    }
  };
  walk(from, to);
}

fs.copyFileSync(src + '/src/pwa/visitor.js', outRoot + '/visitor.js');
/* The UX patch layer (theme, bookmarks, back-to-subject, keyboard shortcuts) runs beside the
   bundle instead of inside it, so a rebuild can never lose it. */
fs.copyFileSync(src + '/src/pwa/ux-patch.js', outRoot + '/ux-patch.js');
/* Files that are not pages but belong to the published site: the «تحت الإنشاء» sheets, the
   Android package and its version file, the checks and the tests, the Search Console proof, and
   the analytics script (which lives inside the build tree, so its address carries the stamp). */
const STATIC = src + '/static';
if (fs.existsSync(STATIC)) {
  for (const entry of fs.readdirSync(STATIC)) {
    const from = path.join(STATIC, entry);
    if (entry === 'analytics.js') continue;
    fs.cpSync(from, path.join(outRoot, entry), { recursive: true });
  }
  fs.copyFileSync(path.join(STATIC, 'analytics.js'), path.join(outRoot, stamp, 'analytics.js'));
  /* The static pages (the «coming soon» ones) were written against whichever build tree was live
     when they were made, and the old tree is deleted on every publish, which left them with no
     stylesheet and no script. Their asset paths are pointed at the build being published now. */
  const fixAssets = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { fixAssets(full); continue; }
      if (!entry.name.endsWith('.html')) continue;
      const before = fs.readFileSync(full, 'utf8');
      const after = before
        .replace(/\/(?:vm[a-z0-9]+)\/(main\.(?:css|js))/g, '/' + stamp + '/$1')
        .replace(/__BUILD_STAMP__/g, stamp);
      if (after !== before) fs.writeFileSync(full, after);
    }
  };
  /* /dashboard/ is written outside page(), so its robots line is put in here. */
  {
    const dashboardPage = path.join(outRoot, 'dashboard', 'index.html');
    if (fs.existsSync(dashboardPage)) {
      const before = fs.readFileSync(dashboardPage, 'utf8');
      if (before.indexOf('name="robots"') === -1) {
        fs.writeFileSync(dashboardPage, before.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="robots" content="noindex, follow">'));
      }
    }
  }
  for (const dir of ['coming-soon', 'tools', 'dashboard', 'sponsors']) {
    if (fs.existsSync(path.join(outRoot, dir))) fixAssets(path.join(outRoot, dir));
  }
  /* The static sheets (the tool pages and the «coming soon» ones) are not written by page(), so
     the head pass below puts the same tracking in them: every page the site serves carries it. */
  {
    const putTracking = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) { putTracking(full); continue; }
        if (!entry.name.endsWith('.html')) continue;
        const before = fs.readFileSync(full, 'utf8');
        if (before.indexOf('GTM-TJ7SX52N') !== -1) continue;
        let after;
        if (before.indexOf('<meta charset="utf-8">') !== -1) {
          after = before.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + TRACKING);
        } else if (before.indexOf('<head>') !== -1) {
          after = before.replace('<head>', '<head>' + TRACKING);
        } else continue;
        fs.writeFileSync(full, after);
      }
    };
    putTracking(outRoot);
  }
  /* A picture whose own header is wrong never draws: the browser shows a broken icon and the
     student loses the figure. This reads the inline pictures the bundle carries and says so in the
     log. It is a warning, not a gate: the check only looks at the type's magic bytes, because
     anything finer (RIFF size fields, SVG bitmaps) has cried wolf before. */
  {
    const files = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(p);
        else if (/\.js$/.test(entry.name)) files.push(p);
      }
    };
    walk(out);
    const magic = {
      webp: (b) => b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WEBP',
      png: (b) => b.length > 8 && b[0] === 0x89 && b.slice(1, 4).toString('latin1') === 'PNG',
      jpeg: (b) => b.length > 2 && b[0] === 0xff && b[1] === 0xd8,
    };
    let total = 0;
    const bad = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      const re = /data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/]+={0,2})/g;
      let m;
      while ((m = re.exec(text))) {
        total += 1;
        const kind = m[1];
        const buf = Buffer.from(m[2].replace(/=+$/, ''), 'base64');
        const check = magic[kind];
        if (check && !check(buf)) bad.push(path.relative(out, file) + ' (' + kind + ')');
      }
    }
    if (bad.length) console.warn('[images] ' + bad.length + ' inline picture(s) with a bad header of ' + total + ' — ' + bad.slice(0, 5).join(', '));
    else console.log('[images] ' + total + ' inline pictures, every header sound');
  }
  console.log('static pages pointed at', stamp);
}
fs.mkdirSync(outRoot + '/icons', { recursive: true });
for (const name of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png', 'favicon-48.png', 'favicon-96.png']) {
  fs.copyFileSync(`${src}/src/pwa/${name}`, `${outRoot}/icons/${name}`);
}

fs.writeFileSync(path.join(outRoot, 'sw.js'), `/* Generated ${stamp} */
const CACHE = 'dv-${stamp}';
const SHELL = ['/', '/${stamp}/main.js', '/${stamp}/main.css'];
const NAV_TIMEOUT = 4000;
const OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>الصفحة مش على الجهاز — Dr. Abdullah El-Sebaey</title><body style="font-family:system-ui;text-align:center;padding:44px 22px;background:#f7f9fb;color:#16212b"><h1 style="font-size:20px;color:#2a85d6;margin:0 0 14px">الصفحة دي مش محمّلة على الجهاز</h1><p style="font-size:15px;line-height:1.9;color:#41505f;margin:0 auto 10px;max-width:34em">النت واقف، والصفحة اللي طلبتها ما نزّلتهاش قبل كده. الشباتر اللي فتحتها قبل كده شغالة من غير نت، لأن المكتبة بتحتفظ بمادة سنتك على الجهاز.</p><p style="font-size:15px;line-height:1.9;color:#41505f;margin:0 auto 18px;max-width:34em">رجّع النت وافتحها تاني، أو ارجع للرئيسية وتابع من اللي نزّلته.</p><p style="margin:0"><a href="/" style="display:inline-block;padding:12px 22px;border-radius:12px;background:#2a85d6;color:#fff;text-decoration:none;font-size:15px">الرئيسية</a></p></body></html>';
const putOne = (cache, url) => fetch(url).then(function (res) { if (res && res.ok) return cache.put(url, res); }).catch(function () {});
/* A new build takes over at once: nothing waits for every tab to close. */
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return putOne(c, u); }));
  }));
});
/* And every cache that is not this build's is deleted, so an old page can never be served. */
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) {
  if (!e.data) return;
  if (e.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (e.data.type === 'PRECACHE_YEAR') e.waitUntil(precacheYear(e.data.year));
});

/* The year's reading lives on the device before it is needed: chapter bodies, glossaries,
   question banks and the search index for that year, taken from the list the build wrote.
   Figures and photographs are left out on purpose; they stay on demand. */
async function precacheYear(year) {
  try {
    const manifest = await (await fetch('/precache.json', { cache: 'no-store' })).json();
    const urls = ((manifest.years && manifest.years[String(year)]) || [])
      .map(function (u) { return String(u).replace(/^[/]site2(?=[/])/, ''); });
    const cache = await caches.open(CACHE);
    let done = 0;
    for (const url of urls) {
      const hit = await cache.match(url);
      if (hit) { done += 1; continue; }
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res && res.ok) { await cache.put(url, res.clone()); done += 1; }
      } catch (err) { /* a file that will not come now is fetched when it is first read */ }
    }
    const clients = await self.clients.matchAll();
    clients.forEach(function (client) { client.postMessage({ type: 'PRECACHE_DONE', year: year, done: done, total: urls.length }); });
  } catch (err) { /* no manifest, no precache: the site still works chapter by chapter */ }
}
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  /* Hashed files never change, so they are served from the cache. */
  const hashed = /\\/v[0-9a-z]+\\//.test(url.pathname);
  if (hashed) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) c.put(req, res.clone());
          return res;
        });
      });
    }));
    return;
  }
  /* Pages go to the network first, with a short timeout; the cache answers only when the
     network genuinely fails, so a new build is never held back by an old copy. */
  /* A static file (sitemap.xml, manifest, robots) is not a page: never answer it with the app
     shell, online or offline. */
  if (/[.][a-z0-9]+$/i.test(new URL(req.url).pathname)) {
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, NAV_TIMEOUT);
      try {
        /* cache: 'reload' skips the HTTP cache as well as the service worker's own, so a page
           request always asks the host for the current document instead of a stale copy. */
        const res = await fetch(req, { signal: controller.signal, cache: 'reload' });
        clearTimeout(timer);
        const type = res.headers.get('content-type') || '';
        if (res.ok && type.indexOf('text/html') !== -1) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      } catch (err) {
        clearTimeout(timer);
        const hit = await caches.match(req);
        if (hit) return hit;
        const root = await caches.match('/');
        return root || new Response(OFFLINE_HTML, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
  }
});
`);

fs.writeFileSync(path.join(outRoot, 'BUILD.txt'), stamp + '\n');
console.log('built', stamp, 'routes', routes.length + 1);
