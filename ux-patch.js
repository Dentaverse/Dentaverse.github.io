/* Dentaverse UX patch layer (2026-12-25): theme, bookmarks, back-to-subject, keyboard
   shortcuts. Kept separate from the generated bundle above so a rebuild can re-apply it.
   Everything is defensive: a failure here must never break reading. */
(function () {
  try {
    var root = document.documentElement;
    function storedTheme() { try { return window.localStorage.getItem("dv-theme"); } catch (e) { return null; } }
    function applyTheme(t) { root.setAttribute("data-theme", t); }
    var pref = storedTheme();
    applyTheme(pref === "dark" || pref === "light" ? pref
      : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

    var BM_KEY = "dv-bookmarks.v1";
    function bookmarks() {
      try { var v = JSON.parse(window.localStorage.getItem(BM_KEY) || "[]"); return Array.isArray(v) ? v : []; }
      catch (e) { return []; }
    }
    function saveBookmarks(list) { try { window.localStorage.setItem(BM_KEY, JSON.stringify(list.slice(0, 60))); } catch (e) {} }
    function chapterMatch() { return window.location.pathname.match(/^\/([a-z-]+)\/([a-z0-9-]*ch\d+)\/?$/); }
    function isBookmarked(path) { return bookmarks().some(function (b) { return b && b.path === path; }); }
    function toggleBookmark() {
      var path = window.location.pathname;
      var list = bookmarks();
      if (isBookmarked(path)) list = list.filter(function (b) { return b.path !== path; });
      else list.unshift({ path: path, title: (document.title || path).replace(/\s*[—-]\s*Dentaverse Library.*$/, ""), at: Date.now() });
      saveBookmarks(list);
      syncBookmarkButton();
    }
    function syncBookmarkButton() {
      var btn = document.getElementById("dv-bookmark-btn");
      if (!btn) return;
      var on = isBookmarked(window.location.pathname);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.querySelector(".dv-bookmark-label").textContent = on ? "محفوظ" : "احفظ الشابتر";
      /* The chip keeps one width in both states: on a phone the words made it grow from 86px to
         109px and pushed the index chip off the screen. Icon only, filled when saved, and the
         label stays for screen readers through aria-label and title. */
      btn.setAttribute("aria-label", on ? "محفوظ" : "احفظ الشابتر");
      btn.setAttribute("title", on ? "محفوظ" : "احفظ الشابتر");
      var icon = btn.querySelector("svg");
      if (icon) icon.setAttribute("fill", on ? "currentColor" : "none");
    }
    var BM_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>';
    var MOON_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z"/></svg>';

    function inject() {
      /* Theme toggle beside the menu button. */
      var actions = document.querySelector(".dv-top-actions");
      if (actions && !document.getElementById("dv-theme-btn")) {
        var tb = document.createElement("button");
        tb.type = "button"; tb.id = "dv-theme-btn"; tb.className = "dv-theme-btn";
        tb.innerHTML = MOON_SVG;
        var syncThemeBtn = function () {
          var dark = root.getAttribute("data-theme") === "dark";
          tb.setAttribute("aria-pressed", dark ? "true" : "false");
          tb.setAttribute("aria-label", dark ? "الوضع النهاري" : "الوضع الليلي");
          tb.title = dark ? "الوضع النهاري" : "الوضع الليلي";
        };
        tb.addEventListener("click", function () {
          var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
          applyTheme(next);
          try { window.localStorage.setItem("dv-theme", next); } catch (e) {}
          syncThemeBtn();
        });
        syncThemeBtn();
        actions.insertBefore(tb, actions.firstChild);
      }
      /* Back-to-subject + bookmark inside the chapter bar. */
      var m = chapterMatch();
      var bar = document.querySelector(".dv-secbar");
      if (m && bar && !document.getElementById("dv-bookmark-btn")) {
        var back = document.createElement("a");
        back.className = "dv-secbar-chip dv-subject-back";
        back.href = "/" + m[1];
        back.textContent = "شباتر المادة";
        var bm = document.createElement("button");
        bm.type = "button"; bm.id = "dv-bookmark-btn";
        bm.className = "dv-secbar-chip dv-bookmark-btn";
        bm.innerHTML = BM_SVG + '<span class="dv-bookmark-label">احفظ الشابتر</span>';
        bm.addEventListener("click", toggleBookmark);
        var lang = bar.querySelector(".dv-lang-chip");
        if (lang) { bar.insertBefore(bm, lang); bar.insertBefore(back, bm); }
        else { bar.appendChild(back); bar.appendChild(bm); }
        syncBookmarkButton();
      }
      if (!m) {
        var old = document.getElementById("dv-bookmark-btn");
        if (old) { var sb = old.parentNode.querySelector(".dv-subject-back"); if (sb) sb.remove(); old.remove(); }
      } else syncBookmarkButton();
      /* Saved chapters on the progress page. */
      if (window.location.pathname.replace(/\/$/, "") === "/progress" && !document.getElementById("dv-bookmarks")) {
        var list = bookmarks();
        var host = document.querySelector(".file-card") || document.getElementById("root");
        if (host) {
          var sec = document.createElement("section");
          sec.id = "dv-bookmarks"; sec.className = "dv-bookmarks";
          var h = document.createElement("h2"); h.textContent = "شباتر محفوظة"; sec.appendChild(h);
          if (!list.length) {
            var p = document.createElement("p");
            p.textContent = "لسه ما حفظتش شابتر. افتح أي شابتر ودوس «احفظ الشابتر» وهتلاقيه هنا.";
            sec.appendChild(p);
          } else list.forEach(function (b) {
            var a = document.createElement("a");
            a.href = b.path; a.className = "dv-bookmark-link"; a.textContent = b.title || b.path;
            sec.appendChild(a);
          });
          host.appendChild(sec);
        }
      }
    }
    var scheduled = false;
    function schedule() {
      if (scheduled) return; scheduled = true;
      window.setTimeout(function () { scheduled = false; try { inject(); } catch (e) {} }, 60);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule);
    else schedule();
    try { new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
    window.addEventListener("popstate", schedule);

    function help() {
      if (document.getElementById("dv-shortcuts")) return;
      var box = document.createElement("div");
      box.id = "dv-shortcuts"; box.className = "dv-shortcuts"; box.setAttribute("role", "dialog");
      box.setAttribute("aria-label", "اختصارات لوحة المفاتيح");
      box.innerHTML = "<h2>اختصارات لوحة المفاتيح</h2><ul>" +
        "<li><kbd>/</kbd> البحث</li><li><kbd>b</kbd> حفظ الشابتر / إلغاء الحفظ</li>" +
        "<li><kbd>l</kbd> تبديل لغة الشرح</li><li><kbd>?</kbd> الاختصارات دي</li>" +
        "<li><kbd>Esc</kbd> إغلاق</li></ul>";
      var close = document.createElement("button");
      close.type = "button"; close.className = "dv-done-btn"; close.textContent = "تمام";
      close.addEventListener("click", function () { box.remove(); });
      box.appendChild(close);
      document.body.appendChild(box);
      close.focus();
    }
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target;
      var typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if (e.key === "Escape") { var box = document.getElementById("dv-shortcuts"); if (box) box.remove(); return; }
      if (typing) return;
      if (e.key === "/") {
        var input = document.querySelector(".dv-search-input, .dv-hub-search");
        if (input) { e.preventDefault(); input.focus(); input.scrollIntoView({ block: "center" }); }
      } else if (e.key === "b" || e.key === "B") { if (chapterMatch()) toggleBookmark(); }
      else if (e.key === "l" || e.key === "L" || e.key === "ل") {
        var chip = document.querySelector(".dv-lang-chip"); if (chip) chip.click();
      } else if (e.key === "?") { e.preventDefault(); help(); }
    });
  } catch (e) { /* reading first */ }
})();

/* English text inside an RTL page was laid out right-to-left, which put a full stop or a
   question mark at the start of the line and reversed long sentences. Any element whose own
   text is Latin and carries no Arabic is set to LTR, left aligned and isolated, so the rule
   covers every page instead of one component at a time. Arabic text is left untouched. */
(function () {
  var AR = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  var LAT = /[A-Za-z]/;

  function fixOne(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.children && el.children.length) return;            /* leaf blocks only */
    var tag = el.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "SVG") return;
    var text = (el.textContent || "").trim();
    if (!text || text.length < 2 || !LAT.test(text) || AR.test(text)) return;
    if (el.getAttribute("dir") === "ltr" && el.style.textAlign === "left") return;
    el.setAttribute("dir", "ltr");
    el.style.textAlign = "left";
    el.style.unicodeBidi = "isolate";
  }

  function pass(root) {
    if (!root || !root.querySelectorAll) return;
    fixOne(root);
    var nodes = root.querySelectorAll("*");
    for (var i = 0; i < nodes.length; i++) fixOne(nodes[i]);
  }

  /* React renders a screen in bursts, so every mutation is collected and the whole batch is
     handled once per frame; dropping the ones that arrive while a frame is queued left most of
     a chapter screen unconverted. */
  var queue = [];
  var queued = false;

  function flush() {
    queued = false;
    var batch = queue;
    queue = [];
    for (var i = 0; i < batch.length; i++) pass(batch[i]);
  }

  function enqueue(node) {
    if (!node) return;
    queue.push(node);
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || function (fn) { return window.setTimeout(fn, 60); })(flush);
  }

  function boot() {
    pass(document.body);
    try {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === "childList") {
            for (var j = 0; j < m.addedNodes.length; j++) {
              var n = m.addedNodes[j];
              if (n.nodeType === 1) enqueue(n);
            }
          } else if (m.type === "characterData" && m.target.parentElement) {
            enqueue(m.target.parentElement);
          }
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) { /* reading first */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

/* Dentaverse share bar (2026-12-26): WhatsApp / Telegram / copy link on chapter pages.
   Defensive and separate so a rebuild can re-apply it from source. */
(function () {
  try {
    if (!/^\/[a-z-]+\/[a-z0-9-]*ch\d+\/?$/.test(window.location.pathname)) return;
    function add() {
      if (document.getElementById("dv-share-bar")) return;
      var url = window.location.href;
      var title = (document.title || "Dentaverse").replace(/\s*[—-]\s*Dentaverse Library.*$/, "");
      var text = title + " — شرح وأسئلة مجانًا في مكتبة Dentaverse: " + url;
      var bar = document.createElement("div");
      bar.id = "dv-share-bar";
      bar.setAttribute("dir", "rtl");
      bar.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:14px 12px;margin:18px auto;max-width:640px;font-family:inherit";
      function btn(label, href) {
        var a = document.createElement("a");
        a.textContent = label; a.href = href; a.target = "_blank"; a.rel = "noopener";
        a.style.cssText = "padding:10px 16px;border-radius:999px;border:1px solid rgba(0,191,234,.55);color:inherit;text-decoration:none;font-weight:700;font-size:14px";
        return a;
      }
      bar.appendChild(btn("ابعت لزميلك واتساب", "https://wa.me/?text=" + encodeURIComponent(text)));
      bar.appendChild(btn("تيليجرام", "https://t.me/share/url?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(title + " — شرح وأسئلة مجانًا في مكتبة Dentaverse")));
      var copy = btn("انسخ اللينك", "#");
      /* The label says what actually happened. It used to say «اتنسخ ✓» whether or not the
         clipboard took the text, and inside the viewer frame the clipboard is refused - so it
         told the reader their link was copied when it was not. */
      copy.addEventListener("click", function (e) {
        e.preventDefault();
        var done = function () { copy.textContent = "اتنسخ ✓"; };
        var failed = function () {
          copy.textContent = url;
          copy.style.fontWeight = "400";
          try {
            var range = document.createRange();
            range.selectNodeContents(copy);
            var sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
          } catch (err) {}
        };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(done, failed);
          } else { failed(); }
        } catch (err) { failed(); }
      });
      bar.appendChild(copy);
      document.body.appendChild(bar);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
    setTimeout(add, 1500);
  } catch (e) {}
})();

/* Dentaverse subject books (2026-12-28): Abdullah decision 26 Dec - no extra books
   section; each subject's book + Master Summary live inside its own subject page.
   Links open from their Google Drive source.
   28 Dec: the block is a page section, not a sticker on the end of the body. It sits inside
   <main>, before the site footer, and wears the page's own section classes (file-group /
   dv-extra-nav / dv-extra-link) so it lines up with the chapter groups above it. */
(function () {
  try {
    var BOOKS = {
      "anatomy": [["Master Summary — Anatomy","https://drive.google.com/file/d/18ev7ExfTJXQ7AmTVMdsCiDK1kBPxQwd1/view?usp=drivesdk","27.3 MB"],["كتاب المادة — Anatomy 1 (2026-2027)","https://drive.google.com/file/d/1jlhp1EpbV8wl17qE98BtsGGAO9F4VxJL/view?usp=drivesdk","7.7 MB"]],
      "histology": [["Master Summary — Histology (من غير الملغي)","https://drive.google.com/file/d/1aXkNuAD76bvcOaPZ8ocituPfuA2ElIts/view?usp=drivesdk","25.1 MB"],["كتاب المادة — General Histology (2026-2027)","https://drive.google.com/file/d/1ZcI_ZlVccumqHx3Auh68-KrfnSL5yET9/view?usp=drivesdk","6.5 MB"]],
      "physiology": [["Master Summary — Physiology (من غير الملغي)","https://drive.google.com/file/d/1arCsXe1DJ79pCIhsdF6qDk8Z16mTfIWs/view?usp=drivesdk","4.1 MB"],["كتاب المادة — Physiology (2026-2027)","https://drive.google.com/file/d/1NuxS1bu-knjFW_JL1mDX62srLa3d7E90/view?usp=drivesdk","3.3 MB"]],
      "biochemistry": [["Master Summary — Biochemistry (من غير الملغي)","https://drive.google.com/file/d/1Z6rPwx1j9GaFLe04ikQNvbPls1RKUFBm/view?usp=drivesdk","26.2 MB"],["كتاب المادة — Biochemistry (2026-2027)","https://drive.google.com/file/d/1VrL9Ar4lI5RL6vzcQKnQnTYffVQM2nNm/view?usp=drivesdk","2.6 MB"]],
      "biology": [["Master Summary — Biology","https://drive.google.com/file/d/1w1nh4EwcRuEUoT4dw1lzeZAcVlKr-u_x/view?usp=drivesdk","4.1 MB"],["كتاب المادة — General Biology and Genetics (2026)","https://drive.google.com/file/d/10UtexcWDQsOS6Cu5BG0QeWdh8xH3FQHY/view?usp=drivesdk","6.0 MB"]],
      "english": [["كتاب المادة — Medical Terminology (2026-2027)","https://drive.google.com/file/d/1qwPwnjGTKfdZCUh8oqg5PUHrLsQ9i32f/view?usp=drivesdk","14.4 MB"]],
      "hospital-management": [["كتاب المادة — Hospital Management (2027)","https://drive.google.com/file/d/1alzDESiHJbZbGCTvYzDh9eAJN9856Ov5/view?usp=drivesdk","1.5 MB"]],
      "human-rights": [["الاستراتيجية الوطنية لمكافحة الفساد","https://drive.google.com/file/d/1VQE2aqpzk06LEnYU7pPHoQPGeD9gZ_ee/view?usp=drivesdk","1.4 MB"],["الفصل الأول","https://drive.google.com/file/d/1VrkdRkdNxwN-PrMqvRjMrpfCKTOrmcgU/view?usp=drivesdk","8.3 MB"],["الفصل الثاني","https://drive.google.com/file/d/1lefXSxaQJ12o210tdcEMwyjHJRlZ_iig/view?usp=drivesdk","5.7 MB"],["الفصل الثالث","https://drive.google.com/file/d/1p1sF_0GVMf2ms9iFfGszOLN36LdBLuDv/view?usp=drivesdk","6.4 MB"]],
      "grades": [["توزيع الدرجات والساعات المعتمدة","https://drive.google.com/file/d/1QXWsihgQ8ECDQIhvtYsPS8I7JMRzA3Ml/view?usp=drivesdk","81 KB"]]
    };
    var m = window.location.pathname.match(/^\/([a-z-]+)\/?$/);
    if (!m || !BOOKS[m[1]]) return;
    function add() {
      if (document.getElementById("dv-subject-books")) return;
      var main = document.querySelector("main");
      if (!main) return;
      var sec = document.createElement("section");
      sec.id = "dv-subject-books";
      sec.className = "file-group";
      sec.setAttribute("dir", "rtl");
      var head = document.createElement("hgroup");
      head.className = "file-group-head";
      var label = document.createElement("p");
      label.className = "file-group-label";
      label.textContent = "من ملفات المادة";
      var title = document.createElement("h2");
      title.className = "file-group-heading";
      title.textContent = "كتاب المادة والملخص";
      head.appendChild(label); head.appendChild(title); sec.appendChild(head);
      var wrap = document.createElement("div");
      wrap.className = "dv-extra-nav";
      BOOKS[m[1]].forEach(function (b) {
        var a = document.createElement("a");
        a.className = "dv-extra-link";
        a.href = b[1]; a.target = "_blank"; a.rel = "noopener";
        var t = document.createElement("span");
        t.className = "dv-extra-link-ar";
        t.textContent = b[0] + " (" + b[2] + ")";
        a.appendChild(t); wrap.appendChild(a);
      });
      sec.appendChild(wrap);
      var foot = main.querySelector("footer.dv-sitefoot");
      if (foot) main.insertBefore(sec, foot); else main.appendChild(sec);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
    setTimeout(add, 1500); setTimeout(add, 3500);
  } catch (e) {}
})();

/* Dentaverse dashboard link (2026-12-31): student dashboard only. The sponsors
   page is unlisted per Abdullah - no link from student-facing pages. */
(function () {
  try {
    var path = window.location.pathname.replace(/\/$/, "");
    if (path === "/dashboard" || path === "/sponsors") return;
    function add() {
      if (document.getElementById("dv-dashboard-link")) return;
      var main = document.querySelector("main");
      if (!main) return;
      var nav = document.createElement("nav");
      nav.id = "dv-dashboard-link";
      nav.setAttribute("dir", "rtl");
      nav.setAttribute("aria-label", "لوحة الطالب");
      nav.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:14px 12px;margin:18px auto;max-width:640px;font-family:inherit";
      function link(label, href) {
        var a = document.createElement("a");
        a.textContent = label; a.href = href;
        a.style.cssText = "padding:10px 16px;border-radius:999px;border:1px solid rgba(0,191,234,.55);color:inherit;text-decoration:none;font-weight:700;font-size:14px";
        return a;
      }
      nav.appendChild(link("لوحة الطالب", "/dashboard/"));
      var foot = main.querySelector("footer.dv-sitefoot");
      if (foot) main.insertBefore(nav, foot); else main.appendChild(nav);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
    setTimeout(add, 1500); setTimeout(add, 3500);
  } catch (e) {}
})();

/* Dentaverse global chapter redesign (2027-01-01): shared reading template layer.
   Applies to EVERY chapter page automatically via the shared ux-patch bundle;
   scientific content is untouched - presentation only. */
(function () {
  try {
    if (!/^\/[a-z-]+\/[a-z0-9-]*ch\d+\/?$/.test(window.location.pathname)) return;
    var root = document.documentElement;
    root.classList.add("dv-chapter-redesign");
    var css = [
      "html.dv-chapter-redesign{--dv-bg:#F8FAFC;--dv-card:#FFFFFF;--dv-ink:#1E293B;--dv-muted:#64748B;--dv-teal:#0D9488;--dv-teal-soft:rgba(13,148,136,.10);--dv-line:rgba(15,23,42,.08);--dv-shadow:0 1px 2px rgba(15,23,42,.05),0 8px 24px rgba(15,23,42,.06)}",
      "html.dv-chapter-redesign[data-theme=dark]{--dv-bg:#0B1220;--dv-card:#111C2E;--dv-ink:#E2E8F0;--dv-muted:#94A3B8;--dv-teal:#2DD4BF;--dv-teal-soft:rgba(45,212,191,.14);--dv-line:rgba(148,163,184,.16);--dv-shadow:0 1px 2px rgba(0,0,0,.3),0 8px 24px rgba(0,0,0,.35)}",
      "html.dv-chapter-redesign body{background:var(--dv-bg);color:var(--dv-ink);font-family:Inter,'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans Arabic',sans-serif;-webkit-font-smoothing:antialiased}",
      "html.dv-chapter-redesign main{max-width:760px;margin-inline:auto;padding-inline:18px}",
      "html.dv-chapter-redesign main p{font-size:16px;line-height:1.6;color:var(--dv-ink);margin:0 0 14px;max-width:68ch}",
      "html.dv-chapter-redesign main h1{font-size:clamp(26px,6vw,38px);line-height:1.2;letter-spacing:-.02em;font-weight:800;margin:18px 0 14px}",
      "html.dv-chapter-redesign main h2{font-size:clamp(20px,4.6vw,26px);line-height:1.3;letter-spacing:-.01em;font-weight:750;margin:30px 0 12px;padding-inline-start:12px;border-inline-start:4px solid var(--dv-teal)}",
      "html.dv-chapter-redesign main h3{font-size:17px;line-height:1.4;font-weight:700;color:var(--dv-teal);margin:22px 0 8px}",
      "html.dv-chapter-redesign main strong,html.dv-chapter-redesign main b{background:var(--dv-teal-soft);color:inherit;border-radius:6px;padding:0 5px;font-weight:700;box-decoration-break:clone;-webkit-box-decoration-break:clone}",
      "html.dv-chapter-redesign main ul,html.dv-chapter-redesign main ol{list-style:none;padding:0;margin:0 0 18px;display:grid;gap:10px}",
      "html.dv-chapter-redesign main li{background:var(--dv-card);border:1px solid var(--dv-line);border-radius:14px;box-shadow:var(--dv-shadow);padding:13px 16px;font-size:15.5px;line-height:1.6}",
      "html.dv-chapter-redesign main table{display:block;overflow-x:auto;background:var(--dv-card);border:1px solid var(--dv-line);border-radius:16px;box-shadow:var(--dv-shadow);padding:6px;margin:0 0 18px;border-collapse:separate}",
      "html.dv-chapter-redesign main th{background:var(--dv-teal-soft);color:var(--dv-teal);font-weight:750;text-align:start;padding:10px 12px;border-radius:10px}",
      "html.dv-chapter-redesign main td{padding:10px 12px;border-top:1px solid var(--dv-line);font-size:15px;line-height:1.55;vertical-align:top}",
      "html.dv-chapter-redesign main img{border-radius:16px;box-shadow:var(--dv-shadow);max-width:100%;height:auto}",
      "html.dv-chapter-redesign .dv-callout{background:var(--dv-teal-soft);border:1px solid var(--dv-line);border-inline-start:4px solid var(--dv-teal);border-radius:14px;padding:14px 16px;margin:0 0 16px}",
      "html.dv-chapter-redesign .dv-callout::before{content:attr(data-dv-badge);display:inline-block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--dv-teal);margin-bottom:6px}",
      "#dv-reading-progress{position:fixed;top:0;inset-inline:0;height:3px;background:transparent;z-index:9999}",
      "#dv-reading-progress>i{display:block;height:100%;width:0;background:var(--dv-teal);transition:width .12s linear}",
      "#dv-chapter-mini{position:sticky;top:0;z-index:999;background:color-mix(in srgb,var(--dv-bg) 88%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--dv-line);padding:9px 18px;font-size:13px;font-weight:700;color:var(--dv-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "@media (max-width:640px){html.dv-chapter-redesign main{padding-inline:14px}html.dv-chapter-redesign main p{font-size:15.5px}html.dv-chapter-redesign main li{padding:12px 14px}}",
      "@media (prefers-reduced-motion:reduce){#dv-reading-progress>i{transition:none}}"
    ].join("\n");
    var style = document.createElement("style");
    style.id = "dv-chapter-redesign-css";
    style.textContent = css;
    document.head.appendChild(style);

    function badgeFor(text) {
      var t = text.trim().toLowerCase();
      if (/^(why does this matter|ليه ده مهم|لماذا)/.test(t)) return "Why it matters";
      if (/(exam|امتحان|الغلطة اللي بتكلف)/.test(t.slice(0, 60))) return "Exam Tip";
      if (/(high yield|احفظها|مهم جدًا)/.test(t.slice(0, 60))) return "High Yield";
      if (/^(quick summary|summary|الخلاصة|ملخص)/.test(t)) return "Quick Summary";
      if (/^(tip|note|ملحوظة|تنبيه)/.test(t)) return "Note";
      return null;
    }
    function decorate() {
      var main = document.querySelector("main");
      if (!main) return;
      if (!document.getElementById("dv-reading-progress")) {
        var bar = document.createElement("div");
        bar.id = "dv-reading-progress";
        bar.setAttribute("aria-hidden", "true");
        bar.innerHTML = "<i></i>";
        document.body.appendChild(bar);
        var mini = document.createElement("div");
        mini.id = "dv-chapter-mini";
        mini.textContent = (document.title || "").replace(/\s*[—-]\s*Dentaverse Library.*$/, "");
        main.parentNode.insertBefore(mini, main);
        var fill = bar.firstChild;
        var onScroll = function () {
          var h = document.documentElement;
          var max = h.scrollHeight - h.clientHeight;
          fill.style.width = (max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0) + "%";
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      }
      var blocks = main.querySelectorAll("p, blockquote, section > div");
      for (var i = 0; i < blocks.length; i++) {
        var el = blocks[i];
        if (el.classList.contains("dv-callout") || el.querySelector("ul,ol,table")) continue;
        var badge = badgeFor(el.textContent || "");
        if (badge && (el.textContent || "").trim().length > 12) {
          el.classList.add("dv-callout");
          el.setAttribute("data-dv-badge", badge);
        }
      }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", decorate);
    else decorate();
    setTimeout(decorate, 1200);
    setTimeout(decorate, 3000);
  } catch (e) { /* reading first */ }
})();
