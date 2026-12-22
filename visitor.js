/* Dentaverse Library — سجل الزوار
   يسأل الزائر عن اسمه أول مرة، ويحفظه على الجهاز، ويبعت سطر صغير مع كل دخول
   ومع كل صفحة بتتفتح. مفيش حاجة هنا تأخر الصفحة: كل بعتة بتمشي في الخلفية،
   ولو فشلت بتتساب من غير ما تظهر أي رسالة. */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbyo10RQPUBqEoZpjLhnWnhqNfVFSq8sT7t1-MJ8s6fiS5SspCN5JFxywNKQZicyAsFStQ/exec';
  var NAME_KEY = 'dv-visitor-name';
  var DEVICE_KEY = 'dv-device';
  var SEEN_KEY = 'dv-visit-logged';
  /* The prerendered title is the chapter's own; the app replaces it with the site name
     once it mounts, so it is kept here before that happens. */
  var EARLY_TITLE = document.title;

  var CSS = [
    '#dv-visitor-card{position:fixed!important;inset:0!important;z-index:2147483000!important;',
    'background:rgba(6,32,46,.55)!important;display:flex!important;align-items:center!important;',
    'justify-content:center!important;padding:18px!important;direction:rtl!important;',
    'font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif!important}',
    '#dv-visitor-card .dv-v-box{background:#fff!important;border-radius:20px!important;',
    'max-width:370px!important;width:100%!important;padding:22px 20px 16px!important;',
    'box-shadow:0 18px 50px rgba(6,32,46,.35)!important;text-align:right!important;color:#0b0b0b!important}',
    '#dv-visitor-card .dv-v-title{font-size:20px!important;font-weight:800!important;color:#0b3b57!important;margin:0 0 6px!important}',
    '#dv-visitor-card .dv-v-sub{font-size:13.5px!important;color:#5b6b78!important;line-height:1.7!important;margin:0 0 14px!important}',
    '#dv-visitor-card .dv-v-label{display:block!important;font-size:13px!important;color:#0b3b57!important;font-weight:700!important;margin:0 0 6px!important}',
    '#dv-visitor-card input{width:100%!important;height:auto!important;box-sizing:border-box!important;',
    'font-family:inherit!important;font-size:16px!important;line-height:1.4!important;padding:12px 14px!important;',
    'border-radius:12px!important;border:1px solid #cfe0ec!important;background:#f7fbfd!important;',
    'color:#0b0b0b!important;box-shadow:none!important;outline:none!important;text-align:right!important}',
    '#dv-visitor-card input::placeholder{color:#93a3af!important;opacity:1!important}',
    '#dv-visitor-card input:focus{border-color:#2a85d6!important;background:#fff!important}',
    '#dv-visitor-card .dv-v-err{color:#b3261e!important;font-size:12.5px!important;min-height:16px!important;margin:6px 0 0!important}',
    '#dv-visitor-card .dv-v-go{display:block!important;width:100%!important;margin:4px 0 0!important;',
    'font-family:inherit!important;font-size:16px!important;font-weight:700!important;line-height:1.2!important;',
    'padding:13px!important;border:0!important;border-radius:12px!important;background:#0b3b57!important;',
    'color:#fff!important;cursor:pointer!important;box-shadow:none!important}',
    '#dv-visitor-card .dv-v-note{font-size:12px!important;color:#6b7c89!important;line-height:1.75!important;margin:12px 0 0!important}',
    '@media print{#dv-visitor-card{display:none!important}}'
  ].join('');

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
  function send(kind, name, extra) {
    setTimeout(function () { post(kind, name, extra); }, 900);
  }

  function post(kind, name, extra) {
    try {
      var body = JSON.stringify({
        t: kind,
        n: String(name).slice(0, 40),
        /* The fields the student filled, exactly as he left them: an empty field is sent empty
           and nothing is filled in for him. */
        e: extra && extra.email ? String(extra.email).slice(0, 80) : '',
        y: extra && extra.year ? String(extra.year).slice(0, 40) : '',
        f: extra && extra.university ? String(extra.university).slice(0, 80) : '',
        g: extra && extra.governorate ? String(extra.governorate).slice(0, 40) : '',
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

  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  function showCard(prefill) {
    if (document.getElementById('dv-visitor-card')) return;
    if (!document.getElementById('dv-visitor-style')) {
      var st = document.createElement('style');
      st.id = 'dv-visitor-style';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    var wrap = document.createElement('div');
    wrap.id = 'dv-visitor-card';
    wrap.setAttribute('dir', 'rtl');
    wrap.innerHTML =
      '<div class="dv-v-box">' +
        '<div class="dv-v-title">اسمك إيه؟</div>' +
        '<div class="dv-v-sub">اكتب اسمك مرة واحدة بس، وهيتحفظ على الجهاز ده.</div>' +
        '<label class="dv-v-label" for="dv-visitor-name">الاسم</label>' +
        '<input id="dv-visitor-name" type="text" autocomplete="name" enterkeyhint="go" placeholder="اسمك">' +
        '<div class="dv-v-err" id="dv-visitor-err"></div>' +
        '<button class="dv-v-go" id="dv-visitor-go" type="button">دخول</button>' +
        '<p class="dv-v-note">بنسأل على اسمك علشان صاحب المكتبة يعرف مين دخل. الاسم بيتحفظ على جهازك، وبيتبعت لسجل الزوار اللي بيشوفه: الاسم، وعدد الزيارات، وأوقاتها، وآخر صفحة فتحتها.</p>' +
      '</div>';
    document.body.appendChild(wrap);

    var input = document.getElementById('dv-visitor-name');
    var err = document.getElementById('dv-visitor-err');
    if (prefill) input.value = prefill;
    setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);

    function submit() {
      var v = clean(input.value);
      if (v.length < 2) { err.textContent = 'اكتب اسمك الأول.'; try { input.focus(); } catch (e) {} return; }
      put(NAME_KEY, v);
      try { window.sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
      var card = document.getElementById('dv-visitor-card');
      if (card && card.parentNode) card.parentNode.removeChild(card);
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
    /* The library's own gate asks for the name on the front door. This card is the fallback for a
       page that has no gate of its own, so a first visit is never asked for a name twice. */
    var appGate = function () { return !!document.querySelector('.dv-gate, #dv-signup, .dv-signup-gate'); };
    var ask = function () {
      if (reopen) { showCard(name || ''); return; }
      if (appGate()) {
        /* The app's gate writes the name here when it is answered; until then there is nothing
           to record and no card to draw. */
        if (name && !seen) { try { window.sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {} send('e', name); }
        return;
      }
      if (!name) { showCard(''); return; }
      if (!seen) {
        try { window.sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
        send('e', name);
      } else {
        /* A returning visitor who opens a chapter straight from a link: record that page. */
        send('p', name);
      }
    };
    /* React draws its gate a moment after this script runs, so the check waits for it. */
    if (reopen) ask();
    else setTimeout(ask, 900);
    hookHistory();
    window.dvVisitorCard = function () { showCard(get(NAME_KEY) || ''); };
    /* The app's gate hands the whole record over here, so the register gets the name and the four
       fields the student filled, in the one place he was asked. */
    window.dvVisitorRecord = function (record) {
      var value = clean(record && record.name);
      if (value.length < 2) return;
      put(NAME_KEY, value);
      try { window.sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
      var card = document.getElementById('dv-visitor-card');
      if (card && card.parentNode) card.parentNode.removeChild(card);
      lastPath = location.pathname + location.hash;
      send('e', value, {
        email: record.email, year: record.year,
        university: record.faculty, governorate: record.governorate
      });
    };
    window.dvVisitorName = function (typed) { window.dvVisitorRecord({ name: typed }); };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
