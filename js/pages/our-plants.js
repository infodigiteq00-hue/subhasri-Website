/* Our Plants: drag (or use the arrow keys) to wipe between the blueprint and the photo.
   Until someone touches it, the wipe sweeps once as it comes into view. */
(function () {
  'use strict';
  var cmp = document.querySelector('[data-compare]');
  if (!cmp) return;
  var frame = cmp.querySelector('.cmp__frame'), range = cmp.querySelector('.cmp__range'), touched = false;
  var set = function (v) { frame.style.setProperty('--x', v + '%'); };
  range.addEventListener('input', function () { touched = true; set(range.value); });
  set(range.value);
  if (SP.reduced || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    var t0 = null;
    var sweep = function (now) {
      if (touched) return;
      if (t0 === null) t0 = now;
      var t = Math.min(1, (now - t0) / 2600);
      // 55 → 92 → 18 → 55, eased
      var v = 55 + 37 * Math.sin(t * Math.PI * 2) * (1 - t * 0.2);
      range.value = v; set(v.toFixed(1));
      if (t < 1) requestAnimationFrame(sweep); else { range.value = 55; set(55); }
    };
    requestAnimationFrame(sweep);
  }, { threshold: 0.6 });
  io.observe(frame);
})();
