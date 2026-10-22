/* EeMiKa: while nobody is hovering, the four Es take turns opening. */
(function () {
  'use strict';
  var wrap = document.querySelector('[data-es]');
  if (!wrap || SP.reduced) return;
  var es = Array.prototype.slice.call(wrap.querySelectorAll('.e')), i = 0, timer = null;
  function show(n) { es.forEach(function (e, j) { e.classList.toggle('is-on', j === n); }); }
  function start() { if (!timer) timer = setInterval(function () { i = (i + 1) % es.length; show(i); }, 3200); }
  function stop() { clearInterval(timer); timer = null; }
  show(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }, { threshold: 0.4 }).observe(wrap);
  } else start();
  wrap.addEventListener('focusin', stop);
})();
