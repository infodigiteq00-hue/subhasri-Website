/* Products: the index follows the product on screen, the page takes on its
   colour, and each dish turns a little as it passes. */
(function () {
  'use strict';
  var root = document.querySelector('[data-catalogue]');
  if (!root) return;
  var prods = Array.prototype.slice.call(root.querySelectorAll('.prod'));
  var links = Array.prototype.slice.call(root.querySelectorAll('.pr-index a'));
  var meter = root.querySelector('.pr-index__meter');
  var main = document.querySelector('main');
  prods.forEach(function (p) { p.style.setProperty('--tone', p.dataset.tone); });
  var current = -1;

  function setActive(i) {
    if (i === current) return;
    current = i;
    links.forEach(function (a, j) { a.classList.toggle('is-on', j === i); if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    prods.forEach(function (p, j) { if (j === i) p.classList.add('is-on'); });
    main.style.setProperty('--tint', prods[i].dataset.tone);
    // keep the active chip visible in the scrolling strip on small screens
    var a = links[i], ol = a.parentNode.parentNode;
    if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: a.offsetLeft - 20, behavior: SP.reduced ? 'auto' : 'smooth' });
  }
  // clicking a product in the index glides to it, rather than jumping
  var glideRaf = 0;
  function glideTo(el) {
    var head = window.innerWidth <= 1000 ? 74 + root.querySelector('.pr-index').offsetHeight : 90;
    var from = window.scrollY, to = Math.max(0, Math.round(el.getBoundingClientRect().top + from - head));
    if (SP.reduced) return window.scrollTo(0, to);
    var dist = to - from, dur = Math.min(1100, 450 + Math.abs(dist) / window.innerHeight * 180), t0 = null;
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    cancelAnimationFrame(glideRaf);
    var step = function (now) {
      if (t0 === null) t0 = now;
      var t = Math.min(1, (now - t0) / dur);
      window.scrollTo({ top: Math.round(from + dist * ease(t)), behavior: 'instant' });
      if (t < 1) glideRaf = requestAnimationFrame(step);
    };
    glideRaf = requestAnimationFrame(step);
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      history.replaceState(null, '', a.getAttribute('href'));
      setActive(i);
      glideTo(prods[i]);
    });
  });
  // the little dishes under each blue jump to that form's section
  Array.prototype.forEach.call(root.querySelectorAll('.shades a'), function (a) {
    a.addEventListener('click', function (e) {
      var t = root.querySelector(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      history.replaceState(null, '', a.getAttribute('href'));
      glideTo(t);
    });
  });
  // arriving with #pg7 (or similar) in the address glides there too
  if (location.hash) {
    var start = root.querySelector(location.hash.replace(/[^#\w-]/g, ''));
    if (start && start.classList.contains('prod')) { window.scrollTo(0, 0); setTimeout(function () { glideTo(start); }, 300); }
  }

  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight, best = 0;
    prods.forEach(function (p, i) {
      var r = p.getBoundingClientRect();
      if (r.top < vh * 0.5) best = i;
      if (!SP.reduced) {
        var k = SP.clamp((vh - r.top) / (vh + r.height), 0, 1) - 0.5;   // -0.5 … 0.5 as it passes
        var img = p.querySelector('.prod__img img');
        img.style.setProperty('--float', (k * -40).toFixed(1) + 'px');
        img.style.setProperty('--spin', (k * 14).toFixed(2) + 'deg');
      }
    });
    setActive(best);
    var r0 = prods[0].getBoundingClientRect(), rN = prods[prods.length - 1].getBoundingClientRect();
    if (meter) meter.style.setProperty('--pm', SP.clamp((vh * 0.5 - r0.top) / (rN.bottom - r0.top), 0, 1).toFixed(3));
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

/* The grade reference and general product list each have their own application tabs. */
document.querySelectorAll('.gl__tabs').forEach(function (tablist) {
  'use strict';
  var tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  function pick(active) {
    tabs.forEach(function (tab) {
      var on = tab === active;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { pick(tab); });
    tab.addEventListener('keydown', function (event) {
      var next;
      switch (event.key) {
        case 'ArrowRight': next = tabs[(i + 1) % tabs.length]; break;
        case 'ArrowLeft': next = tabs[(i + tabs.length - 1) % tabs.length]; break;
        case 'Home': next = tabs[0]; break;
        case 'End': next = tabs[tabs.length - 1]; break;
        default: return;
      }
      event.preventDefault();
      pick(next);
      next.focus();
    });
  });
  pick(tabs.find(function (tab) { return tab.getAttribute('aria-selected') === 'true'; }) || tabs[0]);
  tablist.hidden = false;
});
