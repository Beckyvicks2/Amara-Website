/* Numerical Algorithm Comparison Lab (uses Chart.js)
   Affine monotone variational inequality: find x* in C with <F(x*), x - x*> >= 0,
   F(x) = M x + q,  M = S + K  (S symmetric PSD, K skew-symmetric). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('al-chart') || typeof Chart === 'undefined') return;
  var seed = 7, chart = null;
  var NAMES = { pg: 'Projected gradient', eg: 'Extragradient', fbf: 'Tseng FBF', itseng: 'Inertial self-adaptive Tseng' }, IDX = { pg: 0, eg: 1, fbf: 2, itseng: 3 };

  function makeProblem() {
    var n = +$('al-n').value, ks = +$('al-k').value, ss = +$('al-s').value, r = Lab.rng(seed * 7919 + n), i, j, k;
    var M = new Float64Array(n * n), q = new Float64Array(n);
    var B = [], m = Math.max(1, Math.round(n / 4));
    for (i = 0; i < n; i++) { B[i] = new Float64Array(m); for (k = 0; k < m; k++) B[i][k] = Lab.randn(r) / Math.sqrt(n); }
    for (i = 0; i < n; i++) for (j = i; j < n; j++) {
      var s = 0; for (k = 0; k < m; k++) s += B[i][k] * B[j][k];
      s *= ss; var kk = j > i ? ks * Lab.randn(r) / Math.sqrt(n) : 0;
      M[i * n + j] = s + kk; M[j * n + i] = s - kk;
    }
    for (i = 0; i < n; i++) M[i * n + i] += 0.001; // keeps the operator (weakly) monotone
    for (i = 0; i < n; i++) q[i] = Lab.randn(r);
    // Lipschitz constant ||M||_2 via power iteration on M^T M
    var v = new Float64Array(n).fill(1 / Math.sqrt(n)), L = 1;
    for (var it = 0; it < 60; it++) { var w = mv(M, v, n), u = mtv(M, w, n), nu = Math.hypot.apply(null, u); L = Math.sqrt(nu); for (i = 0; i < n; i++) v[i] = u[i] / nu; }
    return { n: n, M: M, q: q, L: L };
  }
  function mv(M, x, n) { var y = new Float64Array(n); for (var i = 0; i < n; i++) { var s = 0, o = i * n; for (var j = 0; j < n; j++) s += M[o + j] * x[j]; y[i] = s; } return y; }
  function mtv(M, x, n) { var y = new Float64Array(n); for (var i = 0; i < n; i++) { var xi = x[i], o = i * n; for (var j = 0; j < n; j++) y[j] += M[o + j] * xi; } return y; }
  function F(P, x) { var y = mv(P.M, x, P.n); for (var i = 0; i < P.n; i++) y[i] += P.q[i]; return y; }
  function proj(x, set) {
    var n = x.length, y = new Float64Array(n), i;
    if (set === 'box') { for (i = 0; i < n; i++) y[i] = Math.max(-1, Math.min(1, x[i])); return y; }
    if (set === 'ball') { var s = 0; for (i = 0; i < n; i++) s += x[i] * x[i]; s = Math.sqrt(s); var f = s > 1 ? 1 / s : 1; for (i = 0; i < n; i++) y[i] = x[i] * f; return y; }
    // simplex (sort-based)
    var u = Array.prototype.slice.call(x).sort(function (a, b) { return b - a; }), c = 0, th = 0;
    for (i = 0; i < n; i++) { c += u[i]; var t = (c - 1) / (i + 1); if (u[i] - t > 0) th = t; }
    for (i = 0; i < n; i++) y[i] = Math.max(0, x[i] - th); return y;
  }
  var lin = function (a, b, s) { var y = new Float64Array(a.length); for (var i = 0; i < a.length; i++) y[i] = a[i] + s * b[i]; return y; };
  var diff = function (a, b) { var s = 0; for (var i = 0; i < a.length; i++) { var d = a[i] - b[i]; s += d * d; } return Math.sqrt(s); };
  function residual(P, x, set) { return diff(x, proj(lin(x, F(P, x), -1), set)); }

  function solve(P, alg, set, maxIt, theta) {
    var n = P.n, x = new Float64Array(n), xp = new Float64Array(n), lam = 0.9 / P.L, res = [], projs = 0, hit = null, t0 = performance.now();
    var lamA = 1.0, mu = 0.9; // self-adaptive: no Lipschitz constant used
    for (var k = 0; k < maxIt; k++) {
      var Fx, y, xn;
      if (alg === 'pg') { xn = proj(lin(x, F(P, x), -lam), set); projs++; }
      else if (alg === 'eg') { Fx = F(P, x); y = proj(lin(x, Fx, -lam), set); xn = proj(lin(x, F(P, y), -lam), set); projs += 2; }
      else if (alg === 'fbf') { Fx = F(P, x); y = proj(lin(x, Fx, -lam), set); var Fy = F(P, y); xn = new Float64Array(n); for (var i = 0; i < n; i++) xn[i] = y[i] - lam * (Fy[i] - Fx[i]); projs++; }
      else { // inertial self-adaptive Tseng
        var dx = diff(x, xp), eps = 1 / Math.pow(k + 1, 2), th = dx > 0 ? Math.min(theta, eps / dx) : theta; // safeguarded inertia: sum of th_k*||x_k - x_{k-1}|| is finite
        var w = lin(x, lin(x, xp, -1), th), Fw = F(P, w); y = proj(lin(w, Fw, -lamA), set); projs++;
        var Fy2 = F(P, y); xn = new Float64Array(n); for (i = 0; i < n; i++) xn[i] = y[i] - lamA * (Fy2[i] - Fw[i]);
        var dF = diff(Fw, Fy2), pk = 1 / Math.pow(k + 1, 1.1);
        lamA = dF > 1e-14 ? Math.min(mu * diff(w, y) / dF, lamA + pk) : lamA + pk;
      }
      xp = x; x = xn;
      var r = residual(P, x, set);
      if (!isFinite(r) || r > 1e8) { res.push(null); break; }
      res.push(r);
      if (hit === null && r < 1e-6) { hit = k + 1; if (k > 20) break; }
    }
    return { res: res, hit: hit, projs: projs, ms: performance.now() - t0 };
  }

  function run() {
    var P = makeProblem(), set = $('al-set').value, maxIt = +$('al-it').value, theta = +$('al-th').value, c = Lab.colors();
    var algs = Array.prototype.map.call(document.querySelectorAll('#al-form input[name="alg"]:checked'), function (i) { return i.value; });
    var out = algs.map(function (a) { return { a: a, r: solve(P, a, set, maxIt, theta) }; });
    var datasets = out.map(function (o) {
      return { label: NAMES[o.a], data: o.r.res.map(function (v, i) { return { x: i + 1, y: v }; }).filter(function (p, i, arr) { return i < 400 || i % Math.ceil(arr.length / 400) === 0 || i === arr.length - 1; }),
        borderColor: c.series[IDX[o.a]], backgroundColor: c.series[IDX[o.a]], borderWidth: 2, pointRadius: 0, tension: 0, borderDash: o.a === 'pg' ? [5, 4] : [] };
    });
    if (chart) chart.destroy();
    chart = new Chart($('al-chart'), {
      type: 'line', data: { datasets: datasets },
      options: { responsive: true, maintainAspectRatio: false, animation: Lab.reduce ? false : { duration: 500 }, parsing: false,
        scales: { x: { type: 'linear', title: { display: true, text: 'Iteration', color: c.muted }, ticks: { color: c.muted }, grid: { color: c.dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)' } },
                  y: { type: 'logarithmic', title: { display: true, text: 'Residual ‖x − P_C(x − F(x))‖', color: c.muted }, ticks: { color: c.muted, callback: function (v) { var l = Math.log10(v); return Math.abs(l - Math.round(l)) < 1e-9 ? '10^' + Math.round(l) : ''; } }, grid: { color: c.dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)' } } },
        plugins: { legend: { labels: { color: c.text, usePointStyle: true, pointStyle: 'line' } }, tooltip: { mode: 'nearest', intersect: false } } }
    });
    var tb = $('al-table').querySelector('tbody');
    tb.innerHTML = out.map(function (o) {
      var last = o.r.res.filter(function (v) { return v != null; }).pop();
      return '<tr><th scope="row">' + NAMES[o.a] + '</th><td>' + (o.r.hit ? o.r.hit : (o.r.res.indexOf(null) > -1 ? 'diverged' : 'not reached')) + '</td><td>' + (last != null ? last.toExponential(2) : '—') + '</td><td>' + o.r.projs + '</td><td>' + o.r.ms.toFixed(0) + '</td></tr>';
    }).join('');
    document.querySelectorAll('[data-sw]').forEach(function (s) { s.style.background = c.series[+s.getAttribute('data-sw')]; });
  }
  [['al-n', 0], ['al-k', 1], ['al-s', 2], ['al-it', 0], ['al-th', 2]].forEach(function (p) {
    var el = $(p[0]); el.addEventListener('input', function () { $(p[0] + '-o').textContent = (+el.value).toFixed(p[1]); });
  });
  $('al-run').addEventListener('click', run);
  $('al-new').addEventListener('click', function () { seed++; run(); });
  Lab.onTheme(run);
  run();
})();
