/* About Us: the timeline slides sideways while the page scrolls down,
   and the giant 1989 drifts apart in the hero. */
(function () {
  'use strict';
  var clamp = SP.clamp;
  var tl = document.querySelector('[data-hscroll]'), track = tl && tl.querySelector('.tl__track');
  var hero = document.querySelector('.au-hero__year');
  var travel = 0;

  function layout() {
    if (!tl) return;
    var narrow = window.innerWidth < 760;
    tl.classList.toggle('is-static', SP.reduced || narrow);
    if (SP.reduced || narrow) { tl.style.removeProperty('--tl-h'); return; }
    travel = Math.max(0, track.scrollWidth - window.innerWidth);
    tl.style.setProperty('--tl-h', (window.innerHeight + travel) + 'px');   // one pixel of scroll per pixel of travel
  }
  var ticking = false;
  function update() {
    ticking = false;
    if (hero && !SP.reduced) hero.style.setProperty('--ys', Math.min(window.scrollY, 900) * 0.35 + 'px');
    if (!tl || tl.classList.contains('is-static')) return;
    var r = tl.getBoundingClientRect();
    var p = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
    tl.style.setProperty('--tx', (-travel * p).toFixed(1) + 'px');
    tl.style.setProperty('--tp', p.toFixed(3));
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { layout(); update(); });
  layout(); update();
  // fonts and the photo change the track's width once they arrive
  window.addEventListener('load', function () { layout(); update(); });
})();
