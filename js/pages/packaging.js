/* Packaging: the carton turns slowly by itself, and follows a drag (mouse or touch),
   coasting to a stop after you let go. Arrow keys turn it too. */
(function () {
  'use strict';
  var stage = document.querySelector('[data-box]');
  if (!stage) return;
  var box = stage.querySelector('.box');
  var ry = -32, rx = -18, vy = 0, vx = 0, dragging = false, lastX = 0, lastY = 0, idle = 0, last = 0;
  stage.tabIndex = 0;
  function apply() { box.style.setProperty('--ry', ry.toFixed(2) + 'deg'); box.style.setProperty('--rx', rx.toFixed(2) + 'deg'); }
  stage.addEventListener('pointerdown', function (e) {
    dragging = true; lastX = e.clientX; lastY = e.clientY; vy = vx = 0;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    vy = dx * 0.5; vx = -dy * 0.35;
    ry += vy; rx = SP.clamp(rx + vx, -60, 40);
    idle = 0; apply();
  });
  var end = function () { dragging = false; };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('keydown', function (e) {
    var k = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
    if (!k) return;
    e.preventDefault(); ry += k[0]; rx = SP.clamp(rx + k[1], -60, 40); idle = 0; apply();
  });
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    if (dragging) return;
    idle += dt;
    // coast after a throw, then drift back into a slow turn
    vy *= Math.pow(0.04, dt); vx *= Math.pow(0.04, dt);
    ry += vy; rx = SP.clamp(rx + vx, -60, 40);
    if (!SP.reduced && idle > 1.2) { ry += 12 * dt; rx += (-18 - rx) * Math.min(1, dt * 1.5); }
    apply();
  }
  apply();
  requestAnimationFrame(frame);
})();
