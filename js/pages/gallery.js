/* Gallery: the hero photos drift with the pointer (depth by stacking order),
   and the chips filter the album wall. */
(function () {
  'use strict';
  var collage = document.querySelector('[data-collage]');
  if (collage && !SP.reduced && window.matchMedia('(hover: hover)').matches) {
    var imgs = Array.prototype.slice.call(collage.querySelectorAll('img'));
    collage.parentNode.addEventListener('pointermove', function (e) {
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      imgs.forEach(function (img) {
        var z = +getComputedStyle(img).zIndex || 1;
        img.style.setProperty('--mx', (-x * 18 * z).toFixed(1) + 'px');
        img.style.setProperty('--my', (-y * 14 * z).toFixed(1) + 'px');
      });
    });
  }
  var chips = Array.prototype.slice.call(document.querySelectorAll('.ga-filter [data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.gal'));
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
      cards.forEach(function (card) { card.hidden = !(c.dataset.filter === 'all' || card.dataset.kind === c.dataset.filter); });
    });
  });
})();
