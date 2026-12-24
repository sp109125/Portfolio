/* Prashanth Kathiresan · portfolio
   Page behavior that is not 3D: section rail, entrances, counters,
   tilting Baja cards and the playable guitar. Works without the 3D. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Entrances + counters ----
  var revealables = document.querySelectorAll('.copy, .result, .card, .hobby, .shot');
  revealables.forEach(function (el) { el.classList.add('reveal'); });

  function countUp(el) {
    var to = parseFloat(el.dataset.count), pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) return;
    var t0 = performance.now(), dur = 1400;
    (function tick(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + Math.round(to * e) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        e.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: 0.18 });
    revealables.forEach(function (el) { io.observe(el); });

    // Section rail: every section carries data-stage, and each stage maps to one dot
    var dots = Array.prototype.slice.call(document.querySelectorAll('.rail a'));
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.topnav [data-nav]'));
    var railIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var s = +e.target.getAttribute('data-stage');
        // featured work and results share the factory with the hero, but belong to Work
        var isWork = s === 1 || (s === 0 && e.target.id !== 'top');
        var dot = isWork ? 1 : e.target.id === 'about' ? 5 : s;
        dots.forEach(function (d, i) { d.classList.toggle('is-on', i === dot); });
        // top bar: Work covers the work sections; About and Contact are their own sections
        var here = isWork ? 'work' : (e.target.id === 'about' || e.target.id === 'contact') ? e.target.id : '';
        navLinks.forEach(function (a) {
          if (a.getAttribute('data-nav') === here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('[data-stage]').forEach(function (s) { railIo.observe(s); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ---- Baja cards tilt toward the pointer ----
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add('is-tilting');
        card.style.transform = 'perspective(900px) rotateY(' + (x * 16) + 'deg) rotateX(' + (-y * 16) + 'deg) scale(1.06)';
        card.style.zIndex = 2;
      });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('is-tilting');
        card.style.transform = ''; card.style.zIndex = '';
      });
    });
  }

  // ---- Playable guitar (Karplus–Strong plucked string) ----
  var ctx = null;
  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function pluck(freq, when, gain) {
    var ac = audio(); if (!ac) return;
    var sr = ac.sampleRate, dur = 2.6, len = Math.floor(sr * dur);
    var buf = ac.createBuffer(1, len, sr), d = buf.getChannelData(0);
    var period = Math.round(sr / freq), ring = new Float32Array(period);
    for (var i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
    var idx = 0, prev = 0;
    for (var n = 0; n < len; n++) {
      var cur = ring[idx];
      var next = 0.996 * 0.5 * (cur + prev);
      prev = cur; ring[idx] = next; d[n] = cur;
      idx = (idx + 1) % period;
    }
    var src = ac.createBufferSource(), g = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 3200;
    g.gain.value = gain || 0.35;
    src.buffer = buf; src.connect(lp); lp.connect(g); g.connect(ac.destination);
    src.start(ac.currentTime + (when || 0));
  }
  function ring(btn) {
    btn.classList.remove('is-ringing'); void btn.offsetWidth; btn.classList.add('is-ringing');
  }

  var strings = Array.prototype.slice.call(document.querySelectorAll('.string'));
  var board = document.querySelector('.fretboard');
  var down = false, last = null;
  strings.forEach(function (s) {
    s.addEventListener('click', function () { pluck(parseFloat(s.dataset.f)); ring(s); });
  });
  if (board) {
    board.addEventListener('pointerdown', function (e) { down = true; last = null; board.setPointerCapture && board.setPointerCapture(e.pointerId); });
    window.addEventListener('pointerup', function () { down = false; last = null; });
    board.addEventListener('pointermove', function (e) {
      var hover = e.pointerType === 'mouse';
      if (!down && !(hover && ctx)) return;      // mouse hover strums only after the first click unlocks audio
      var el = document.elementFromPoint(e.clientX, e.clientY);
      var s = el && el.closest ? el.closest('.string') : null;
      if (s && s !== last) { last = s; pluck(parseFloat(s.dataset.f), 0, 0.28); ring(s); }
    });
  }
  // G major, strummed low to high
  var chord = [98.0, 123.47, 146.83, 196.0, 246.94, 392.0];
  var strum = document.querySelector('.strum');
  if (strum) strum.addEventListener('click', function () {
    chord.forEach(function (f, i) { pluck(f, i * 0.035, 0.22); setTimeout(function () { ring(strings[i]); }, i * 35); });
  });

  // ---- Work explorer: discipline buttons filter the project library; ?filter= makes a view shareable ----
  var exBar = document.querySelector('.ex-filters');
  if (exBar) {
    var exItems = Array.prototype.slice.call(document.querySelectorAll('.lib-item'));
    var exIntros = Array.prototype.slice.call(document.querySelectorAll('.ex-intro'));
    var exCount = document.getElementById('ex-count');
    var exNames = { all: '', mfg: 'Manufacturing', auto: 'Automation', intel: 'Intelligence', quality: 'Quality & Projects' };
    var applyFilter = function (f, push) {
      if (!(f in exNames)) f = 'all';
      var shown = 0;
      exItems.forEach(function (it) { var on = f === 'all' || it.dataset.cat === f; it.hidden = !on; if (on) shown++; });
      exIntros.forEach(function (el) { el.hidden = el.dataset.for !== f; });
      exBar.querySelectorAll('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === f)); });
      exCount.textContent = 'Showing ' + shown + ' of ' + exItems.length + ' projects' + (f === 'all' ? '' : ' · ' + exNames[f]);
      if (push) {
        var url = new URL(window.location.href);
        if (f === 'all') url.searchParams.delete('filter'); else url.searchParams.set('filter', f);
        history.replaceState(null, '', url);
      }
    };
    exBar.hidden = false;
    exBar.addEventListener('click', function (e) { var b = e.target.closest('[data-filter]'); if (b) applyFilter(b.dataset.filter, true); });
    applyFilter(new URLSearchParams(window.location.search).get('filter') || 'all', false);
    // a link to one project (e.g. from a factory hotspot) clears the filter so the project is visible
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#p-"]');
      var target = a && document.querySelector(a.getAttribute('href'));
      if (target && target.hidden) applyFilter('all', true);
    }, true);
  }
})();
