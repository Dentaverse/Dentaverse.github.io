/* Generated vmxxr761o */
const CACHE = 'dv-vmxxr761o';
const SHELL = ['/', '/vmxxr761o/main.js', '/vmxxr761o/main.css'];
const NAV_TIMEOUT = 4000;
const OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مفيش نت — DENTAVERSE LIBRARY</title><body style="font-family:system-ui;text-align:center;padding:48px 22px;background:#05070a;color:#d7ecf7"><h1 style="font-size:20px;color:#65e2ff">الصفحة دي محتاجة نت</h1><p style="font-size:15px;color:#9fc4d8">اللي فتحته قبل كده شغال من غير نت. جرّب ترجع للصفحة اللي كنت فيها، أو استنى النت يرجع.</p><p><a href="/" style="color:#65e2ff">الرئيسية</a></p></body></html>';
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
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  /* Hashed files never change, so they are served from the cache. */
  const hashed = /\/v[0-9a-z]+\//.test(url.pathname);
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
