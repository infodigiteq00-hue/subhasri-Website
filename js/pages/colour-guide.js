/* Colour Guide: builds the swatch fan and the filterable grade cards from the
   grade data in #grades. The address can preselect a filter: #ci=G7, #family=ink. */
(function () {
  'use strict';
  var dataEl = document.getElementById('grades');
  if (!dataEl) return;
  var grades = JSON.parse(dataEl.textContent);
  var rgb = function (c) { return 'rgb(' + c.join(',') + ')'; };
  var RATE = { R: 'Recommended', S: 'Suitable', NS: 'Not suitable' };
  var CI_ORDER = ['B15:0', 'B15:1', 'B15:2', 'B15:3', 'B15:4', 'G7', 'G36'];
  var CI_NAME = { 'B15:0': 'Blue 15:0', 'B15:1': 'Blue 15:1', 'B15:2': 'Blue 15:2', 'B15:3': 'Blue 15:3', 'B15:4': 'Blue 15:4', G7: 'Green 7', G36: 'Green 36' };
  var rated = function (v) { return v === 'R' || v === 'S' || v === 'NS'; };

  /* ── the fan ── */
  var fan = document.querySelector('[data-fan]');
  if (fan) {
    var sorted = grades.slice().sort(function (a, b) { return CI_ORDER.indexOf(a.ci) - CI_ORDER.indexOf(b.ci); });
    var n = sorted.length, spread = 110;
    fan.innerHTML = sorted.map(function (g, i) {
      var a = -spread / 2 + spread * i / (n - 1);
      return '<div class="fan__card" style="--a:' + a.toFixed(1) + 'deg;--delay:' + (i * 30) + 'ms"><b style="background:' + rgb(g.mass) + '"></b><b style="background:' + rgb(g.tint) + '"></b><span>' + g.name.replace(/^(Green|Blue) /, '') + '</span></div>';
    }).join('');
    var openFan = function () { fan.classList.add('is-open'); };
    if (SP.reduced) openFan(); else setTimeout(openFan, 250);
  }

  /* ── state ── */
  var state = { family: 'paint', sub: null, ci: null, ronly: false };
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.fam__tab'));
  var subsEl = document.querySelector('[data-subs]'), cisEl = document.querySelector('[data-cis]');
  var list = document.querySelector('[data-grades]'), empty = document.querySelector('[data-empty]'), count = document.querySelector('[data-count]');
  var ronly = document.querySelector('[data-ronly]');

  var inFamily = function (g, fam) { var r = g[fam]; return Object.keys(r).some(function (k) { return rated(r[k]); }); };
  var subsOf = function (fam) { return Object.keys(grades[0][fam]); };

  function chips() {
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
    var fam = state.family;
    var rows = grades.filter(function (g) {
      if (!inFamily(g, fam)) return false;
      if (state.ci && g.ci !== state.ci) return false;
      var ok = function (v) { return state.ronly ? v === 'R' : (v === 'R' || v === 'S'); };
      if (state.sub) return ok(g[fam][state.sub]);
      if (state.ronly) return Object.keys(g[fam]).some(function (k) { return g[fam][k] === 'R'; });
      return true;
    });
    // recommended first for the chosen use, then by colour index
    rows.sort(function (a, b) {
      if (state.sub) { var d = (a[fam][state.sub] === 'R' ? 0 : 1) - (b[fam][state.sub] === 'R' ? 0 : 1); if (d) return d; }
      return CI_ORDER.indexOf(a.ci) - CI_ORDER.indexOf(b.ci);
    });
    count.textContent = rows.length;
    empty.hidden = rows.length > 0;
    list.innerHTML = rows.map(function (g, i) {
      var rates = Object.keys(g[fam]).map(function (k) {
        var v = g[fam][k], cls = v === 'R' ? 'r' : v === 'S' ? 's' : v === 'NS' ? 'ns' : 'na';
        return '<div' + (k === state.sub ? ' class="is-hit"' : '') + '><dt>' + k + '</dt><dd><i class="dot dot--' + cls + '"></i>' + (RATE[v] || 'Not rated') + '</dd></div>';
      }).join('');
      return '<li class="grade" style="--n:' + i + '">' +
        '<div class="drawdown" style="--m:' + rgb(g.mass) + ';--t:' + rgb(g.tint) + '" role="img" aria-label="' + g.name + ' masstone and tint"><b></b><i></i><small>Masstone</small><small>Tint</small></div>' +
        '<div class="grade__body"><div class="grade__top"><h3>' + g.name + '</h3><span class="grade__ci">' + CI_NAME[g.ci] + '</span></div>' +
        '<p class="grade__remark">' + g.remark + '</p><dl class="rates">' + rates + '</dl></div></li>';
    }).join('');
  }

  function fromHash() {
    var h = decodeURIComponent(location.hash.slice(1));
    var ci = /(?:^|&)ci=([^&]+)/.exec(h), fam = /(?:^|&)family=([^&]+)/.exec(h);
    if (fam && grades[0][fam[1]]) state.family = fam[1];
    if (ci) {
      state.ci = ci[1];
      // pick a family the grade is made for
      if (!grades.some(function (g) { return g.ci === state.ci && inFamily(g, state.family); })) {
        ['paint', 'ink', 'plastic'].some(function (f) { if (grades.some(function (g) { return g.ci === state.ci && inFamily(g, f); })) { state.family = f; return true; } });
      }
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
  ronly.addEventListener('change', function () { state.ronly = ronly.checked; render(); });
  document.querySelector('[data-reset]').addEventListener('click', function () { state.sub = null; state.ci = null; state.ronly = false; ronly.checked = false; chips(); render(); });

  fromHash(); chips(); render();
  window.addEventListener('hashchange', function () { fromHash(); chips(); render(); });
  if (location.hash.indexOf('ci=') > -1 || location.hash.indexOf('family=') > -1) {
    document.getElementById('finder').scrollIntoView();
  }
})();
