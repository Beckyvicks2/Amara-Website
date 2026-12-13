/* Shared helpers for Math Lab apps. */
window.Lab = (function () {
  'use strict';
  function css(name, fb) { var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return v || fb; }
  function colors() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      dark: dark, bg: css('--bg', '#fcf6fa'), surface: css('--surface', '#fff'), text: css('--text', '#2a2d33'), muted: css('--text-muted', '#5a5f69'),
      line: css('--illus-line', '#d6bccd'), accent: css('--illus-accent', '#8a5cc9'), gold: css('--illus-gold', '#d6589a'), fill: css('--illus-fill', 'rgba(74,133,131,.12)'),
      series: dark ? ['#a99bb3', '#f08cc0', '#c9a3ff', '#7fd0c9', '#f2c46b'] : ['#7a6a80', '#b8326f', '#6a3fb0', '#2c6e6b', '#b0761a']
    };
  }
  // Canvas with device-pixel-ratio scaling; drawing uses logical width/height.
  function setupCanvas(canvas, w, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    var ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }
  // Marching-squares contour lines of f over a domain, drawn into ctx.
  function contours(ctx, f, dom, w, h, opts) {
    opts = opts || {};
    var nx = opts.nx || 110, ny = opts.ny || Math.round(nx * h / w), vals = [], min = Infinity, max = -Infinity, i, j;
    for (j = 0; j <= ny; j++) { vals[j] = []; for (i = 0; i <= nx; i++) {
      var v = f(dom.x0 + (dom.x1 - dom.x0) * i / nx, dom.y1 - (dom.y1 - dom.y0) * j / ny);
      if (!isFinite(v)) v = 1e6; vals[j][i] = v; if (v < min) min = v; if (v > max) max = v; } }
    var cw = w / nx, ch = h / ny, levels = opts.levels || 22, pw = opts.power || 2.2, c = colors();
    ctx.save(); ctx.lineWidth = 1;
    for (var L = 1; L < levels; L++) {
      var t = L / levels, lv = min + (max - min) * Math.pow(t, pw);
      ctx.strokeStyle = c.line; ctx.globalAlpha = 0.35 + 0.5 * (1 - t);
      ctx.beginPath();
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
        var a = vals[j][i], b = vals[j][i + 1], d = vals[j + 1][i], e = vals[j + 1][i + 1];
        var idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (e > lv ? 2 : 0) | (d > lv ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        var px = i * cw, py = j * ch;
        var T = [px + cw * (lv - a) / (b - a), py], R = [px + cw, py + ch * (lv - b) / (e - b)], B = [px + cw * (lv - d) / (e - d), py + ch], Lf = [px, py + ch * (lv - a) / (d - a)];
        var s = { 1: [Lf, B], 2: [B, R], 3: [Lf, R], 4: [T, R], 5: [Lf, T, B, R], 6: [T, B], 7: [Lf, T], 8: [Lf, T], 9: [T, B], 10: [Lf, B, T, R], 11: [T, R], 12: [Lf, R], 13: [B, R], 14: [Lf, B] }[idx];
        for (var k = 0; k < s.length; k += 2) { ctx.moveTo(s[k][0], s[k][1]); ctx.lineTo(s[k + 1][0], s[k + 1][1]); }
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function onTheme(fn) { document.addEventListener('themechange', function () { setTimeout(fn, 30); }); }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Box-Muller normal sampler with seed
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; }; }
  function randn(r) { var u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  return { colors: colors, setupCanvas: setupCanvas, contours: contours, onTheme: onTheme, reduce: reduce, rng: rng, randn: randn };
})();
