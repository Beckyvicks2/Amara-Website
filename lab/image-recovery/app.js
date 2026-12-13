/* Image Recovery Demo (uses Chart.js)
   Deblurring:  min_x  1/2 ||A x - b||^2 + lambda ||W x||_1,
   A = Gaussian blur (periodic, self-adjoint), W = orthonormal Haar wavelet transform.
   Compares forward-backward splitting with an inertial, self-adaptive variant. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ir-orig') || typeof Chart === 'undefined') return;
  var N = 192, NN = N * N, orig, obs, chart, job = 0;

  // ---------- test images ----------
  function testImage(kind) {
    var c = document.createElement('canvas'); c.width = c.height = N; var g = c.getContext('2d');
    var grd = g.createLinearGradient(0, 0, N, N); grd.addColorStop(0, '#2a2a2a'); grd.addColorStop(1, '#8a8a8a'); g.fillStyle = grd; g.fillRect(0, 0, N, N);
    if (kind === 'text') {
      g.fillStyle = '#f0f0f0'; g.font = '600 64px Georgia, serif'; g.textAlign = 'center'; g.fillText('A.R.E', N / 2, 82);
      g.font = 'italic 26px Georgia, serif'; g.fillText('x* = P(x*)', N / 2, 122);
      for (var i = 0; i < 12; i++) { g.fillRect(20 + i * 13, 140, 1 + (i % 3), 38); }
    } else {
      g.fillStyle = '#eeeeee'; g.beginPath(); g.arc(62, 64, 38, 0, 7); g.fill();
      g.fillStyle = '#101010'; g.fillRect(104, 28, 66, 66);
      g.fillStyle = '#d0d0d0'; g.beginPath(); g.moveTo(30, 170); g.lineTo(92, 108); g.lineTo(112, 172); g.closePath(); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; for (var k = 0; k < 6; k++) { g.beginPath(); g.moveTo(124 + k * 9, 110); g.lineTo(124 + k * 9, 176); g.stroke(); }
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(150, 62, 12, 0, 7); g.fill();
    }
    return toGray(g.getImageData(0, 0, N, N).data);
  }
  function toGray(d) { var x = new Float32Array(NN); for (var i = 0; i < NN; i++) x[i] = (0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]) / 255; return x; }
  function fromFile(file, cb) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () { var c = document.createElement('canvas'); c.width = c.height = N; var g = c.getContext('2d'); var s = Math.min(img.width, img.height);
      g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, N, N); URL.revokeObjectURL(url); cb(toGray(g.getImageData(0, 0, N, N).data)); };
    img.src = url;
  }
  function show(canvas, x) {
    var g = canvas.getContext('2d'), im = g.createImageData(N, N);
    for (var i = 0; i < NN; i++) { var v = Math.max(0, Math.min(255, Math.round(x[i] * 255))); im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = v; im.data[4 * i + 3] = 255; }
    g.putImageData(im, 0, 0);
  }

  // ---------- operators ----------
  var kern = null;
  function makeKernel(s) { var r = Math.ceil(3 * s), k = new Float32Array(2 * r + 1), t = 0; for (var i = -r; i <= r; i++) { k[i + r] = Math.exp(-i * i / (2 * s * s)); t += k[i + r]; } for (i = 0; i < k.length; i++) k[i] /= t; return k; }
  function blur(x) { // separable, periodic boundary: symmetric kernel => A is self-adjoint, ||A|| <= 1
    var r = (kern.length - 1) / 2, tmp = new Float32Array(NN), y = new Float32Array(NN), i, j, k, s;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) { s = 0; for (k = -r; k <= r; k++) s += kern[k + r] * x[j * N + ((i + k + N) % N)]; tmp[j * N + i] = s; }
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) { s = 0; for (k = -r; k <= r; k++) s += kern[k + r] * tmp[((j + k + N) % N) * N + i]; y[j * N + i] = s; }
    return y;
  }
  var LEVELS = 4, S2 = Math.SQRT1_2;
  function haar(x, inverse) { // orthonormal 2D Haar on N x N (N divisible by 2^LEVELS)
    var y = Float32Array.from(x), t = new Float32Array(N), n, i, j, h;
    var lv = inverse ? LEVELS - 1 : 0;
    for (var l = 0; l < LEVELS; l++, inverse ? lv-- : lv++) {
      n = N >> lv; h = n >> 1;
      for (var pass = 0; pass < 2; pass++) {
        var rows = (pass === 0) !== !!inverse; // forward: rows then cols; inverse: cols then rows
        for (j = 0; j < n; j++) {
          for (i = 0; i < n; i++) t[i] = rows ? y[j * N + i] : y[i * N + j];
          if (!inverse) { for (i = 0; i < h; i++) { var a = t[2 * i], b = t[2 * i + 1]; set(rows, j, i, (a + b) * S2); set(rows, j, h + i, (a - b) * S2); } }
          else { for (i = 0; i < h; i++) { var s = t[i], d = t[h + i]; set(rows, j, 2 * i, (s + d) * S2); set(rows, j, 2 * i + 1, (s - d) * S2); } }
        }
      }
    }
    function set(rows, j, i, v) { if (rows) y[j * N + i] = v; else y[i * N + j] = v; }
    return y;
  }
  function prox(x, t) { // prox of t*lambda*||Wx||_1 : soft-threshold detail coefficients
    var c = haar(x, false), a = N >> LEVELS;
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) { if (i < a && j < a) continue; var k = j * N + i, v = c[k]; c[k] = v > t ? v - t : v < -t ? v + t : 0; }
    return haar(c, true);
  }
  function psnr(x) { var m = 0; for (var i = 0; i < NN; i++) { var d = Math.max(0, Math.min(1, x[i])) - orig[i]; m += d * d; } m /= NN; return 10 * Math.log10(1 / m); }
  function gradf(x, b) { var r = blur(x); for (var i = 0; i < NN; i++) r[i] -= b[i]; return blur(r); }

  // ---------- run ----------
  function setup() {
    kern = makeKernel(+$('ir-blur').value);
    var noise = +$('ir-noise').value, rg = Lab.rng(12345);
    obs = blur(orig); for (var i = 0; i < NN; i++) obs[i] += noise * Lab.randn(rg);
    show($('ir-orig'), orig); show($('ir-obs'), obs); $('ir-psnr-obs').textContent = '(' + psnr(obs).toFixed(1) + ' dB)';
  }
  function run() {
    var my = ++job; setup();
    var lam = Math.pow(10, +$('ir-reg').value), its = +$('ir-it').value, which = +$('ir-show').value, c = Lab.colors();
    // method 0: forward-backward with fixed step 1/L (L = 1);  method 1: inertial + self-adaptive step
    var m = [{ x: Float32Array.from(obs), name: 'Forward-backward', short: 'Forward-backward', ps: [] }, { x: Float32Array.from(obs), xp: Float32Array.from(obs), lam: 1.9, name: 'Inertial self-adaptive', short: 'Inertial adapt.', ps: [] }];
    var k = 0, t0 = performance.now();
    if (chart) chart.destroy();
    chart = new Chart($('ir-chart'), { type: 'line', data: { datasets: m.map(function (mm, i) { return { label: mm.name, data: [], borderColor: c.series[i ? 3 : 0], backgroundColor: c.series[i ? 3 : 0], borderWidth: 2, pointRadius: 0, borderDash: i ? [] : [5, 4] }; }) },
      options: { responsive: true, maintainAspectRatio: false, animation: false, parsing: false,
        scales: { x: { type: 'linear', min: 0, max: its, title: { display: true, text: 'Iteration', color: c.muted }, ticks: { color: c.muted } }, y: { title: { display: true, text: 'PSNR (dB), higher is better', color: c.muted }, ticks: { color: c.muted } } },
        plugins: { legend: { labels: { color: c.text, usePointStyle: true, pointStyle: 'line' } } } } });
    $('ir-rec-name').textContent = m[which].name;
    function iter() {
      // forward-backward
      var A = m[0], g = gradf(A.x, obs), z = new Float32Array(NN);
      for (var i = 0; i < NN; i++) z[i] = A.x[i] - g[i];
      A.x = prox(z, lam);
      // inertial self-adaptive forward-backward
      var B = m[1], th = k < 2 ? 0 : Math.min(0.9, (k - 1) / (k + 2)), w = new Float32Array(NN);
      for (i = 0; i < NN; i++) w[i] = B.x[i] + th * (B.x[i] - B.xp[i]);
      var gw = gradf(w, obs), z2 = new Float32Array(NN);
      for (i = 0; i < NN; i++) z2[i] = w[i] - B.lam * gw[i];
      var xn = prox(z2, lam * B.lam), gx = gradf(xn, obs), num = 0, den = 0;
      for (i = 0; i < NN; i++) { var dx = xn[i] - w[i], dg = gx[i] - gw[i]; num += dx * dx; den += dg * dg; }
      if (den > 1e-20) B.lam = Math.min(0.95 * Math.sqrt(num / den), B.lam);
      B.xp = B.x; B.x = xn; k++;
      m.forEach(function (mm, j) { var p = psnr(mm.x); mm.ps.push(p); chart.data.datasets[j].data.push({ x: k, y: p }); });
    }
    function report() {
      show($('ir-rec'), m[which].x); $('ir-psnr-rec').textContent = '(' + m[which].ps[m[which].ps.length - 1].toFixed(1) + ' dB)';
      chart.update('none');
      $('ir-out').textContent = 'Iteration ' + k + ' / ' + its + '\n' + m.map(function (mm) { return (mm.short).padEnd(16) + mm.ps[mm.ps.length - 1].toFixed(2) + ' dB'; }).join('\n') + '\nAdaptive step λ = ' + m[1].lam.toFixed(3) + '\nTime: ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s';
    }
    if (Lab.reduce) { while (k < its) iter(); report(); return; }
    (function loop() {
      if (my !== job) return;
      var t = performance.now(); while (k < its && performance.now() - t < 30) iter();
      report(); if (k < its) requestAnimationFrame(loop);
    })();
  }
  function load() {
    var v = $('ir-img').value;
    if (v === 'upload') { $('ir-file').click(); return; }
    orig = testImage(v); run();
  }
  $('ir-file').addEventListener('change', function () { if (this.files[0]) fromFile(this.files[0], function (x) { orig = x; run(); }); });
  [['ir-blur', 1], ['ir-noise', 3], ['ir-it', 0]].forEach(function (p) { $(p[0]).addEventListener('input', function () { $(p[0] + '-o').textContent = (+this.value).toFixed(p[1]); }); });
  $('ir-reg').addEventListener('input', function () { $('ir-reg-o').textContent = Math.pow(10, +this.value).toFixed(4); });
  $('ir-img').addEventListener('change', load);
  $('ir-run').addEventListener('click', run);
  $('ir-stop').addEventListener('click', function () { job++; });
  $('ir-show').addEventListener('change', run);
  Lab.onTheme(function () { if (orig) run(); });
  orig = testImage('shapes'); run();
})();
