/* ═══════════════════════════════════════════════════════════
   Story mode for the home page's opening.

   Each scroll gesture (wheel, trackpad, swipe, arrow key) glides to the
   next scene:
     0  the welcome
     1  the logo has become the Earth and spun once
     2  "House of premium quality pigments"
     3  the blue pigments section, oceans poured into the heap
     4  the green pigments section, land poured into the heap
   Past the last scene, the page scrolls normally. Scrolling up is always
   the browser's own free scroll: no snapping and no waiting.

   The first scene plays in two parts, so each gets its own time: the logo
   bends into the Earth, then the Earth turns once at an even, unhurried pace.

   A scroll made while a scene is still moving is remembered and played next
   (one at most), so nothing feels ignored, yet one long flick or trackpad
   momentum still moves only one scene at a time.
   Off with reduced motion, and when the WebGL story isn't running.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var intro = document.querySelector('.intro');
  var blue = document.querySelector('.pig--blue'), green = document.querySelector('.pig--green');
  if (!intro || !blue || !green) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var QUIET = 160;          // ms without wheel input that ends a gesture
  var REST = 200;           // ms pause after a scene lands before the next one starts
  var FORM_MS = 1100;       // scene 1, part one: the logo bends into the Earth
  var SPIN_MS = 2100;       // scene 1, part two: the Earth's one turn
  var off = function () { return document.documentElement.classList.contains('no-webgl'); };

  var pos = function (el, p) {
    var top = el.getBoundingClientRect().top + window.scrollY;
    return Math.round(top + p * Math.max(0, el.offsetHeight - window.innerHeight));
  };
  // where each scene sits, as a scroll position (pinned progress, as the globe reads it)
  function stops() { return [0, pos(intro, 0.505), pos(intro, 0.85), pos(blue, 0.82), pos(green, 0.86)]; }
  var formed = function () { return pos(intro, 0.32); };   // the Earth has grown out of the logo; the spin starts here

  var animating = false, raf = 0, lastWheel = 0, readyAt = 0, wheelDir = 0, queued = 0;
  var easeCubic = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeSine = function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; };   // gentler: an even middle

  // play a list of legs [{y, ms, ease}] one after another
  function play(legs) {
    if (!legs.length) return;
    animating = true;
    cancelAnimationFrame(raf);
    var k = 0, from = window.scrollY, t0 = null, set = from;
    var done = function (now) {
      animating = false;
      readyAt = now + REST;
      if (queued) {   // a scroll made during the glide plays now
        var d = queued; queued = 0;
        setTimeout(function () { go(d); }, REST);
      }
    };
    var step = function (now) {
      if (t0 === null) t0 = now;
      // someone else moved the page (scrollbar, a link): let them have it
      if (Math.abs(window.scrollY - set) > 40) { queued = 0; return done(now); }
      var leg = legs[k], t = Math.min(1, (now - t0) / leg.ms);
      set = Math.round(from + (leg.y - from) * leg.ease(t));
      window.scrollTo({ top: set, behavior: 'instant' });
      if (t < 1) { raf = requestAnimationFrame(step); return; }
      if (++k < legs.length) { from = set; t0 = now; raf = requestAnimationFrame(step); return; }
      done(performance.now());
    };
    raf = requestAnimationFrame(step);
  }
  // every scene moves at the first scene's pace: the same distance per second
  var msFor = function (dist) {
    var pace = pos(intro, 0.505) / (FORM_MS + SPIN_MS);   // px per ms of scene 1
    return Math.max(600, Math.abs(dist) / Math.max(0.05, pace));
  };

  // the scene to go to from here, or null to let the page scroll normally
  function target(dir) {
    var s = stops(), y = window.scrollY, last = s[s.length - 1];
    if (dir < 0 || y >= last - 2) return null;   // up: free scrolling
    for (var i = 0; i < s.length; i++) if (s[i] > y + 2) return { y: s[i], i: i };
    return null;
  }
  // glide to the next scene in this direction; true if there was one
  function go(dir) {
    var t = target(dir);
    if (!t) return false;
    var y = window.scrollY, f = formed();
    if (dir > 0 && t.i === 1 && y < f - 2) {
      play([{ y: f, ms: FORM_MS, ease: easeSine }, { y: t.y, ms: SPIN_MS, ease: easeSine }]);
    } else {
      play([{ y: t.y, ms: msFor(t.y - y), ease: easeSine }]);
    }
    return true;
  }
  var queue = function (dir) { if (dir > 0 && !queued) queued = dir; };
  function stop() { cancelAnimationFrame(raf); animating = false; queued = 0; readyAt = 0; }
  var busyTarget = function (e) { return e.target.closest && e.target.closest('.mnav, .lb, dialog[open], .nav__panel'); };

  /* ── wheel and trackpad ── */
  window.addEventListener('wheel', function (e) {
    if (off() || e.ctrlKey || busyTarget(e)) return;
    var now = performance.now(), dir = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
    if (!dir) return;
    var fresh = now - lastWheel > QUIET || dir !== wheelDir;   // a new gesture, not momentum
    lastWheel = now; wheelDir = dir;
    if (animating && dir < 0) { stop(); return; }
    if (animating) { e.preventDefault(); if (fresh) queue(dir); return; }
    if (!target(dir)) return;   // normal scrolling here
    e.preventDefault();
    if (!fresh) return;
    if (now < readyAt) { queue(dir); return; }
    go(dir);
  }, { passive: false });

  /* ── touch ── */
  var tx = 0, ty = 0, tDir = 0, tHeld = false;
  window.addEventListener('touchstart', function (e) {
    if (off() || e.touches.length !== 1 || busyTarget(e)) { tHeld = false; return; }
    tx = e.touches[0].clientX; ty = e.touches[0].clientY; tDir = 0; tHeld = true;
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (!tHeld) return;
    var dy = ty - e.touches[0].clientY, dx = tx - e.touches[0].clientX;
    if (!tDir && Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) tDir = dy > 0 ? 1 : -1;
    if (animating && tDir < 0) stop();
    if (animating || (tDir && target(tDir))) e.preventDefault();   // the story moves the page, not the finger
  }, { passive: false });
  window.addEventListener('touchend', function (e) {
    if (!tHeld) return;
    tHeld = false;
    var dy = ty - e.changedTouches[0].clientY;
    if (Math.abs(dy) < 40) return;
    var dir = dy > 0 ? 1 : -1;
    if (animating || performance.now() < readyAt) return queue(dir);
    go(dir);
  }, { passive: true });

  /* ── keyboard ── */
  window.addEventListener('keydown', function (e) {
    if (off() || e.altKey || e.ctrlKey || e.metaKey) return;
    var el = document.activeElement;
    if (el && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName) || el.isContentEditable)) return;
    if (document.querySelector('.mnav:not([hidden]), .lb.is-open, dialog[open]')) return;
    var dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (!dir) return;
    if (animating && dir < 0) { stop(); return; }
    if (!target(dir) && !animating) return;
    e.preventDefault();
    if (e.repeat) return;
    if (animating || performance.now() < readyAt) return queue(dir);
    go(dir);
  });
})();
