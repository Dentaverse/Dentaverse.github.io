/* Old or unknown addresses never show a 404 page: the deleted chemistry
   section and anything unrecognised go quietly to the home page. Known
   app-only routes (exam subjects, flashcards, plan, subject and print
   topics, the epithelium chapter) have no static file, so they are left
   for the app to render. Biochemistry is a different, live subject and
   is untouched: only a whole "chemistry" path segment redirects. */
(function () {
  try {
    var m = location.search.match(/[?&]dv=([^&]*)/);
    if (m) {
      var dv = decodeURIComponent(m[1]).toLowerCase();
      if (!/(^|\/)chemistry($|[-\/])/.test(dv)) return;
      location.replace('/');
      return;
    }
    var path = decodeURIComponent(location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
    var seg = path.split('/').filter(Boolean);
    for (var i = 0; i < seg.length; i++) {
      if (seg[i] === 'chemistry' || seg[i].indexOf('chemistry-') === 0) { location.replace('/'); return; }
    }
    var appRoutes = [
      /^\/c$/,
      /^\/flashcards?(\/.*)?$/,
      /^\/plan(\/.*)?$/,
      /^\/subject\/(anatomy|biochemistry|biology|hospital-management|physiology)(\/.*)?$/,
      /^\/exam\/(anatomy|biochemistry|biology|english|histology|hospital-management|human-rights|physiology|quality-in-dentistry|all|papers)$/,
      /^\/histology\/epithelium(\/(quiz|sheet))?$/,
      /^\/print\/(blood|bone|cartilage|cell|circulatory|connective|epithelium|lymphatic|microscopy|muscular|nervous|quality|skin)(\/.*)?$/
    ];
    for (var j = 0; j < appRoutes.length; j++) if (appRoutes[j].test(path)) return;
    location.replace('/');
  } catch (e) { location.replace('/'); }
})();
