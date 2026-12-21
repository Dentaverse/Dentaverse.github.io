import * as esbuild from 'esbuild';
import path from 'path';
import fs from 'fs';
import { splitContent, cardCount } from './scripts/split-content.mjs';

/* Rebuild from this repo alone: the source is the repository root and the output is ./dist.
   The machine that publishes the live site passes its own paths in the same two constants. */
const src = path.resolve(process.env.DV_SRC || '.');
const SITE = 'https://abdullahahmed646.github.io';
const SITE_OUT = process.env.DV_OUT || 'dist';
/* Every build lands in its own folder and the address points at that folder. A browser that kept
   yesterday's index.html asks for yesterday's folder, which is still there, so an update can never
   leave a returning student on a page whose files were replaced underneath it. */
const stamp = process.env.DV_STAMP || ('v' + Date.now().toString(36));
const out = path.join(process.env.DV_OUT || 'dist', stamp);
fs.rmSync(SITE_OUT, { recursive: true, force: true });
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
console.log('split', split.chapters, 'chapters', split.english, 'english; cards', cards);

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
  nodePaths: [process.env.DV_NODE_MODULES || 'node_modules'],
  logLevel: 'warning',
  metafile: true,
});


/* ---- the offline set, per year ---------------------------------------------------
   A student who installs the app should be able to read the whole year with the network off,
   not only the chapters they happened to open. The bundler's metafile says which output file
   came from which source, so the text of a year can be named exactly: chapter bodies, the
   glossaries, the question banks, the night sheets and the search index. Figures and photos are
   deliberately left out — they are the weight, and they stay on demand. */
{
  const SUBJECT_YEAR = { histology: 1, anatomy: 1, physiology: 1, biology: 1, biochemistry: 1,
    'hospital-management': 1, 'human-rights': 1, 'quality-in-dentistry': 1, english: 1, chemistry: 1 };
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
      if (/chapterSearch|sources-index/.test(input)) { text = true; subjects.add(1); }
      if (/content\/fig\//.test(input)) text = false;
    }
    if (!text || subjects.size === 0) continue;
    const url = '/' + path.relative(SITE_OUT, path.resolve(SITE_OUT, file)).replace(/\\/g, '/');
    for (const year of subjects) {
      years[year] = years[year] || [];
      if (!years[year].includes(url)) years[year].push(url);
    }
  }
  const sizes = {};
  for (const [year, urls] of Object.entries(years)) {
    sizes[year] = urls.reduce((total, url) => {
      try { return total + fs.statSync(path.join(SITE_OUT, url)).size; } catch { return total; }
    }, 0);
  }
  fs.writeFileSync(path.join(SITE_OUT, 'precache.json'), JSON.stringify({ stamp, years, sizes }, null, 1));
  console.log('precache years', Object.keys(years).map((y) => y + ':' + years[y].length + ' files ' + Math.round(sizes[y] / 1024) + 'KB').join(' '));
}

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* One document per route: GitHub Pages answers /histology/histology-ch02 with that folder's
   index.html and a real 200, so a shared link carries its own title and preview instead of a 404. */
const page = (title, description, url) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#000000">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="application-name" content="DENTAVERSE LIBRARY">
<link rel="canonical" href="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="DENTAVERSE LIBRARY">
<meta property="og:locale" content="ar_EG">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<link rel="icon" href="data:image/png;base64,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">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png">
<link rel="stylesheet" href="/${stamp}/main.css">
</head>
<body>
<div id="root"></div>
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
window.addEventListener("error", function (e) {
  document.title = "ERR: " + (e.message || e.error);
  try {
    var root = document.getElementById("root");
    if (root && !root.textContent.trim()) {
      root.innerHTML = '<div style="font-family:system-ui;direction:rtl;padding:40px 20px;text-align:center">' +
        '<p style="font-size:17px;margin:0 0 10px">الصفحة ما نزلتش كاملة.</p>' +
        '<p style="color:#666;font-size:14px;margin:0 0 18px">غالبًا النت قطع في النص. جرّب تاني.</p>' +
        '<button onclick="location.reload()" style="font:inherit;padding:10px 22px;border-radius:999px;border:1px solid #0b3b57;background:#0b3b57;color:#fff">إعادة المحاولة</button></div>';
    }
  } catch (err) {}
}, true);
window.addEventListener("unhandledrejection", function (e) { document.title = "REJ: " + String(e.reason); });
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
</body>
</html>
`;

const routes = JSON.parse(fs.readFileSync(path.join(src, 'src/content/routes.json'), 'utf8'));
fs.writeFileSync(path.join(SITE_OUT, 'index.html'), page('DENTAVERSE LIBRARY — Dr Abdullah', routes[0].description, SITE + '/'));
for (const route of routes) {
  if (route.path === '/') continue;
  const dir = path.join(SITE_OUT, route.path.replace(/^\//, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(route.title, route.description, SITE + route.path));
}

/* The same document answers an address the site does not have, so a typo lands on the library
   instead of a host error page. */
fs.writeFileSync(path.join(SITE_OUT, '404.html'), page('الصفحة مش موجودة — DENTAVERSE LIBRARY', 'المكتبة فيها 109 شابتر؛ الصفحة اللي طلبتها مش منها.', SITE + '/404'));

fs.writeFileSync(path.join(SITE_OUT, 'manifest.webmanifest'), JSON.stringify({
  name: 'DENTAVERSE LIBRARY — Dr Abdullah',
  short_name: 'Dentaverse',
  id: '/',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#0b3b57',
  lang: 'ar',
  dir: 'rtl',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));

/* The home-screen icons are copied beside the build, at a stable path the manifest can name. */
fs.mkdirSync(path.join(SITE_OUT, 'icons'), { recursive: true });
for (const name of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) {
  fs.copyFileSync(`${src}/src/pwa/${name}`, `${SITE_OUT}/icons/${name}`);
}

fs.writeFileSync(path.join(SITE_OUT, 'sw.js'), `/* Generated ${stamp} */
const CACHE = 'dv-${stamp}';
const SHELL = ['/', '/${stamp}/main.js', '/${stamp}/main.css'];
const NAV_TIMEOUT = 4000;
const OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>الصفحة مش على الجهاز — DENTAVERSE LIBRARY</title><body style="font-family:system-ui;text-align:center;padding:44px 22px;background:#f7f9fb;color:#16212b"><h1 style="font-size:20px;color:#2a85d6;margin:0 0 14px">الصفحة دي مش محمّلة على الجهاز</h1><p style="font-size:15px;line-height:1.9;color:#41505f;margin:0 auto 10px;max-width:34em">النت واقف، والصفحة اللي طلبتها ما نزّلتهاش قبل كده. الشباتر اللي فتحتها قبل كده شغالة من غير نت، لأن المكتبة بتحتفظ بمادة سنتك على الجهاز.</p><p style="font-size:15px;line-height:1.9;color:#41505f;margin:0 auto 18px;max-width:34em">رجّع النت وافتحها تاني، أو ارجع للرئيسية وتابع من اللي نزّلته.</p><p style="margin:0"><a href="/" style="display:inline-block;padding:12px 22px;border-radius:12px;background:#2a85d6;color:#fff;text-decoration:none;font-size:15px">الرئيسية</a></p></body></html>';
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
    const urls = (manifest.years && manifest.years[String(year)]) || [];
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
  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, NAV_TIMEOUT);
      try {
        /* cache: 'reload' skips the HTTP cache as well as the service worker's own, so a page
           request always asks the host for the current document instead of a stale copy. */
        const res = await fetch(req, { signal: controller.signal, cache: 'reload' });
        clearTimeout(timer);
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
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

fs.writeFileSync(path.join(SITE_OUT, 'BUILD.txt'), stamp + '\n');
console.log('built', stamp, 'routes', routes.length + 1);
