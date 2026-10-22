/* News & Events: the year bar follows the timeline, the filter hides other kinds,
   and the archive strip can be dragged sideways with a mouse. */
(function () {
  'use strict';
  var years = Array.prototype.slice.call(document.querySelectorAll('.tl__year'));
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-year-link]'));
  years.forEach(function (y) { y.id = 'y' + y.dataset.year; });

  var ticking = false;
  function update() {
    ticking = false;
    var on = null;
    years.forEach(function (y) { if (!y.classList.contains('is-empty') && y.getBoundingClientRect().top < window.innerHeight * 0.4) on = y.dataset.year; });
    if (!on && years.length) on = years[0].dataset.year;
    links.forEach(function (a) { a.classList.toggle('is-on', a.dataset.yearLink === on); });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  // filter
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-show]'));
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var show = c.dataset.show;
      chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
      years.forEach(function (y) {
        var any = false;
        Array.prototype.forEach.call(y.querySelectorAll('.ev'), function (ev) {
          var hit = show === 'all' || ev.dataset.kind === show;
          ev.hidden = !hit; any = any || hit;
        });
        y.classList.toggle('is-empty', !any);
        var link = links.filter(function (a) { return a.dataset.yearLink === y.dataset.year; })[0];
        if (link) link.hidden = !any;
      });
      update();
    });
  });

  // drag to scroll the archive (touch already scrolls natively)
  Array.prototype.forEach.call(document.querySelectorAll('[data-drag-scroll]'), function (strip) {
    var down = false, x0 = 0, s0 = 0, moved = false;
    strip.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = strip.scrollLeft; });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - x0;
      if (Math.abs(dx) > 4) { moved = true; strip.classList.add('is-dragging'); }
      strip.scrollLeft = s0 - dx;
    });
    window.addEventListener('pointerup', function () { down = false; strip.classList.remove('is-dragging'); });
    // a drag should not open the photo under the pointer
    strip.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  });
})();
