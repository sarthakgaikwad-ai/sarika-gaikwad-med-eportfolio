/* =====================================================================
   Sarika Govind Gaikwad · M.Ed. e-Portfolio
   Hash router · mobile navigation drawer · gallery filter · lightbox
   No external dependencies. Works offline (file://).
   ===================================================================== */
(function () {
  'use strict';

  var VIEWS = [
    ['home', 'Home'],
    ['about', 'About Myself'],
    ['philosophy', 'Teaching Philosophy'],
    ['journey', 'Academic Journey'],
    ['research', 'Research & Academic Writing'],
    ['practicals', 'Academic Practicals & Assignments'],
    ['internship', 'Internship & Field Experiences'],
    ['achievements', 'Achievements & Certifications'],
    ['goals', 'Future Goals & Action Plan'],
    ['gallery', 'Gallery'],
    ['contact', 'Contact']
  ];
  var IDS = VIEWS.map(function (v) { return v[0]; });
  var BASE_TITLE = 'Sarika Govind Gaikwad · M.Ed. e-Portfolio';

  var views = Array.prototype.slice.call(document.querySelectorAll('main .view'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var crumb = document.getElementById('crumbCurrent');
  var main = document.getElementById('main');
  var menuBtn = document.getElementById('menuBtn');
  var scrim = document.getElementById('drawerScrim');
  var skipLink = document.getElementById('skipLink');
  var current = null;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function titleFor(id) {
    for (var i = 0; i < VIEWS.length; i++) { if (VIEWS[i][0] === id) return VIEWS[i][1]; }
    return 'Home';
  }
  function idFromHash() {
    var raw = (location.hash || '').replace(/^#\/?/, '').split('?')[0].toLowerCase();
    return IDS.indexOf(raw) !== -1 ? raw : null;
  }

  /* ---------- Mobile drawer ---------- */
  function drawerOpen() { return document.body.classList.contains('drawer-open'); }
  function openDrawer() {
    document.body.classList.add('drawer-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close navigation');
    scrim.setAttribute('aria-hidden', 'false');
  }
  function closeDrawer() {
    if (!drawerOpen()) return;
    document.body.classList.remove('drawer-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open navigation');
    scrim.setAttribute('aria-hidden', 'true');
  }
  menuBtn.addEventListener('click', function () { if (drawerOpen()) { closeDrawer(); } else { openDrawer(); } });
  scrim.addEventListener('click', closeDrawer);
  navLinks.forEach(function (a) {
    a.addEventListener('click', function () {
      closeDrawer();
      if (a.getAttribute('data-nav') === current) window.scrollTo(0, 0);
    });
  });

  /* ---------- Section navigation (prev / next), built once ---------- */
  views.forEach(function (view) {
    var id = view.id.replace(/^view-/, '');
    var idx = IDS.indexOf(id);
    if (idx === -1) return;
    var nav = document.createElement('nav');
    nav.className = 'view-nav';
    nav.setAttribute('aria-label', 'Section navigation');
    var html = '';
    if (idx > 0) {
      var p = VIEWS[idx - 1];
      html += '<a class="vn-link vn-prev" href="#/' + p[0] + '"><span>&larr; Previous</span><strong>' + esc(p[1]) + '</strong></a>';
    } else {
      html += '<span class="vn-spacer" aria-hidden="true"></span>';
    }
    if (idx < VIEWS.length - 1) {
      var n = VIEWS[idx + 1];
      html += '<a class="vn-link vn-next" href="#/' + n[0] + '"><span>Next &rarr;</span><strong>' + esc(n[1]) + '</strong></a>';
    } else {
      html += '<a class="vn-link vn-next" href="#/home"><span>Back to</span><strong>Home &uarr;</strong></a>';
    }
    nav.innerHTML = html;
    view.appendChild(nav);
  });

  /* ---------- Router ---------- */
  function setView(id, opts) {
    opts = opts || {};
    if (IDS.indexOf(id) === -1) id = 'home';
    views.forEach(function (v) { v.classList.toggle('active', v.id === 'view-' + id); });
    navLinks.forEach(function (a) {
      var on = a.getAttribute('data-nav') === id;
      a.classList.toggle('active', on);
      if (on) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
    });
    if (crumb) crumb.textContent = titleFor(id);
    document.title = id === 'home' ? BASE_TITLE : titleFor(id) + ' · ' + BASE_TITLE;
    var changed = current !== id;
    current = id;
    closeDrawer();
    closeLightbox();
    if (changed && opts.scroll !== false && window.scrollY > 0) {
      window.scrollTo(0, 0);
    }
  }
  function applyRoute(opts) {
    var id = idFromHash();
    if (id) { setView(id, opts); return true; }
    if (!location.hash || location.hash === '#' || location.hash === '#/') {
      setView('home', opts);
      return true;
    }
    return false;
  }
  window.addEventListener('hashchange', function () { applyRoute(); });

  if (!applyRoute({ scroll: false })) {
    setView('home', { scroll: false });
  }

  if (skipLink) {
    skipLink.addEventListener('click', function (e) {
      e.preventDefault();
      if (main) {
        main.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }
    });
  }

  /* Close the drawer automatically when the viewport returns to desktop width */
  if (window.matchMedia) {
    var mq = window.matchMedia('(min-width: 981px)');
    var onMq = function (e) { if (e.matches) closeDrawer(); };
    if (mq.addEventListener) { mq.addEventListener('change', onMq); } else if (mq.addListener) { mq.addListener(onMq); }
  }
  window.addEventListener('resize', function () { if (window.innerWidth > 980) closeDrawer(); });

  /* ---------- Gallery filter ---------- */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var pracFigures = Array.prototype.slice.call(document.querySelectorAll('.prac-figure'));
  var galleryStatus = document.getElementById('galleryStatus');

  function applyFilter(cat) {
    var shown = 0;
    galleryItems.forEach(function (item) {
      var show = cat === 'all' || item.getAttribute('data-cat') === cat;
      item.classList.toggle('is-hidden', !show);
      if (show) shown++;
    });
    filterBtns.forEach(function (b) {
      var on = b.getAttribute('data-filter') === cat;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (galleryStatus) {
      galleryStatus.textContent = shown + (shown === 1 ? ' image' : ' images') + ' shown';
    }
  }
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbCount = document.getElementById('lbCount');
  var lbPrivacy = document.getElementById('lbPrivacy');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var lbList = [];
  var lbIndex = 0;
  var lastFocus = null;

  function visibleGalleryItems() {
    return galleryItems.filter(function (item) { return !item.classList.contains('is-hidden'); });
  }
  function renderLightbox() {
    var item = lbList[lbIndex];
    if (!item) return;
    var img = item.querySelector('img');
    var cap = item.querySelector('figcaption p');
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.getAttribute('alt') || '';
    lbCap.textContent = cap ? cap.textContent : '';
    lbCount.textContent = 'Image ' + (lbIndex + 1) + ' of ' + lbList.length;
    lbPrivacy.hidden = item.getAttribute('data-privacy') !== '1';
  }
  function openLightbox(item, list) {
    lbList = list || visibleGalleryItems();
    lbIndex = lbList.indexOf(item);
    if (lbIndex === -1) return;
    lastFocus = document.activeElement;
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    lbClose.focus();
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    lbImg.removeAttribute('src');
    lbImg.alt = '';
    if (lastFocus && typeof lastFocus.focus === 'function') { lastFocus.focus(); }
    lastFocus = null;
  }
  function stepLightbox(dir) {
    if (!lightbox || lightbox.hidden || !lbList.length) return;
    lbIndex = (lbIndex + dir + lbList.length) % lbList.length;
    renderLightbox();
  }

  galleryItems.forEach(function (item) {
    var btn = item.querySelector('.gallery-btn');
    if (btn) { btn.addEventListener('click', function () { openLightbox(item); }); }
  });
  pracFigures.forEach(function (item) {
    var btn = item.querySelector('.prac-shot');
    if (btn) { btn.addEventListener('click', function () { openLightbox(item, pracFigures); }); }
  });
  if (lightbox) {
    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', function () { stepLightbox(-1); });
    lbNext.addEventListener('click', function () { stepLightbox(1); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.hidden) {
        if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
        else if (e.key === 'Tab') {
          /* keep keyboard focus inside the dialog */
          var focusables = [lbClose, lbPrev, lbNext];
          var i = focusables.indexOf(document.activeElement);
          e.preventDefault();
          if (i === -1) { focusables[0].focus(); return; }
          if (e.shiftKey) { focusables[(i - 1 + focusables.length) % focusables.length].focus(); }
          else { focusables[(i + 1) % focusables.length].focus(); }
        }
        return;
      }
      if (e.key === 'Escape' && drawerOpen()) {
        closeDrawer();
        menuBtn.focus();
      }
    });
  }
})();
