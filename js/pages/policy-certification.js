/* Policy & Certification: the seal counts the years since our first ISO certification;
   the policy viewer switches between the two policies and opens their commitments. */
(function () {
  'use strict';
  var now = new Date();

  var years = document.querySelector('[data-years]');
  if (years) {
    var since = new Date(2006, 5, 30);   // original ISO cycle start: 30 June 2006
    var y = now.getFullYear() - since.getFullYear() - (now < new Date(now.getFullYear(), 5, 30) ? 1 : 0);
    years.textContent = y;
  }

  var pols = document.querySelector('[data-policies]');
  if (!pols) return;
  var tabs = Array.prototype.slice.call(pols.querySelectorAll('[role="tab"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab, panel = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panel.hidden = !on;
    });
    pols.classList.toggle('is-hs', tab.id === 'tab-hs');
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      select(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length], true);
    });
  });

  // "Expand all" opens every commitment in that policy, and closes them again
  Array.prototype.forEach.call(pols.querySelectorAll('[data-expand-all]'), function (btn) {
    var items = Array.prototype.slice.call(btn.parentNode.querySelectorAll('.pv__item'));
    var label = function () { btn.textContent = items.every(function (d) { return d.open; }) ? 'Collapse all' : 'Expand all'; };
    btn.addEventListener('click', function () {
      var open = !items.every(function (d) { return d.open; });
      items.forEach(function (d) { d.open = open; });
      label();
    });
    items.forEach(function (d) { d.addEventListener('toggle', label); });
  });
})();
