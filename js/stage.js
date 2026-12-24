/* Picks what sits behind the page.
   Desktop: a still image straight away, then the 3D scene (js/scene.js) once the page has loaded.
   Phones, data saver and browsers without WebGL: still images only, one per section, fetched as you reach
   them. The 3D code and models are never downloaded there. */
(function () {
  'use strict';
  var root = document.documentElement, box = document.getElementById('stills');
  var phone = window.matchMedia('(max-width: 900px)').matches;
  var saver = navigator.connection && navigator.connection.saveData;
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-stage]'));

  function stills() {
    if (root.classList.contains('stills')) return;
    root.classList.add('stills');
    var imgs = [box.querySelector('img')], current = 0, queued = false;
    function get(i) {
      if (imgs[i]) return imgs[i];
      var im = new Image(); im.alt = ''; im.decoding = 'async';
      im.src = 'assets/stills/' + (phone ? 'phone' : 'desk') + '-' + i + '.webp';
      box.appendChild(im); imgs[i] = im; return im;
    }
    function show(i) {
      if (i === current) return;
      current = i;
      imgs.forEach(function (im, j) { im.classList.toggle('is-on', j === i); });
    }
    function update() {
      queued = false;
      var h = window.innerHeight;
      sections.forEach(function (s) {
        var r = s.getBoundingClientRect(), i = +s.dataset.stage;
        if (r.top < h * 2 && r.bottom > -h) get(i);
        if (r.top <= h / 2 && r.bottom > h / 2) show(i);
      });
    }
    imgs[0].classList.add('is-on');
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  if (phone || saver) { stills(); return; }
  function start() { import('./scene.js?v=15').catch(function () { stills(); }); }
  var idle = window.requestIdleCallback || function (f) { setTimeout(f, 200); };
  if (document.readyState === 'complete') idle(start); else window.addEventListener('load', function () { idle(start); });
})();
