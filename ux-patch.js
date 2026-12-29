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
      copy.addEventListener("click", function (e) {
        e.preventDefault();
        try { navigator.clipboard.writeText(url); copy.textContent = "اتنسخ ✓"; } catch (err) {}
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

/* Dentaverse quality-ch05 video (2026-12-29): Patient Safety and Types of Error
   was the only chapter of 101 with no explanation video in vmperf164. Restoring
   the Arabic lecture that was mapped to this chapter before (medical errors -
   causes of medical errors, quality channel, 36:14), embedded from its original
   YouTube channel. Defensive: only on this chapter, only if no video is present.
   Port to build source: add youtube id n0Fq246iI1s to quality-ch05 in the
   chapter video map, then this block can be removed. */
(function () {
  try {
    if (!/^\/quality-in-dentistry\/quality-ch05\/?$/.test(window.location.pathname)) return;
    function add() {
      if (document.getElementById("dv-chapter-video")) return;
      if (document.querySelector('iframe[src*="youtube"], iframe[src*="youtu.be"]')) return;
      var main = document.querySelector("main");
      if (!main) return;
      var sec = document.createElement("section");
      sec.id = "dv-chapter-video";
      sec.className = "file-group";
      sec.setAttribute("dir", "rtl");
      var head = document.createElement("hgroup");
      head.className = "file-group-head";
      var label = document.createElement("p");
      label.className = "file-group-label";
      label.textContent = "شرح بالفيديو";
      var title = document.createElement("h2");
      title.className = "file-group-heading";
      title.textContent = "فيديو شرح الشابتر";
      head.appendChild(label); head.appendChild(title); sec.appendChild(head);
      var wrap = document.createElement("div");
      wrap.style.cssText = "position:relative;width:100%;max-width:720px;margin:0 auto;aspect-ratio:16/9";
      var frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/n0Fq246iI1s";
      frame.title = "medical errors — أسباب الأخطاء الطبية";
      frame.loading = "lazy";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      frame.allowFullscreen = true;
      frame.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:12px";
      wrap.appendChild(frame); sec.appendChild(wrap);
      var p = document.createElement("p");
      p.style.cssText = "text-align:center;margin:10px 0 0;font-size:14px";
      var a = document.createElement("a");
      a.href = "https://www.youtube.com/watch?v=n0Fq246iI1s";
      a.target = "_blank"; a.rel = "noopener";
      a.textContent = "medical errors — أسباب الأخطاء الطبية (quality channel)";
      p.appendChild(a); sec.appendChild(p);
      var foot = main.querySelector("footer.dv-sitefoot");
      if (foot) main.insertBefore(sec, foot); else main.appendChild(sec);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
    setTimeout(add, 1500); setTimeout(add, 3500);
  } catch (e) {}
})();
