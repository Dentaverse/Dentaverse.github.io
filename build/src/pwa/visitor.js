/* Dentaverse Library — سجل الزوار
   يسجّل إن صفحة اتفتحت، وبس. مفيش اسم هنا: الاسم بيتبعت في التسجيل وحده.
   الجسم اللي بيطلع: نوع الحدث، اسم الصفحة، المسار، ومعرّف جهاز عشوائي بيتولّد مرة ويتحفظ
   على الجهاز. مفيش اسم، مفيش إيميل، مفيش نص بحث، ومفيش أي بصمة جهاز.
   مفيش حاجة هنا تأخر الصفحة: كل بعتة بتمشي في الخلفية، ولو فشلت بتتساب من غير أي رسالة. */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbyo10RQPUBqEoZpjLhnWnhqNfVFSq8sT7t1-MJ8s6fiS5SspCN5JFxywNKQZicyAsFStQ/exec';
  var DEVICE_KEY = 'dv-device';
  var SEEN_KEY = 'dv-visit-logged';
  /* The prerendered title is the chapter's own; the app replaces it with the site name
     once it mounts, so it is kept here before that happens. */
  var EARLY_TITLE = document.title;

  function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  /* Random, generated once, kept on the device: it tells two visits apart, and nothing about
     the person or the machine making them. */
  function device() {
    var d = get(DEVICE_KEY);
    if (!d) {
      d = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      put(DEVICE_KEY, d);
    }
    return d;
  }

  /* The prerendered title is the chapter's own name. Inside the app the title becomes the
     site name, so a page opened by clicking around is named from its address instead. */
  var LOADED_PATH = location.pathname + location.hash;
  function fromPath() {
    var seg = location.pathname.split('/').filter(Boolean);
    if (!seg.length) return 'الرئيسية';
    var head = seg[0].replace(/-/g, ' ');
    head = head.charAt(0).toUpperCase() + head.slice(1);
    var rest = seg.slice(1).join(' ').replace(/-/g, ' ');
    return rest ? head + ' — ' + rest : head;
  }
  function label() {
    var t = String(EARLY_TITLE || '').replace(/\s+/g, ' ').trim();
    var generic = !t || /^DENTAVERSE LIBRARY/i.test(t);
    if (!generic && (location.pathname + location.hash) === LOADED_PATH) return t;
    return fromPath() || t || document.title || '';
  }

  /* Never on the page's critical path: the record goes out a moment later, in the background. */
  function send(kind) {
    setTimeout(function () { post(kind); }, 900);
  }

  function post(kind) {
    try {
      var body = JSON.stringify({
        t: kind,
        p: label().slice(0, 120),
        u: (location.pathname + location.hash).slice(0, 160),
        d: device()
      });
      if (navigator.sendBeacon) {
        if (navigator.sendBeacon(API, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return;
      }
      fetch(API, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: body
      }).catch(function () {});
    } catch (e) {}
  }

  var lastPath = location.pathname + location.hash;

  function trackPage() {
    var here = location.pathname + location.hash;
    if (here === lastPath) return;
    lastPath = here;
    setTimeout(function () { post('p'); }, 1400);
  }

  function hookHistory() {
    var methods = ['pushState', 'replaceState'];
    for (var i = 0; i < methods.length; i++) {
      (function (m) {
        var orig = history[m];
        if (typeof orig !== 'function') return;
        history[m] = function () {
          var r = orig.apply(this, arguments);
          try { trackPage(); } catch (e) {}
          return r;
        };
      })(methods[i]);
    }
    window.addEventListener('popstate', trackPage);
    window.addEventListener('hashchange', trackPage);
  }

  function start() {
    /* A reader who asked the browser not to be tracked is not logged at all. */
    try {
      if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return;
    } catch (e) {}
    var seen = false;
    try { seen = window.sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) {}
    /* One entry record per visit, then one per page as the reader moves. No name is asked for
       here and none is sent: the register of names is the registration form's job. */
    if (!seen) {
      try { window.sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
      send('e');
    } else {
      send('p');
    }
    hookHistory();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
