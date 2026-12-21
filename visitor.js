/* Dentaverse Library — سجل الزوار
   يسأل الزائر عن اسمه أول مرة، ويحفظه على الجهاز، ويبعت سطر صغير مع كل دخول
   ومع كل صفحة بتتفتح. مفيش حاجة هنا تأخر الصفحة: كل بعتة بتمشي في الخلفية،
   ولو فشلت بتتساب من غير ما تظهر أي رسالة. */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbyo10RQPUBqEoZpjLhnWnhqNfVFSq8sT7t1-MJ8s6fiS5SspCN5JFxywNKQZicyAsFStQ/exec';
  var NAME_KEY = 'dv-visitor-name';
  var DEVICE_KEY = 'dv-device';
  var SEEN_KEY = 'dv-visit-logged';

  function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  function device() {
    var d = get(DEVICE_KEY);
    if (!d) {
      d = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      put(DEVICE_KEY, d);
    }
    return d;
  }

  function send(kind, name) {
    try {
      var body = JSON.stringify({
        t: kind,
        n: String(name).slice(0, 40),
        p: (document.title || '').slice(0, 120),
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

  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  function showCard(prefill) {
    if (document.getElementById('dv-visitor-card')) return;
    var wrap = document.createElement('div');
    wrap.id = 'dv-visitor-card';
    wrap.setAttribute('dir', 'rtl');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(6,32,46,.55);display:flex;align-items:center;justify-content:center;padding:18px;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;direction:rtl';
    var box = document.createElement('div');
    box.style.cssText = 'background:#fff;border-radius:20px;max-width:370px;width:100%;padding:22px 20px 16px;box-shadow:0 18px 50px rgba(6,32,46,.35);text-align:right';
    box.innerHTML =
      '<div style="font-size:20px;font-weight:800;color:#0b3b57;margin:0 0 6px">اسمك إيه؟</div>' +
      '<div style="font-size:13.5px;color:#5b6b78;line-height:1.7;margin:0 0 14px">اكتب اسمك مرة واحدة بس، وهيتحفظ على الجهاز ده.</div>' +
      '<label for="dv-visitor-name" style="display:block;font-size:13px;color:#0b3b57;font-weight:700;margin:0 0 6px">الاسم</label>' +
      '<input id="dv-visitor-name" type="text" autocomplete="name" enterkeyhint="go" placeholder="اسمك" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:1px solid #cfe0ec;background:#f7fbfd;color:#0b0b0b;outline:none">' +
      '<div id="dv-visitor-err" style="color:#b3261e;font-size:12.5px;min-height:16px;margin:6px 0 0"></div>' +
      '<button id="dv-visitor-go" type="button" style="width:100%;margin:4px 0 0;font:inherit;font-size:16px;font-weight:700;padding:13px;border:0;border-radius:12px;background:#0b3b57;color:#fff">دخول</button>' +
      '<p style="font-size:12px;color:#6b7c89;line-height:1.75;margin:12px 0 0">بنسأل على اسمك علشان د. عبدالله يعرف مين دخل المكتبة ويتابع اللي محتاج مساعدة. الاسم بيتحفظ على جهازك، وبيوصل لسجل المكتبة بس.</p>';
    wrap.appendChild(box);
    document.body.appendChild(wrap);

    var input = document.getElementById('dv-visitor-name');
    var err = document.getElementById('dv-visitor-err');
    if (prefill) input.value = prefill;
    setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);

    function submit() {
      var v = clean(input.value);
      if (v.length < 2) { err.textContent = 'اكتب اسمك الأول.'; input.focus(); return; }
      put(NAME_KEY, v);
      try { window.sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
      var card = document.getElementById('dv-visitor-card');
      if (card) card.parentNode.removeChild(card);
      lastPath = location.pathname + location.hash;
      send('e', v);
    }

    document.getElementById('dv-visitor-go').addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  }

  var lastPath = location.pathname + location.hash;

  function trackPage() {
    var n = get(NAME_KEY);
    if (!n) return;
    var here = location.pathname + location.hash;
    if (here === lastPath) return;
    lastPath = here;
    setTimeout(function () { send('p', get(NAME_KEY) || n); }, 1400);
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
    var name = get(NAME_KEY);
    var seen = false;
    try { seen = window.sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) {}
    var reopen = /(?:^|[?&])visitor(?:=1)?(?:&|$)/.test(location.search) || location.hash === '#visitor';
    if (reopen) { showCard(name || ''); }
    else if (!name) { showCard(''); }
    else if (!seen) {
      try { window.sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
      send('e', name);
    }
    hookHistory();
    window.dvVisitorCard = function () { showCard(get(NAME_KEY) || ''); };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
