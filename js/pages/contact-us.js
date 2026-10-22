/* Contact Us: draws the world as dots (land cells from the globe's mask),
   then routes arc out of Ankleshwar to the five continents we ship to. */
(function () {
  'use strict';
  var cv = document.querySelector('[data-world]');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var W = +cv.dataset.w, H = +cv.dataset.h, LAT0 = +cv.dataset.lat0, LAT1 = +cv.dataset.lat1;
  var rows = cv.dataset.rows.split(',').map(function (hex) {
    var bits = '';
    for (var i = 0; i < hex.length; i++) bits += ('000' + parseInt(hex[i], 16).toString(2)).slice(-4);
    return bits;
  });
  var HOME = [21.63, 73.0];   // Ankleshwar
  var DEST = [[50.5, 9], [39, -96], [-14, -52], [-2, 24], [-25, 134]];   // Europe, N. America, S. America, Africa, Australia
  var pin = document.querySelector('[data-pin]');
  var cw, ch, cell, ox, oy, t0 = null, raf = 0;

  function size() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cw = r.width; ch = r.height;
    // fit the map to the height, push it right so the headline has room
    cell = Math.min(ch * 0.92 / H, cw * 1.05 / W);
    ox = Math.max(cw - W * cell * 0.98, (cw - W * cell) / 2 + cw * 0.12);
    if (cw < 760) ox = (cw - W * cell) / 2;
    oy = (ch - H * cell) / 2;
  }
  function xy(lat, lon) { return [ox + (lon + 180) / 360 * W * cell, oy + (LAT0 - lat) / (LAT0 - LAT1) * H * cell]; }

  function draw(t) {
    ctx.clearRect(0, 0, cw, ch);
    var home = xy(HOME[0], HOME[1]);
    // land dots, brighter near home
    for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
      if (rows[j][i] !== '1') continue;
      var x = ox + (i + .5) * cell, y = oy + (j + .5) * cell;
      var d = Math.hypot(x - home[0], y - home[1]) / (cell * 60);
      ctx.fillStyle = 'rgba(140,175,255,' + (0.16 + 0.34 * Math.max(0, 1 - d)).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(x, y, cell * 0.28, 0, 6.2832); ctx.fill();
    }
    // routes: each arc draws out, then a light runs along it
    DEST.forEach(function (dst, k) {
      var b = xy(dst[0], dst[1]);
      var mx = (home[0] + b[0]) / 2, my = (home[1] + b[1]) / 2 - Math.hypot(b[0] - home[0], b[1] - home[1]) * 0.32;
      var p = Math.min(1, Math.max(0, (t - 0.3 - k * 0.25) / 1.2));
      if (p <= 0) return;
      ctx.strokeStyle = 'rgba(79,209,165,.75)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (var s = 0; s <= 40 * p; s++) {
        var u = s / 40, a = (1 - u) * (1 - u), bb = 2 * (1 - u) * u, c = u * u;
        var px = a * home[0] + bb * mx + c * b[0], py = a * home[1] + bb * my + c * b[1];
        s ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
      if (p >= 1) {
        var u2 = ((t * 0.35 + k * 0.2) % 1), a2 = (1 - u2) * (1 - u2), b2 = 2 * (1 - u2) * u2, c2 = u2 * u2;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(a2 * home[0] + b2 * mx + c2 * b[0], a2 * home[1] + b2 * my + c2 * b[1], 2.2, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(79,209,165,.9)';
        ctx.beginPath(); ctx.arc(b[0], b[1], 3.5, 0, 6.2832); ctx.fill();
      }
    });
    if (pin) { pin.style.setProperty('--px', home[0] + 'px'); pin.style.setProperty('--py', (home[1] + 70) + 'px'); }
  }
  function loop(now) {
    if (t0 === null) t0 = now;
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  }
  size();
  if (pin) pin.classList.add('is-on');
  if (SP.reduced) draw(10);
  else if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (!raf) raf = requestAnimationFrame(loop); }
      else { cancelAnimationFrame(raf); raf = 0; }
    }).observe(cv);
  } else raf = requestAnimationFrame(loop);
  window.addEventListener('resize', function () { size(); if (SP.reduced) draw(10); });
})();
