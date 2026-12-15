/* Colour Guide: the shade spectrum filters the grade cards built from the grade
   data in #grades. The address can preselect a filter: #ci=G7, #family=ink. */
(function () {
  'use strict';
  var dataEl = document.getElementById('grades');
  if (!dataEl) return;
  var grades = JSON.parse(dataEl.textContent);
  var rgb = function (c) { return 'rgb(' + c.join(',') + ')'; };
  /* a paint chip: the colour, what it is, and its exact RGB from the grade sheet */
  var chip = function (label, c, measured) {
    return '<figure class="pchip"><i style="background:' + rgb(c) + '"></i><figcaption><b>' + label + '</b>' +
      (measured ? '<span>' + c.join(' · ') + '</span>' : '<span class="pchip__na">Indicative colour</span>') + '</figcaption></figure>';
  };
  var RATE = { Y: 'Suitable', N: 'Not recommended' };
  var CI_ORDER = ['B15:0', 'B15:1', 'B15:2', 'B15:3', 'B15:4', 'G7', 'G36'];
  var CI_NAME = { 'B15:0': 'PB 15:0', 'B15:1': 'PB 15:1', 'B15:2': 'PB 15:2', 'B15:3': 'PB 15:3', 'B15:4': 'PB 15:4', G7: 'PG 7', G36: 'PG 36' };
  var spec = Array.prototype.slice.call(document.querySelectorAll('.spec__ci'));
  var rated = function (v) { return v === 'Y' || v === 'N'; };

  /* ── state ── */
  var state = { family: 'paint', sub: null, ci: null };
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.fam__tab'));
  var subsEl = document.querySelector('[data-subs]'), cisEl = document.querySelector('[data-cis]');
  var list = document.querySelector('[data-grades]'), empty = document.querySelector('[data-empty]'), count = document.querySelector('[data-count]');
  var countCi = document.createElement('i');
  count.parentNode.appendChild(countCi);

  var inFamily = function (g, fam) { var r = g[fam]; return Object.keys(r).some(function (k) { return rated(r[k]); }); };
  var subsOf = function (fam) { return Object.keys(grades[0][fam]); };

  function chips() {
    var reset = document.querySelector('[data-reset]');
    if (reset) reset.classList.toggle('is-armed', !!(state.sub || state.ci));
    subsEl.innerHTML = subsOf(state.family).map(function (s) {
      return '<button type="button" class="chip" data-sub="' + s + '" aria-pressed="' + (state.sub === s) + '">' + s + '</button>';
    }).join('');
    var cis = CI_ORDER.filter(function (ci) { return grades.some(function (g) { return g.ci === ci && inFamily(g, state.family); }); });
    if (state.ci && cis.indexOf(state.ci) < 0) state.ci = null;
    cisEl.innerHTML = cis.map(function (ci) {
      var sample = grades.filter(function (g) { return g.ci === ci; })[0];
      return '<button type="button" class="chip" data-ci="' + ci + '" aria-pressed="' + (state.ci === ci) + '" style="--c:' + rgb(sample.mass) + '"><i></i>' + CI_NAME[ci] + '</button>';
    }).join('');
  }

  function render() {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.family === state.family)); });
    spec.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.ci === state.ci)); });
    if (spec[0]) spec[0].closest('.spec').classList.toggle('has-pick', !!state.ci);
    var fam = state.family;
    var rows = grades.filter(function (g) {
      if (!inFamily(g, fam)) return false;
      if (state.ci && g.ci !== state.ci) return false;
      return state.sub ? g[fam][state.sub] === 'Y' : true;
    });
    rows.sort(function (a, b) { return CI_ORDER.indexOf(a.ci) - CI_ORDER.indexOf(b.ci); });
    count.textContent = rows.length;
    countCi.textContent = state.ci ? ' in ' + CI_NAME[state.ci] : '';
    empty.hidden = rows.length > 0;
    list.innerHTML = rows.map(function (g, i) {
      var rates = Object.keys(g[fam]).map(function (k) {
        var v = g[fam][k], cls = v === 'Y' ? 'r' : 'ns';
        return '<div' + (k === state.sub ? ' class="is-hit"' : '') + '><dt>' + k + '</dt><dd><i class="dot dot--' + cls + '"></i>' + RATE[v] + '</dd></div>';
      }).join('');
      return '<li class="grade" style="--n:' + i + '">' +
        '<div class="chipset">' + chip('Masstone', g.mass, g.measured) + chip('Tint', g.tint, g.measured) + '</div>' +
        '<div class="grade__body"><div class="grade__top"><h3>' + g.name + '</h3><span class="grade__ci">' + CI_NAME[g.ci] + '</span></div>' +
        '<p class="grade__remark">' + g.remark + '</p><dl class="rates">' + rates + '</dl></div></li>';
    }).join('');
  }

  function fromHash() {
    var h = decodeURIComponent(location.hash.slice(1));
    var ci = /(?:^|&)ci=([^&]+)/.exec(h), fam = /(?:^|&)family=([^&]+)/.exec(h);
    if (fam && grades[0][fam[1]]) state.family = fam[1];
    if (ci) pickCi(ci[1]);
  }
  // choose a colour index, switching to an application it is made for if needed
  function pickCi(ci) {
    state.ci = ci;
    if (ci && !grades.some(function (g) { return g.ci === ci && inFamily(g, state.family); })) {
      state.sub = null;
      ['paint', 'ink', 'plastic', 'other'].some(function (f) { if (grades.some(function (g) { return g.ci === ci && inFamily(g, f); })) { state.family = f; return true; } });
    }
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { state.family = t.dataset.family; state.sub = null; chips(); render(); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1);
      var next = tabs[(i + tabs.length) % tabs.length]; next.focus(); next.click();
    });
  });
  subsEl.addEventListener('click', function (e) { var b = e.target.closest('[data-sub]'); if (!b) return; state.sub = state.sub === b.dataset.sub ? null : b.dataset.sub; chips(); render(); });
  cisEl.addEventListener('click', function (e) { var b = e.target.closest('[data-ci]'); if (!b) return; state.ci = state.ci === b.dataset.ci ? null : b.dataset.ci; chips(); render(); });
  spec.forEach(function (b) {
    b.addEventListener('click', function () {
      pickCi(state.ci === b.dataset.ci ? null : b.dataset.ci); chips(); render();
      if (state.ci) document.getElementById('finder').scrollIntoView({ behavior: SP.reduced ? 'auto' : 'smooth', block: 'start' });
    });
  });
  document.querySelector('[data-reset]').addEventListener('click', function () { state.sub = null; state.ci = null; chips(); render(); });

  fromHash(); chips(); render();
  window.addEventListener('hashchange', function () { fromHash(); chips(); render(); });
  if (location.hash.indexOf('ci=') > -1 || location.hash.indexOf('family=') > -1) {
    document.getElementById('finder').scrollIntoView();
  }
})();
