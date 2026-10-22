/* Careers: the steps rise when they come into view; the photo reel is doubled so it loops seamlessly. */
(function () {
  'use strict';
  var steps = document.querySelector('[data-steps]');
  if (steps) {
    if (SP.reduced || !('IntersectionObserver' in window)) steps.classList.add('is-up');
    else {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { steps.classList.add('is-up'); io.disconnect(); } }, { threshold: 0.4 });
      io.observe(steps);
    }
  }
  var track = document.querySelector('.reel__track');
  if (track && !SP.reduced) {
    Array.prototype.slice.call(track.children).forEach(function (img) {
      var copy = img.cloneNode(true); copy.alt = ''; copy.setAttribute('aria-hidden', 'true'); track.appendChild(copy);
    });
  }
})();
