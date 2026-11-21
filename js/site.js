/* Prashanth Kathiresan · portfolio
   1. The flow line draws itself as you scroll (plotter pen).
   2. Each before/after dimension re-measures to its redline when it enters view.
   3. The station nearest the reading line turns red.
   Everything is visible without JavaScript; this only adds motion. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dims = document.querySelectorAll('.dim');
  var stations = document.querySelectorAll('.station');

  // ---- 2. Dimensions ----
  if (reduce || !('IntersectionObserver' in window)) {
    dims.forEach(function (d) { d.classList.add('is-measured'); });
  } else {
    var dimObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-measured');
          dimObs.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -25% 0px', threshold: 0.6 });
    dims.forEach(function (d) { dimObs.observe(d); });
  }

  // ---- 3. Active station ----
  if ('IntersectionObserver' in window) {
    var stObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        e.target.classList.toggle('is-active', e.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    stations.forEach(function (s) { stObs.observe(s); });
  }

  // ---- 1. Flow line ----
  var ink = document.querySelector('.rail-ink');
  var flow = document.querySelector('.flow');
  if (!ink || !flow || reduce) return;

  function drawWith(Motion) {
    // Pen tip sits 60% down the viewport while the flow passes through it.
    Motion.scroll(
      Motion.animate(ink, { transform: ['scaleY(0)', 'scaleY(1)'] }, { ease: 'linear' }),
      { target: flow, offset: ['start 60%', 'end 60%'] }
    );
  }

  function fallback() {
    function update() {
      var r = flow.getBoundingClientRect();
      var pen = window.innerHeight * 0.6;
      var p = Math.min(1, Math.max(0, (pen - r.top) / r.height));
      ink.style.transform = 'scaleY(' + p + ')';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  if (window.Motion && window.Motion.scroll) drawWith(window.Motion);
  else fallback();
})();
