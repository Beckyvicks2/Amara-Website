/* Homepage background: contour lines of an optimization landscape with
   inertial iterates spiralling into its minima. Subtle, pausable, and
   static when the visitor prefers reduced motion. */
(function () {
  'use strict';
  var canvas = document.getElementById('hero-canvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toggle = document.querySelector('[data-hero-toggle]');
  var W = 0, H = 0, dpr = 1, contourCanvas = null, colors = {}, running = !reduce, visible = true, raf = 0;

  // Landscape: tilted quadratic bowl + two Gaussian wells
  function f(x, y) {
    return 0.07 * (x * x + 2.4 * y * y + 0.9 * x * y)
      - 1.25 * Math.exp(-((x - 1.6) * (x - 1.6) + (y - 0.4) * (y - 0.4)) / 1.3)
      - 0.95 * Math.exp(-((x + 1.2) * (x + 1.2) + (y + 1.1) * (y + 1.1)) / 0.8);
  }
  function grad(x, y) { var h = 1e-4; return [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)]; }
  // domain → canvas. The landscape sits to the right so text stays readable.
  var X0 = -6.5, X1 = 4.2, Y0 = -3, Y1 = 3;
  function toPx(x, y) { return [(x - X0) / (X1 - X0) * W, H - (y - Y0) / (Y1 - Y0) * H]; }

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    colors.line = cs.getPropertyValue('--illus-line').trim() || '#b9ad95';
    colors.accent = cs.getPropertyValue('--illus-accent').trim() || '#4a8583';
    colors.gold = cs.getPropertyValue('--illus-gold').trim() || '#c9a961';
  }

  function drawContours() {
    contourCanvas = document.createElement('canvas');
    contourCanvas.width = W * dpr; contourCanvas.height = H * dpr;
    var c = contourCanvas.getContext('2d'); c.scale(dpr, dpr);
    var nx = Math.round(W / 9), ny = Math.round(H / 9), vals = [], min = Infinity, max = -Infinity;
    for (var j = 0; j <= ny; j++) { vals[j] = []; for (var i = 0; i <= nx; i++) {
      var x = X0 + (X1 - X0) * i / nx, y = Y1 - (Y1 - Y0) * j / ny, v = f(x, y);
      vals[j][i] = v; if (v < min) min = v; if (v > max) max = v; } }
    var levels = 18, cw = W / nx, ch = H / ny;
    c.lineWidth = 1; c.strokeStyle = colors.line;
    for (var L = 1; L < levels; L++) {
      var t = L / levels, lv = min + (max - min) * Math.pow(t, 1.8);
      c.globalAlpha = 0.3 + 0.55 * (1 - t);
      c.beginPath();
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
        var a = vals[j][i], b = vals[j][i + 1], d = vals[j + 1][i], e = vals[j + 1][i + 1];
        var idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (e > lv ? 2 : 0) | (d > lv ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        var px = i * cw, py = j * ch;
        var top = [px + cw * (lv - a) / (b - a), py], right = [px + cw, py + ch * (lv - b) / (e - b)],
            bottom = [px + cw * (lv - d) / (e - d), py + ch], left = [px, py + ch * (lv - a) / (d - a)];
        var segs = { 1: [left, bottom], 2: [bottom, right], 3: [left, right], 4: [top, right], 5: [left, top, bottom, right], 6: [top, bottom], 7: [left, top],
          8: [left, top], 9: [top, bottom], 10: [left, bottom, top, right], 11: [top, right], 12: [left, right], 13: [bottom, right], 14: [left, bottom] }[idx];
        for (var s = 0; s < segs.length; s += 2) { c.moveTo(segs[s][0], segs[s][1]); c.lineTo(segs[s + 1][0], segs[s + 1][1]); }
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  // Inertial iterates
  var walkers = [];
  function spawn(delay) {
    var x = X0 + 2 + Math.random() * (X1 - X0 - 2.5), y = Y0 + 0.4 + Math.random() * (Y1 - Y0 - 0.8);
    return { pts: [[x, y]], prev: [x, y], x: [x, y], age: 0, wait: delay || 0, done: 0, theta: 0.72 + Math.random() * 0.12, lam: 0.55 };
  }
  function step(w) {
    var th = w.theta, wx = w.x[0] + th * (w.x[0] - w.prev[0]), wy = w.x[1] + th * (w.x[1] - w.prev[1]);
    var g = grad(wx, wy), nx = wx - w.lam * g[0], ny = wy - w.lam * g[1];
    w.prev = w.x; w.x = [nx, ny]; w.pts.push(w.x);
    if (Math.hypot(nx - w.prev[0], ny - w.prev[1]) < 2e-3 || w.pts.length > 160) w.done = 1;
  }
  function drawWalker(w, alpha) {
    if (w.pts.length < 2) return;
    ctx.globalAlpha = alpha * 0.85; ctx.strokeStyle = colors.accent; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (var i = 0; i < w.pts.length; i++) { var p = toPx(w.pts[i][0], w.pts[i][1]); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
    ctx.fillStyle = colors.accent;
    for (i = 0; i < w.pts.length; i += 2) { p = toPx(w.pts[i][0], w.pts[i][1]); ctx.globalAlpha = alpha * 0.5; ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, 6.283); ctx.fill(); }
    var last = toPx(w.x[0], w.x[1]);
    ctx.globalAlpha = alpha; ctx.fillStyle = colors.gold; ctx.beginPath(); ctx.arc(last[0], last[1], 3.6, 0, 6.283); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    if (contourCanvas) ctx.drawImage(contourCanvas, 0, 0, W, H);
    for (var k = 0; k < walkers.length; k++) {
      var w = walkers[k];
      if (w.wait > 0) { w.wait--; continue; }
      w.age++;
      if (!w.done && w.age % 5 === 0) step(w);
      var alpha = 1;
      if (w.done) { w.done++; alpha = Math.max(0, 1 - (w.done - 90) / 60); if (w.done > 150) { walkers[k] = spawn(30); continue; } }
      drawWalker(w, alpha);
    }
    if (running && visible) raf = requestAnimationFrame(frame);
  }

  function staticFrame() {
    ctx.clearRect(0, 0, W, H);
    if (contourCanvas) ctx.drawImage(contourCanvas, 0, 0, W, H);
    walkers.forEach(function (w) { while (!w.done) step(w); drawWalker(w, 0.9); });
  }

  function resize() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    readColors(); drawContours();
    if (!running) staticFrame();
  }

  walkers = [spawn(0), spawn(80), spawn(170)];
  resize();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
  document.addEventListener('themechange', function () { readColors(); drawContours(); if (!running) staticFrame(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
    visible = e[0].isIntersecting; if (visible && running) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  }).observe(canvas);
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; if (visible && running) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } });

  function setRunning(on) {
    running = on; cancelAnimationFrame(raf);
    if (toggle) { toggle.textContent = on ? 'Pause animation' : 'Play animation'; toggle.setAttribute('aria-pressed', String(!on)); }
    if (on) raf = requestAnimationFrame(frame); else staticFrame();
  }
  if (toggle) toggle.addEventListener('click', function () { setRunning(!running); });
  setRunning(running);
})();
