/* CSR: stories alternate sides, settle into place as they arrive,
   drift a little with the scroll, and the chips filter by focus area. */
(function () {
  'use strict';
  var stories = Array.prototype.slice.call(document.querySelectorAll('.story'));
  function relayout() {
    stories.filter(function (s) { return !s.hidden; }).forEach(function (s, i) { s.classList.toggle('is-flip', i % 2 === 1); });
  }
  relayout();
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-seen'); io.unobserve(e.target); } });
    }, { threshold: 0.25 });
    stories.forEach(function (s) { io.observe(s); });
  } else stories.forEach(function (s) { s.classList.add('is-seen'); });

  if (!SP.reduced) {
    var ticking = false;
    var drift = function () {
      ticking = false;
      var vh = window.innerHeight;
      stories.forEach(function (s) {
        var m = s.querySelector('.story__media'); if (!m) return;
        var r = s.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        m.style.setProperty('--py', (((r.top + r.height / 2) / vh - 0.5) * -30).toFixed(1) + 'px');
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }

  var chips = Array.prototype.slice.call(document.querySelectorAll('.cs-filter [data-filter]'));
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
      stories.forEach(function (s) { s.hidden = !(c.dataset.filter === 'all' || s.dataset.focus === c.dataset.filter); });
      relayout();
    });
  });
})();
