/* Scroll stories: a section pins while you scroll through its steps.
   Each .story has .story-step items and a .story-visual whose data-step
   drives CSS transitions. GSAP ScrollTrigger pins and reports progress;
   phones and reduced-motion users get the steps stacked, with the final visual. */
(function () {
  'use strict';
  var stories = Array.prototype.slice.call(document.querySelectorAll('.story'));
  if (!stories.length) return;

  function setStep(story, i) {
    if (story._step === i) return;
    var prev = story._step; story._step = i;
    story.querySelectorAll('.story-step').forEach(function (s, j) { s.classList.toggle('is-on', j === i); s.classList.toggle('is-past', j < i); });
    story.querySelectorAll('.story-visual').forEach(function (v) { v.setAttribute('data-step', i); });
    story.querySelectorAll('[data-count-steps]').forEach(function (el) { countTo(el, i, prev); });
  }

  // numbers that change between steps count to their new value
  function countTo(el, i, prev) {
    var vals = el.getAttribute('data-count-steps').split(',').map(Number), to = vals[Math.min(i, vals.length - 1)];
    var from = prev === undefined ? to : vals[Math.min(prev, vals.length - 1)];
    var suf = el.getAttribute('data-suffix') || '';
    if (window.gsap && from !== to && !reduced()) {
      var o = { v: from };
      window.gsap.to(o, { v: to, duration: 0.9, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v) + suf; } });
    } else el.textContent = to + suf;
  }
  function reduced() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // dot matrices: draw N dots once; CSS reveals them per step
  document.querySelectorAll('.dots[data-n]').forEach(function (d) {
    var n = +d.getAttribute('data-n'), frag = document.createDocumentFragment();
    for (var k = 0; k < n; k++) { var i = document.createElement('i'); i.style.setProperty('--k', k / n); frag.appendChild(i); }
    d.appendChild(frag);
  });

  function staticMode() {
    stories.forEach(function (s) { s.classList.add('story-static'); setStep(s, s.querySelectorAll('.story-step').length - 1); });
  }

  // GSAP (118 KB) is fetched only where the stories pin: wide screens without reduced motion
  if (!window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)').matches) { staticMode(); return; }
  function get(src) {
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  get('js/vendor/gsap.min.js').then(function () { return get('js/vendor/ScrollTrigger.min.js'); }).then(pinStories, staticMode);

  function pinStories() {
  gsap.registerPlugin(ScrollTrigger);

  var mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
    stories.forEach(function (story) {
      story.classList.remove('story-static');
      var pin = story.querySelector('.story-pin'), steps = story.querySelectorAll('.story-step').length;
      var bar = story.querySelector('.story-progress i');
      setStep(story, 0);
      ScrollTrigger.create({
        trigger: pin,
        start: 'top top',
        end: function () { return '+=' + Math.round(window.innerHeight * 0.85 * steps); },
        pin: true,
        anticipatePin: 1,
        snap: { snapTo: 1 / (steps - 1), duration: { min: 0.2, max: 0.5 }, delay: 0.08, ease: 'power2.out' },
        onUpdate: function (self) {
          setStep(story, Math.min(steps - 1, Math.round(self.progress * (steps - 1))));
          if (bar) bar.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')';
        }
      });
    });
    return function () { stories.forEach(function (s) { s._step = undefined; }); };
  });
  mm.add('(max-width: 899px), (prefers-reduced-motion: reduce)', function () { staticMode(); });

  // fonts and images change layout: recalculate pin positions once they settle
  if (document.readyState !== 'complete') window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  // pinning adds height above later sections, so land a #link again if the page opened on one
  var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (target) { ScrollTrigger.refresh(); target.scrollIntoView({ behavior: 'instant' }); }
  }
})();
