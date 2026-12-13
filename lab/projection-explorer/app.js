/* Convex Set & Projection Explorer: metric projections, the variational
   characterization, alternating projections, and Dykstra's algorithm. */
(function () {
  'use strict';
  var canvas = document.getElementById('pe-canvas'); if (!canvas) return;
  var W = 760, H = 520, ctx = Lab.setupCanvas(canvas, W, H), $ = function (id) { return document.getElementById(id); };
  var P = [110, 90], drag = false;
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1]; }, sub = function (a, b) { return [a[0] - b[0], a[1] - b[1]]; }, add = function (a, b) { return [a[0] + b[0], a[1] + b[1]]; }, mul = function (a, s) { return [a[0] * s, a[1] * s]; }, norm = function (a) { return Math.hypot(a[0], a[1]); };
  var poly = [[360, 150], [520, 175], [560, 330], [430, 410], [320, 300]];
  var halfA = (function () { var a = [0.45, -1], n = norm(a); return [a[0] / n, a[1] / n]; })(), halfB = dot(halfA, [430, 250]);
  var SETS = {
    disk: { name: 'Disk', proj: function (x) { var c = [470, 285], r = 135, d = sub(x, c), n = norm(d); return n <= r ? x.slice() : add(c, mul(d, r / n)); },
      draw: function (g) { g.beginPath(); g.arc(470, 285, 135, 0, 7); } },
    box: { name: 'Box', proj: function (x) { return [Math.min(640, Math.max(390, x[0])), Math.min(420, Math.max(190, x[1]))]; },
      draw: function (g) { g.beginPath(); g.rect(390, 190, 250, 230); } },
    half: { name: 'Half-space', proj: function (x) { var v = dot(halfA, x) - halfB; return v <= 0 ? x.slice() : sub(x, mul(halfA, v)); },
      draw: function (g) { // clip polygon of half-space to canvas
        var pts = [], corners = [[0, 0], [W, 0], [W, H], [0, H]];
        for (var i = 0; i < 4; i++) { var a = corners[i], b = corners[(i + 1) % 4], fa = dot(halfA, a) - halfB, fb = dot(halfA, b) - halfB;
          if (fa <= 0) pts.push(a); if (fa * fb < 0) { var t = fa / (fa - fb); pts.push(add(a, mul(sub(b, a), t))); } }
        g.beginPath(); pts.forEach(function (p, k) { k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); } },
    poly: { name: 'Polygon', proj: function (x) {
        var inside = true; for (var i = 0; i < poly.length; i++) { var a = poly[i], b = poly[(i + 1) % poly.length]; if ((b[0] - a[0]) * (x[1] - a[1]) - (b[1] - a[1]) * (x[0] - a[0]) < 0) inside = false; }
        if (inside) return x.slice();
        var best = null, bd = Infinity;
        for (i = 0; i < poly.length; i++) { a = poly[i]; b = poly[(i + 1) % poly.length]; var ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(x, a), ab) / dot(ab, ab))), q = add(a, mul(ab, t)), d = norm(sub(x, q)); if (d < bd) { bd = d; best = q; } }
        return best; },
      draw: function (g) { g.beginPath(); poly.forEach(function (p, k) { k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); } }
  };
  function mode() { return document.querySelector('#pe-form input[name="mode"]:checked').value; }
  function drawSet(key, color, fill) {
    var c = Lab.colors(); ctx.save(); SETS[key].draw(ctx); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
  }
  function pt(p, r, color, stroke) { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); if (stroke) { ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = color; ctx.fill(); } }
  function path(pts, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke();
    ctx.fillStyle = color; pts.forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, 7); ctx.fill(); });
  }
  function draw() {
    var c = Lab.colors(), A = $('pe-a').value, B = $('pe-b').value, m = mode(), out = [];
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, W, H);
    drawSet(A, c.accent, c.fill);
    if (m === 'pair') drawSet(B, c.gold, c.dark ? 'rgba(216,189,126,.10)' : 'rgba(201,169,97,.13)');
    if (m === 'single') {
      var q = SETS[A].proj(P), d = sub(P, q), dist = norm(d);
      if ($('pe-hyper').checked && dist > 0.5) { // supporting line through q, normal to P - q
        var t = [-d[1] / dist, d[0] / dist]; ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(q[0] - t[0] * 900, q[1] - t[1] * 900); ctx.lineTo(q[0] + t[0] * 900, q[1] + t[1] * 900); ctx.stroke(); ctx.restore();
      }
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = c.text; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore();
      pt(q, 6, c.gold); pt(P, 8, c.text, true); pt(P, 3, c.text);
      out.push('x         = (' + P.map(function (v) { return v.toFixed(0); }).join(', ') + ')');
      out.push('P_C(x)    = (' + q.map(function (v) { return v.toFixed(0); }).join(', ') + ')');
      out.push('‖x − P_C(x)‖ = ' + dist.toFixed(1) + (dist < 0.5 ? '  (x is in C)' : ''));
      if (dist >= 0.5) out.push('The dashed line separates x from C:\n⟨x − P_C x, y − P_C x⟩ ≤ 0 for all y in C.');
    } else {
      var pa = SETS[A].proj, pb = SETS[B].proj, s1 = c.series[1], s3 = c.series[3];
      if ($('pe-pocs').checked) { var x = P.slice(), pts = [x]; for (var k = 0; k < 60; k++) { x = pa(x); pts.push(x); x = pb(x); pts.push(x); } path(pts, s1); pt(x, 6, s1); out.push('Alternating projections → (' + x.map(function (v) { return v.toFixed(1); }).join(', ') + ')'); }
      if ($('pe-dyk').checked) { // Dykstra: converges to the projection of P onto A ∩ B
        var y = P.slice(), p = [0, 0], qq = [0, 0], dp = [y]; for (k = 0; k < 200; k++) { var z = pa(add(y, p)); p = add(add(y, p), mul(z, -1)); y = pb(add(z, qq)); qq = add(add(z, qq), mul(y, -1)); if (k < 40) { dp.push(z); dp.push(y); } }
        path(dp, s3); pt(y, 6, s3); out.push("Dykstra               → (" + y.map(function (v) { return v.toFixed(1); }).join(', ') + ')\n  distance from x: ' + norm(sub(P, y)).toFixed(1));
      }
      pt(P, 8, c.text, true); pt(P, 3, c.text);
      out.push('Dykstra returns the projection of x onto A ∩ B;\nalternating projections may stop at a different point of A ∩ B.');
    }
    $('pe-out').textContent = out.join('\n');
    document.querySelectorAll('[data-sw]').forEach(function (s) { s.style.background = c.series[+s.getAttribute('data-sw')]; });
    $('pe-b-wrap').hidden = $('pe-alg').hidden = m !== 'pair';
  }
  function setFromEvent(e) { var r = canvas.getBoundingClientRect(); P = [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; draw(); }
  canvas.addEventListener('pointerdown', function (e) { drag = true; canvas.setPointerCapture(e.pointerId); setFromEvent(e); });
  canvas.addEventListener('pointermove', function (e) { if (drag) setFromEvent(e); });
  canvas.addEventListener('pointerup', function () { drag = false; });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', function (e) {
    var s = e.shiftKey ? 25 : 6, mv = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if (mv) { e.preventDefault(); P = [Math.max(0, Math.min(W, P[0] + mv[0])), Math.max(0, Math.min(H, P[1] + mv[1]))]; draw(); }
  });
  $('pe-form').addEventListener('change', draw);
  Lab.onTheme(draw);
  draw();
})();
