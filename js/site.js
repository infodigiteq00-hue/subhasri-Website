/* Shared page behaviour: header state, reveal-on-view, footer year. */
(function () {
  'use strict';
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var targets = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  }

  // a thin progress line on the right edge: how far down the page you are (home page only)
  if (document.querySelector('.intro')) (function () {
  var bar = document.createElement('div');
  bar.className = 'page-progress';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i></i><span class="page-progress__label"><b></b><em></em></span>';
  document.body.appendChild(bar);
  var cue = document.createElement('div');
  cue.className = 'scroll-cue'; cue.setAttribute('aria-hidden', 'true');
  cue.innerHTML = 'Keep scrolling<i></i>';
  document.body.appendChild(cue);
  var fill = bar.firstChild, pTick = false;
  var label = bar.querySelector('.page-progress__label'), lName = label.querySelector('b'), lPct = label.querySelector('em');
  // each section's name: its data-progress, else its label or heading, kept short
  var sections = Array.prototype.slice.call(document.querySelectorAll('main > section, main > div > section')).map(function (sec) {
    var name = sec.dataset.progress || sec.getAttribute('aria-label') || '';
    if (!name) { var h = sec.getAttribute('aria-labelledby') && document.getElementById(sec.getAttribute('aria-labelledby')); h = h || sec.querySelector('h1, h2'); name = h ? h.textContent : ''; }
    name = name.replace(/\s+/g, ' ').replace(/[.?!]+$/, '').trim();
    if (name.length > 24) name = name.slice(0, 22).replace(/\s+\S*$/, '') + '…';
    return { el: sec, name: name };
  }).filter(function (s) { return s.name; });
  function progress() {
    pTick = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var k = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    fill.style.transform = 'scaleY(' + k.toFixed(4) + ')';
    label.style.top = (k * 100).toFixed(2) + '%';
    var mid = window.innerHeight * 0.5, now = sections.length ? sections[0].name : '';
    sections.forEach(function (s) { if (s.el.getBoundingClientRect().top <= mid) now = s.name; });
    if (lName.textContent !== now) lName.textContent = now;
    lPct.textContent = Math.round(k * 100) + '%';
    cue.classList.toggle('is-done', k > 0.94);
  }
  window.addEventListener('scroll', function () { if (!pTick) { pTick = true; requestAnimationFrame(progress); } }, { passive: true });
  window.addEventListener('resize', progress);
  window.addEventListener('load', progress);
  progress();
  })();

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
