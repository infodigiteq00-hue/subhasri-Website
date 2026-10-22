/* Lab and R&D: stamps land, the shelf fills and the QC flow runs once each comes into view. */
(function () {
  'use strict';
  var pairs = [['.lab--stamps', 'is-in'], ['[data-shelf] .shelf', 'is-full'], ['[data-flow]', 'is-run']];
  pairs.forEach(function (p) {
    var el = document.querySelector(p[0]);
    if (!el) return;
    if (SP.reduced || !('IntersectionObserver' in window)) return el.classList.add(p[1]);
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { el.classList.add(p[1]); io.disconnect(); }
    }, { threshold: 0.45 });
    io.observe(el);
  });
})();
