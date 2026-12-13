/* Geometric Optimization Visualizer
   Compares gradient descent, heavy-ball, Nesterov-type inertial extrapolation,
   and an inertial method with a self-adaptive (Lipschitz-free) step size. */
(function () {
  'use strict';
  var canvas = document.getElementById('ov-canvas'); if (!canvas) return;
  var W = 760, H = 520, ctx = Lab.setupCanvas(canvas, W, H);
  var bg = document.createElement('canvas'), bgx;
  var $ = function (id) { return document.getElementById(id); };
  var FN = {
    bowl: { f: function (x, y) { var c = Math.cos(.5), s = Math.sin(.5), u = c * x + s * y, v = -s * x + c * y; return 0.5 * (u * u + 14 * v * v); }, dom: { x0: -3.3, x1: 3.3, y0: -2.25, y1: 2.25 }, lam: 0.06, start: [-2.8, 1.6], min: [[0, 0]] },
    rosen: { f: function (x, y) { return (1 - x) * (1 - x) + 12 * (y - x * x) * (y - x * x); }, dom: { x0: -2, x1: 2, y0: -1, y1: 3 }, lam: 0.008, start: [-1.6, 2.4], min: [[1, 1]] },
    himmel: { f: function (x, y) { var a = x * x + y - 11, b = x + y * y - 7; return (a * a + b * b) / 20; }, dom: { x0: -5.5, x1: 5.5, y0: -5, y1: 5 }, lam: 0.08, start: [-0.3, 0.2], min: [[3, 2], [-2.805, 3.131], [-3.779, -3.283], [3.584, -1.848]] },
    wells: { f: function (x, y) { return 0.07 * (x * x + 2.4 * y * y + 0.9 * x * y) - 1.25 * Math.exp(-((x - 1.6) * (x - 1.6) + (y - .4) * (y - .4)) / 1.3) - 0.95 * Math.exp(-((x + 1.2) * (x + 1.2) + (y + 1.1) * (y + 1.1)) / .8); }, dom: { x0: -4.5, x1: 4.5, y0: -3, y1: 3 }, lam: 0.9, start: [-3.8, 2.4], min: [] }
  };
  var NAMES = { gd: 'Gradient', hb: 'Heavy ball', nes: 'Nesterov', isa: 'Inertial SA' };
  var IDX = { gd: 0, hb: 1, nes: 2, isa: 3 };
  var fn = FN.bowl, start = fn.start.slice(), runs = [], timer = 0;

  function grad(x, y) { var h = 1e-6 * Math.max(1, Math.abs(x) + Math.abs(y)); return [(fn.f(x + h, y) - fn.f(x - h, y)) / (2 * h), (fn.f(x, y + h) - fn.f(x, y - h)) / (2 * h)]; }
  function toPx(p) { var d = fn.dom; return [(p[0] - d.x0) / (d.x1 - d.x0) * W, H - (p[1] - d.y0) / (d.y1 - d.y0) * H]; }
  function toXY(px, py) { var d = fn.dom; return [d.x0 + px / W * (d.x1 - d.x0), d.y0 + (H - py) / H * (d.y1 - d.y0)]; }
  function lam() { return fn.lam * Math.pow(10, +$('ov-lam').value); }
  function theta() { return +$('ov-th').value; }

  function drawBg() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    bg.width = W * dpr; bg.height = H * dpr; bgx = bg.getContext('2d'); bgx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var c = Lab.colors(); bgx.fillStyle = c.bg; bgx.fillRect(0, 0, W, H);
    Lab.contours(bgx, fn.f, fn.dom, W, H, { nx: 150, levels: 26, power: fn === FN.rosen ? 3 : 2 });
    bgx.fillStyle = c.gold;
    fn.min.forEach(function (m) { var p = toPx(m); bgx.beginPath(); bgx.arc(p[0], p[1], 5, 0, 7); bgx.fill(); });
    document.querySelectorAll('[data-sw]').forEach(function (s) { s.style.background = c.series[+s.getAttribute('data-sw')]; });
  }

  function newRun(m) {
    return { m: m, x: start.slice(), prev: start.slice(), pts: [start.slice()], lam: m === 'isa' ? lam() * 4 : lam(), done: false, it: 0, conv: null };
  }
  function stepRun(r) {
    if (r.done) return;
    var th = theta(), L = lam(), x = r.x, p = r.prev, nx, g, w;
    if (r.m === 'gd') { g = grad(x[0], x[1]); nx = [x[0] - L * g[0], x[1] - L * g[1]]; }
    else if (r.m === 'hb') { g = grad(x[0], x[1]); nx = [x[0] - L * g[0] + th * (x[0] - p[0]), x[1] - L * g[1] + th * (x[1] - p[1])]; }
    else {
      w = [x[0] + th * (x[0] - p[0]), x[1] + th * (x[1] - p[1])];
      g = grad(w[0], w[1]); var lk = r.m === 'isa' ? r.lam : L;
      nx = [w[0] - lk * g[0], w[1] - lk * g[1]];
      if (r.m === 'isa') { // self-adaptive step: lambda_{n+1} = min(mu ||x+ - w|| / ||grad(x+) - grad(w)||, lambda_n)
        var g2 = grad(nx[0], nx[1]), dg = Math.hypot(g2[0] - g[0], g2[1] - g[1]), dx = Math.hypot(nx[0] - w[0], nx[1] - w[1]);
        if (dg > 1e-12) r.lam = Math.min(0.9 * dx / dg, r.lam);
      }
    }
    r.prev = x; r.x = nx; r.it++; r.pts.push(nx);
    var gn = grad(nx[0], nx[1]), gnorm = Math.hypot(gn[0], gn[1]);
    if (!isFinite(nx[0]) || Math.abs(nx[0]) > 1e3 || Math.abs(nx[1]) > 1e3) { r.done = true; r.diverged = true; }
    else if (gnorm < 1e-4 && Math.hypot(nx[0] - x[0], nx[1] - x[1]) < 1e-5) { r.done = true; r.conv = r.it; }
    else if (r.it >= 600) r.done = true;
  }
  function draw() {
    var c = Lab.colors();
    ctx.clearRect(0, 0, W, H); ctx.drawImage(bg, 0, 0, W, H);
    runs.forEach(function (r) {
      var col = c.series[IDX[r.m]];
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha = .95; ctx.beginPath();
      r.pts.forEach(function (p, i) { var q = toPx(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke();
      ctx.fillStyle = col; r.pts.forEach(function (p, i) { if (i % 2) return; var q = toPx(p); ctx.beginPath(); ctx.arc(q[0], q[1], 2.2, 0, 7); ctx.fill(); });
      var e = toPx(r.x); ctx.beginPath(); ctx.arc(e[0], e[1], 4.5, 0, 7); ctx.fill();
    });
    ctx.globalAlpha = 1;
    var s = toPx(start); ctx.strokeStyle = c.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s[0], s[1], 7, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s[0] - 11, s[1]); ctx.lineTo(s[0] + 11, s[1]); ctx.moveTo(s[0], s[1] - 11); ctx.lineTo(s[0], s[1] + 11); ctx.stroke();
  }
  function report() {
    $('ov-out').textContent = runs.length ? runs.map(function (r) {
      var st = r.diverged ? 'diverged' : r.conv ? 'converged: ' + r.conv + ' it.' : r.done ? 'no conv. (600)' : 'iteration ' + r.it;
      return NAMES[r.m].padEnd(13) + st + (r.m === 'isa' ? '  (λ=' + r.lam.toPrecision(2) + ')' : '');
    }).join('\n') : 'Select at least one algorithm.';
  }
  function run() {
    clearInterval(timer);
    var ms = Array.prototype.map.call(document.querySelectorAll('#ov-form input[name="m"]:checked'), function (i) { return i.value; });
    runs = ms.map(newRun);
    if (Lab.reduce) { runs.forEach(function (r) { while (!r.done) stepRun(r); }); draw(); report(); return; }
    timer = setInterval(function () {
      for (var k = 0; k < 2; k++) runs.forEach(stepRun);
      draw(); report();
      if (runs.every(function (r) { return r.done; })) clearInterval(timer);
    }, 30);
  }
  function setStart(p) { start = p; runs = []; clearInterval(timer); draw(); run(); }

  canvas.tabIndex = 0;
  canvas.addEventListener('pointerdown', function (e) {
    var r = canvas.getBoundingClientRect();
    setStart(toXY((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H));
  });
  canvas.addEventListener('keydown', function (e) {
    var d = fn.dom, sx = (d.x1 - d.x0) / 40, sy = (d.y1 - d.y0) / 40, mv = { ArrowLeft: [-sx, 0], ArrowRight: [sx, 0], ArrowUp: [0, sy], ArrowDown: [0, -sy] }[e.key];
    if (mv) { e.preventDefault(); start = [start[0] + mv[0], start[1] + mv[1]]; runs = []; draw(); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); }
  });
  $('ov-fn').addEventListener('change', function () { fn = FN[this.value]; start = fn.start.slice(); drawBg(); run(); });
  $('ov-lam').addEventListener('input', function () { $('ov-lam-o').textContent = Math.pow(10, +this.value).toFixed(2); });
  $('ov-th').addEventListener('input', function () { $('ov-th-o').textContent = (+this.value).toFixed(2); });
  ['ov-lam', 'ov-th'].forEach(function (id) { $(id).addEventListener('change', run); });
  document.querySelectorAll('#ov-form input[name="m"]').forEach(function (i) { i.addEventListener('change', run); });
  $('ov-run').addEventListener('click', run);
  $('ov-rand').addEventListener('click', function () { var d = fn.dom; setStart([d.x0 + Math.random() * (d.x1 - d.x0), d.y0 + Math.random() * (d.y1 - d.y0)]); });
  Lab.onTheme(function () { drawBg(); draw(); });
  drawBg(); run();
})();
