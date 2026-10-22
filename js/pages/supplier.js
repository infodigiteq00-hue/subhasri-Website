/* Supplier: search the materials, tick what you supply; the ticks show beside
   the form (tap one to remove it) and travel with it, since the checkboxes sit
   outside the form they are copied in when it is sent. */
(function () {
  'use strict';
  var mats = Array.prototype.slice.call(document.querySelectorAll('[data-mats] .mat'));
  var search = document.querySelector('[data-mat-search]'), none = document.querySelector('[data-mat-none]');
  var count = document.querySelector('[data-mat-count]'), picked = document.querySelector('[data-picked]');
  var form = document.querySelector('form[data-supplier]');
  if (!mats.length) return;
  var emptyHTML = picked.innerHTML;

  search.addEventListener('input', function () {
    var q = search.value.trim().toLowerCase(), shown = 0;
    mats.forEach(function (m) { var hit = !q || m.dataset.name.indexOf(q) > -1; m.hidden = !hit; if (hit) shown++; });
    none.hidden = shown > 0;
  });

  function sync() {
    var on = mats.filter(function (m) { return m.querySelector('input').checked; });
    count.textContent = on.length;
    if (!on.length) { picked.innerHTML = emptyHTML; return; }
    picked.innerHTML = '';
    on.forEach(function (m) {
      var input = m.querySelector('input'), b = document.createElement('button');
      b.type = 'button'; b.textContent = input.value; b.setAttribute('aria-label', 'Remove ' + input.value);
      b.addEventListener('click', function () { input.checked = false; sync(); });
      picked.appendChild(b);
    });
  }
  mats.forEach(function (m) { m.querySelector('input').addEventListener('change', sync); });
  sync();

  // put the ticked materials into the form just before pages.js reads it
  if (form) form.addEventListener('submit', function () {
    Array.prototype.forEach.call(form.querySelectorAll('input[name="material"]'), function (i) { i.remove(); });
    var on = mats.filter(function (m) { return m.querySelector('input').checked; });
    if (!on.length) return;
    var h = document.createElement('input');
    h.type = 'hidden'; h.name = 'material'; h.dataset.label = 'Raw materials';
    h.value = on.map(function (m) { return m.querySelector('input').value; }).join(', ');
    form.insertBefore(h, form.querySelector('fieldset'));
  }, true);
})();
