import * as esbuild from 'esbuild';
import path from 'path';
import fs from 'fs';

const src = '/downloads/dv-live509';
const SITE = 'https://abdullahahmed646.github.io';
/* Every build lands in its own folder and the address points at that folder. A browser that kept
   yesterday's index.html asks for yesterday's folder, which is still there, so an update can never
   leave a returning student on a page whose files were replaced underneath it. */
const stamp = process.env.DV_STAMP || ('v' + Date.now().toString(36));
const out = path.join('/tmp/site2', stamp);
fs.rmSync('/tmp/site2', { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

await esbuild.build({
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
  nodePaths: ['/tmp/benv/node_modules'],
  logLevel: 'warning',
});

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
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}
</script>
</body>
</html>
`;

const routes = JSON.parse(fs.readFileSync(path.join(src, 'src/content/routes.json'), 'utf8'));
fs.writeFileSync(path.join('/tmp/site2', 'index.html'), page('DENTAVERSE LIBRARY — Dr Abdullah', routes[0].description, SITE + '/'));
for (const route of routes) {
  if (route.path === '/') continue;
  const dir = path.join('/tmp/site2', route.path.replace(/^\//, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(route.title, route.description, SITE + route.path));
}

/* The same document answers an address the site does not have, so a typo lands on the library
   instead of a host error page. */
fs.writeFileSync(path.join('/tmp/site2', '404.html'), page('الصفحة مش موجودة — DENTAVERSE LIBRARY', 'المكتبة فيها 109 شابتر؛ الصفحة اللي طلبتها مش منها.', SITE + '/404'));

fs.writeFileSync(path.join('/tmp/site2', 'manifest.webmanifest'), JSON.stringify({
  name: 'DENTAVERSE LIBRARY — Dr Abdullah',
  short_name: 'Dentaverse',
  start_url: '/',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#0b3b57',
  lang: 'ar',
  dir: 'rtl',
}, null, 2));

fs.writeFileSync(path.join('/tmp/site2', 'sw.js'), `/* Generated ${stamp} */
const CACHE = 'dv-${stamp}';
const SHELL = ['/', '/${stamp}/main.js', '/${stamp}/main.css'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const hashed = /\\/v[0-9]+\\//.test(url.pathname);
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
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('/'); });
    }));
  }
});
`);

fs.writeFileSync(path.join('/tmp/site2', 'BUILD.txt'), stamp + '\n');
console.log('built', stamp, 'routes', routes.length + 1);
