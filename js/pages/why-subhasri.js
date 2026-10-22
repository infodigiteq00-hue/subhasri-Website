/* Why Subhasri: as each card arrives on the stack, the ones beneath it
   shrink and dim a little, like a deck being dealt. */
(function () {
  'use strict';
  if (SP.reduced) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-stack] .reason'));
  if (!cards.length) return;
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    cards.forEach(function (card, i) {
      var next = cards[i + 1];
      if (!next) return;
      // how far the next card has travelled over this one (0 → 1)
      var top = parseFloat(getComputedStyle(card).top) || 0;
      var k = SP.clamp((vh - next.getBoundingClientRect().top) / (vh - top), 0, 1);
      var under = cards.length - 1 - i;   // cards further down shrink less
      card.style.setProperty('--s', (1 - k * Math.min(0.06, 0.012 * under + 0.02)).toFixed(4));
      card.style.setProperty('--b', (1 - k * 0.25).toFixed(3));
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
