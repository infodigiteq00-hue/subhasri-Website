/* Company Profile: the hero photo opens to full screen with the scroll,
   and the philosophy lights up word by word as it crosses the screen. */
(function () {
  'use strict';
  var clamp = SP.clamp;
  var hero = document.querySelector('[data-cp-hero]');
  var text = document.querySelector('[data-fill-text]');

  // words of the philosophy, the key ones marked
  var words = [];
  if (text) {
    var KEY = /^(growth|corporate|environmental|society)/i;
    text.innerHTML = text.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="fw' + (KEY.test(w) ? ' is-key' : '') + '">' + w + '</span>';
    }).join(' ');
    words = Array.prototype.slice.call(text.querySelectorAll('.fw'));
  }
  if (SP.reduced) { words.forEach(function (w) { w.classList.add('is-lit'); }); return; }

  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    if (hero) {
      var r = hero.getBoundingClientRect();
      var p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1), e = 1 - Math.pow(1 - clamp(p / 0.7, 0, 1), 3);
      hero.style.setProperty('--p', p.toFixed(3));
      hero.style.setProperty('--inset', (14 * (1 - e)).toFixed(2) + '%');
      hero.style.setProperty('--inset-x', (8 * (1 - e)).toFixed(2) + '%');
      hero.style.setProperty('--r', (28 * (1 - e)).toFixed(1) + 'px');
      hero.style.setProperty('--zoom', (1.18 - 0.18 * e).toFixed(3));
      hero.style.setProperty('--shade', (0.2 + 0.8 * e).toFixed(3));
      hero.style.setProperty('--lift', (-40 * p).toFixed(1) + 'px');
    }
    if (words.length) {
      var t = text.getBoundingClientRect();
      // lit from when the text enters the lower part of the screen until it reaches the upper third
      var q = clamp((vh * 0.85 - t.top) / (vh * 0.85 - vh * 0.3 + t.height * 0.5), 0, 1);
      var n = Math.round(q * words.length);
      words.forEach(function (w, i) { w.classList.toggle('is-lit', i < n); });
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
