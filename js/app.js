(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var state = {
    lang: localStorage.getItem('ssonini-lang') || 'ko',
    filter: 'all',
    shown: 0,
    chunk: 16,
    list: []
  };

  function t(key) {
    var d = I18N[state.lang] || I18N.ko;
    if (d[key] !== undefined) return d[key];
    if (I18N.ko[key] !== undefined) return I18N.ko[key];
    return key;
  }

  /* ---------------- language ---------------- */
  function applyLang(lang, silent) {
    if (!I18N[lang]) lang = 'ko';
    state.lang = lang;
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.title = t('meta.title');
    var md = $('meta[name="description"]');
    if (md) md.setAttribute('content', t('meta.desc'));
    var ogt = $('meta[property="og:title"]');
    if (ogt) ogt.setAttribute('content', t('meta.title'));

    $$('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    $$('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    $$('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-setlang') === lang));
    });
    try { localStorage.setItem('ssonini-lang', lang); } catch (e) {}

    buildMarquee();
    updateAside();
    updateSliderText();
    updateFilterLabels();
    if (!silent) refreshAccordions();
  }

  function updateAside() {
    var a = $('#platesAside');
    if (a) a.textContent = t('archive.plates').replace('{n}', PHOTOS.length);
  }

  function updateFilterLabels() {
    $$('#filters button').forEach(function (b) {
      var s = b.querySelector('span');
      if (s) s.textContent = t('filter.' + b.getAttribute('data-filter'));
    });
  }

  /* ---------------- marquee ---------------- */
  function buildMarquee() {
    var track = $('#marqueeTrack');
    if (!track) return;
    var items = t('marquee').split('|');
    var one = items.map(function (txt) {
      return '<span class="marquee-item">' + txt + ' <i>\u2726</i></span>';
    }).join('');
    track.innerHTML = one + one;
  }

  /* ---------------- hero collage alts ---------------- */
  function heroAlts() {
    var caps = {
      ko: ['와인산타 케이크', '스노우볼 산타 케이크', '딸기트리 케이크'],
      en: ['Wine Santa cake', 'Snowball Santa cake', 'Strawberry Tree cake'],
      ja: ['ワインサンタケーキ', 'スノーボールサンタケーキ', 'いちごのツリーケーキ'],
      zh: ['红酒圣诞老人蛋糕', '雪球圣诞老人蛋糕', '草莓圣诞树蛋糕']
    }[state.lang] || [];
    $$('.collage .ph img').forEach(function (img, i) {
      img.alt = caps[i] || 'SSONINI CAKE';
    });
  }

  /* ---------------- slider ---------------- */
  var slider = { i: 0, n: 0, timer: null, paused: false };

  function buildSlider() {
    var track = $('#sliderTrack');
    var dots = $('#dots');
    if (!track) return;
    track.innerHTML = '';
    dots.innerHTML = '';
    slider.n = 0;
    FEATURED.forEach(function (f, idx) {
      var p = PHOTOS.filter(function (x) { return x.i === f.i; })[0];
      if (!p) return;
      var slide = document.createElement('div');
      slide.className = 'slide' + (idx === 0 ? ' is-active' : '');
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.innerHTML =
        '<div class="slide-media">' +
        '<img src="images/cake/' + p.s + '.jpg" alt="" width="' + p.w + '" height="' + p.h + '"' +
        (idx === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + '></div>' +
        '<div class="slide-body">' +
        '<svg class="slide-crown" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<path d="M2 18h20M3 18l1.6-9 4.2 3.4L12 5l3.2 7.4L19.4 9 21 18"/></svg>' +
        '<div class="slide-info">' +
        '<p class="slide-plate">PL. ' + String(p.i).padStart(3, '0') + '</p>' +
        '<p class="slide-script"></p>' +
        '</div>' +
        '<p class="slide-collection"></p>' +
        '<p class="slide-meta"><span class="slide-cat"></span> \u00b7 SSONINI CAKE</p>' +
        '</div>';
      slide.dataset.pi = p.i;
      slide.dataset.cat = p.c;
      slide.dataset.name = f.name || '';
      track.appendChild(slide);
      slider.n++;
    });

    for (var k = 0; k < slider.n; k++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('data-go', k);
      b.setAttribute('aria-label', 'Slide ' + (k + 1));
      dots.appendChild(b);
    }
    slider.i = 0;
    goSlide(0, true);
    updateSliderText();
    startAuto();
    preloadSlides();
  }

  function preloadSlides() {
    var run = function () {
      [].slice.call(document.querySelectorAll('#sliderTrack .slide img')).forEach(function (im) {
        if (im.loading === 'lazy') { im.loading = 'eager'; }
      });
    };
    if ('requestIdleCallback' in window) setTimeout(run, 1800);
    else setTimeout(run, 2500);
  }

  function updateSliderText() {
    $$('#sliderTrack .slide').forEach(function (s) {
      var script = s.querySelector('.slide-script');
      var cat = s.querySelector('.slide-cat');
      var col = s.querySelector('.slide-collection');
      if (script) script.textContent = s.dataset.name || t('slide.caption');
      if (cat) cat.textContent = t('filter.' + s.dataset.cat);
      if (col) col.textContent = t('slide.collection');
      var img = s.querySelector('img');
      if (img) img.alt = t('filter.' + s.dataset.cat) + ' cake';
    });
    updateCount();
  }

  function updateCount() {
    var c = $('#sliderCount');
    if (c) c.textContent = String(slider.i + 1).padStart(2, '0') + ' / ' + String(slider.n).padStart(2, '0');
  }

  function goSlide(i, silent) {
    if (!slider.n) return;
    slider.i = (i + slider.n) % slider.n;
    var track = $('#sliderTrack');
    track.style.transform = 'translateX(' + (-slider.i * 100) + '%)';
    $$('#sliderTrack .slide').forEach(function (s, k) {
      s.classList.toggle('is-active', k === slider.i);
      s.setAttribute('aria-hidden', String(k !== slider.i));
    });
    $$('#dots button').forEach(function (d, k) {
      d.setAttribute('aria-current', String(k === slider.i));
    });
    updateCount();
    if (!silent) restartAuto();
  }

  function startAuto() {
    if (reduce) return;
    stopAuto();
    slider.timer = setInterval(function () {
      if (!slider.paused) goSlide(slider.i + 1, true);
    }, 6200);
  }
  function stopAuto() { if (slider.timer) { clearInterval(slider.timer); slider.timer = null; } }
  function restartAuto() { if (!reduce) startAuto(); }

  function initSlider() {
    var sl = $('#slider');
    if (!sl) return;
    $('#prevBtn').addEventListener('click', function () { goSlide(slider.i - 1); });
    $('#nextBtn').addEventListener('click', function () { goSlide(slider.i + 1); });
    $('#dots').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-go]');
      if (b) goSlide(+b.getAttribute('data-go'));
    });
    sl.addEventListener('mouseenter', function () { slider.paused = true; });
    sl.addEventListener('mouseleave', function () { slider.paused = false; });
    sl.addEventListener('focusin', function () { slider.paused = true; });
    sl.addEventListener('focusout', function () { slider.paused = false; });
    document.addEventListener('visibilitychange', function () {
      slider.paused = document.hidden;
    });
    // swipe
    var x0 = null;
    sl.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    sl.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) goSlide(slider.i + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });
    sl.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { goSlide(slider.i - 1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { goSlide(slider.i + 1); e.preventDefault(); }
    });
  }

  /* ---------------- gallery ---------------- */
  function filtered() {
    if (state.filter === 'all') return PHOTOS;
    return PHOTOS.filter(function (p) { return p.c === state.filter; });
  }

  function buildFilters() {
    var box = $('#filters');
    if (!box) return;
    var cats = ['all', 'christmas', 'lettering', 'flower', 'character', 'celebration', 'dessert'];
    box.innerHTML = cats.map(function (c) {
      return '<button type="button" data-filter="' + c + '" aria-pressed="' +
        (c === state.filter) + '"><span></span></button>';
    }).join('');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (!b) return;
      state.filter = b.getAttribute('data-filter');
      $$('#filters button').forEach(function (x) {
        x.setAttribute('aria-pressed', String(x === b));
      });
      renderGallery(true);
    });
    updateFilterLabels();
  }

  function tileHTML(p, idx) {
    var cat = t('filter.' + p.c);
    return '<button class="tile" type="button" data-idx="' + idx + '" data-id="' + p.i + '"' +
      ' data-plate="PL. ' + String(p.i).padStart(3, '0') + '"' +
      ' aria-label="' + cat + ' cake, plate ' + p.i + '">' +
      '<img src="images/thumb/' + p.s + '.jpg" alt="' + cat + ' cake" width="' + p.w +
      '" height="' + p.h + '" loading="lazy" decoding="async"></button>';
  }

  function renderGallery(reset) {
    var g = $('#gallery');
    var list = filtered();
    state.list = list;
    if (reset) { g.innerHTML = ''; state.shown = 0; }
    var end = Math.min(list.length, state.shown + state.chunk);
    var html = '';
    for (var k = state.shown; k < end; k++) html += tileHTML(list[k], k);
    if (html) g.insertAdjacentHTML('beforeend', html);
    state.shown = end;

    var more = $('#moreBtn');
    if (more) more.style.display = end < list.length ? 'inline-block' : 'none';
    if (!list.length) {
      g.innerHTML = '<p class="gallery-empty">' + t('archive.empty') + '</p>';
      if (more) more.style.display = 'none';
    }
    layoutMasonry();
  }

  function layoutMasonry() {
    var g = $('#gallery');
    if (!g) return;
    var tiles = $$('.tile', g);
    if (!tiles.length) return;
    var cs = getComputedStyle(g);
    var gap = parseFloat(cs.columnGap) || 14;
    var rowH = parseFloat(cs.gridAutoRows) || 8;
    var colW = tiles[0].getBoundingClientRect().width;
    if (!colW) return;
    tiles.forEach(function (tile) {
      var p = PHOTOS.filter(function (x) { return x.i === +tile.getAttribute('data-id'); })[0];
      if (!p) return;
      var h = colW * (p.h / p.w);
      var span = Math.max(2, Math.ceil((h + gap) / (rowH + gap)));
      tile.style.gridRowEnd = 'span ' + span;
    });
  }

  function initGallery() {
    buildFilters();
    renderGallery(true);
    $('#moreBtn').addEventListener('click', function () { renderGallery(false); });
    $('#gallery').addEventListener('click', function (e) {
      var tile = e.target.closest('.tile');
      if (tile) openLb(+tile.getAttribute('data-idx'));
    });
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(layoutMasonry, 140);
    });
  }

  /* ---------------- lightbox ---------------- */
  var lb = { i: 0, last: null };

  function openLb(idx) {
    if (!state.list.length) return;
    lb.i = (idx + state.list.length) % state.list.length;
    lb.last = document.activeElement;
    $('#lightbox').classList.add('open');
    document.body.classList.add('lb-open');
    paintLb();
    $('#lbClose').focus();
  }

  function paintLb() {
    var p = state.list[lb.i];
    if (!p) return;
    var img = $('#lbImg');
    img.src = 'images/cake/' + p.s + '.jpg';
    img.width = p.w; img.height = p.h;
    img.alt = t('filter.' + p.c) + ' cake';
    $('#lbPlate').textContent = 'PL. ' + String(p.i).padStart(3, '0') + ' / ' + String(state.list.length).padStart(3, '0');
    $('#lbScript').textContent = t('slide.caption');
    var nx = state.list[(lb.i + 1) % state.list.length];
    var pv = state.list[(lb.i - 1 + state.list.length) % state.list.length];
    [nx, pv].forEach(function (x) { if (x) { var im = new Image(); im.src = 'images/cake/' + x.s + '.jpg'; } });
  }

  function moveLb(d) {
    lb.i = (lb.i + d + state.list.length) % state.list.length;
    paintLb();
  }

  function closeLb() {
    $('#lightbox').classList.remove('open');
    document.body.classList.remove('lb-open');
    if (lb.last && lb.last.focus) lb.last.focus();
  }

  function initLb() {
    $('#lbClose').addEventListener('click', closeLb);
    $('#lbPrev').addEventListener('click', function () { moveLb(-1); });
    $('#lbNext').addEventListener('click', function () { moveLb(1); });
    $('#lightbox').addEventListener('click', function (e) {
      if (e.target.id === 'lightbox' || e.target.classList.contains('lb-stage')) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (!$('#lightbox').classList.contains('open')) return;
      if (e.key === 'Escape') { closeLb(); }
      if (e.key === 'ArrowLeft') { moveLb(-1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { moveLb(1); e.preventDefault(); }
    });
    var x0 = null, y0 = null;
    var box = $('#lightbox');
    box.addEventListener('touchstart', function (e) {
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      var dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) moveLb(dx < 0 ? 1 : -1);
      x0 = null;
    }, { passive: true });
  }

  /* ---------------- tabs ---------------- */
  function initTabs() {
    var tabs = $$('.tablist button[role="tab"]');
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabs.forEach(function (b) {
          var on = b === btn;
          b.setAttribute('aria-selected', String(on));
          var panel = document.getElementById(b.getAttribute('aria-controls'));
          if (panel) panel.setAttribute('data-active', String(on));
        });
        refreshAccordions();
      });
    });
  }

  /* ---------------- accordion ---------------- */
  function initAcc() {
    $$('.acc-item').forEach(function (item) {
      var q = item.querySelector('.acc-q');
      var a = item.querySelector('.acc-a');
      q.addEventListener('click', function () {
        var open = item.classList.contains('open');
        $$('.acc-item').forEach(function (o) {
          o.classList.remove('open');
          var oa = o.querySelector('.acc-a');
          if (oa) oa.style.maxHeight = '0px';
          o.querySelector('.acc-q').setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          item.classList.add('open');
          a.style.maxHeight = a.scrollHeight + 40 + 'px';
          q.setAttribute('aria-expanded', 'true');
        }
      });
      q.setAttribute('aria-expanded', 'false');
    });
  }

  function refreshAccordions() {
    var open = $('.acc-item.open');
    if (open) {
      var a = open.querySelector('.acc-a');
      if (a) { a.style.maxHeight = 'none'; var h = a.scrollHeight; a.style.maxHeight = h + 40 + 'px'; }
    }
  }

  /* ---------------- reveal ---------------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    $$('.lang button').forEach(function (b) {
      b.addEventListener('click', function () {
        applyLang(b.getAttribute('data-setlang'));
        heroAlts();
        renderGallery(true);
      });
    });

    buildSlider();
    initSlider();
    initGallery();
    initLb();
    initTabs();
    initAcc();
    initReveal();
    applyLang(state.lang, true);
    heroAlts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
