/* Generated vmxxpvt4z */
const CACHE = 'dv-vmxxpvt4z';
const SHELL = ['/', '/vmxxpvt4z/main.js', '/vmxxpvt4z/main.css'];
const OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مفيش نت — DENTAVERSE LIBRARY</title><body style="font-family:system-ui;text-align:center;padding:48px 22px;color:#0b3b57"><h1 style="font-size:20px">الصفحة دي محتاجة نت</h1><p style="color:#666;font-size:15px">اللي فتحته قبل كده شغال من غير نت. جرّب ترجع للصفحة اللي كنت فيها، أو استنى النت يرجع.</p><p><a href="/" style="color:#0b3b57">الرئيسية</a></p></body></html>';
const putOne = (cache, url) => fetch(url).then(function (res) { if (res && res.ok) return cache.put(url, res); }).catch(function () {});
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return putOne(c, u); }));
  }));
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
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        return caches.match('/').then(function (root) {
          return root || new Response(OFFLINE_HTML, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        });
      });
    }));
  }
});
