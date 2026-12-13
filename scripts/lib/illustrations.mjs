// Generated line-art illustrations for research cards, lab apps and projects.
// All drawn with currentColor/CSS variables so they adapt to light/dark mode.

const W = 240, H = 150;
const f = (n) => Number(n.toFixed(1));
const wrap = (inner, label) => label
  ? `<svg class="illus" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="" xmlns="http://www.w3.org/2000/svg" focusable="false"><title>${label}</title>${inner}</svg>`.replace(' aria-labelledby=""', '')
  : `<svg class="illus" viewBox="0 0 ${W} ${H}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" focusable="false">${inner}</svg>`;

function contours() {
  let s = '';
  for (let i = 1; i <= 7; i++) {
    const rx = 14 * i, ry = 8 * i;
    s += `<ellipse cx="150" cy="80" rx="${rx}" ry="${ry}" transform="rotate(-24 150 80)" fill="none" stroke="var(--illus-line)" stroke-width="1" opacity="${f(1 - i * 0.1)}"/>`;
  }
  // zig-zag gradient path + smooth inertial path
  const gd = [[28, 30], [70, 98], [92, 52], [118, 96], [128, 70], [140, 86], [146, 78], [150, 80]];
  const ip = [[28, 30], [62, 60], [104, 82], [138, 86], [152, 80], [150, 80]];
  s += `<polyline points="${gd.map((p) => p.join(',')).join(' ')}" fill="none" stroke="var(--illus-muted)" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  s += `<path d="M${ip.map((p) => p.join(',')).join(' L')}" fill="none" stroke="var(--illus-accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<circle cx="150" cy="80" r="3.5" fill="var(--illus-gold)"/><circle cx="28" cy="30" r="3" fill="var(--illus-accent)"/>`;
  return s;
}

function projection() {
  let s = `<path d="M110 20 L200 40 L215 115 L130 132 L88 80 Z" fill="var(--illus-fill)" stroke="var(--illus-line)" stroke-width="1.4"/>`;
  const pts = [[30, 30, 95, 58], [36, 120, 112, 120], [228, 20, 200, 40]];
  for (const [x, y, px, py] of pts) {
    s += `<line x1="${x}" y1="${y}" x2="${px}" y2="${py}" stroke="var(--illus-accent)" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    s += `<circle cx="${x}" cy="${y}" r="3" fill="var(--illus-muted)"/><circle cx="${px}" cy="${py}" r="3.5" fill="var(--illus-gold)"/>`;
  }
  s += `<text x="160" y="90" class="illus-label">C</text>`;
  return s;
}

function spiral() {
  let d = '';
  for (let t = 0; t <= 6 * Math.PI; t += 0.12) {
    const r = 62 * Math.exp(-0.16 * t);
    const x = 120 + r * Math.cos(t) * 1.4, y = 75 + r * Math.sin(t);
    d += (d ? ' L' : 'M') + f(x) + ',' + f(y);
  }
  let s = `<path d="${d}" fill="none" stroke="var(--illus-accent)" stroke-width="1.6"/>`;
  for (let k = 0; k < 14; k++) {
    const t = k * 0.45, r = 62 * Math.exp(-0.16 * t);
    s += `<circle cx="${f(120 + r * Math.cos(t) * 1.4)}" cy="${f(75 + r * Math.sin(t))}" r="2" fill="var(--illus-line)"/>`;
  }
  return s + `<circle cx="120" cy="75" r="4" fill="var(--illus-gold)"/>`;
}

function fractional() {
  let s = `<line x1="20" y1="130" x2="225" y2="130" stroke="var(--illus-line)"/><line x1="20" y1="130" x2="20" y2="15" stroke="var(--illus-line)"/>`;
  const curve = (fn, color, dash = '') => {
    let d = '';
    for (let i = 0; i <= 100; i++) {
      const t = i / 100 * 6, y = fn(t);
      d += (d ? ' L' : 'M') + f(20 + i * 2.05) + ',' + f(130 - 108 * y);
    }
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.8" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
  };
  // Mittag-Leffler-like slow decay vs exponential
  s += curve((t) => Math.exp(-t), 'var(--illus-muted)', '4 3');
  s += curve((t) => 1 / (1 + Math.pow(t, 0.7) * 1.1), 'var(--illus-accent)');
  s += curve((t) => 1 / (1 + Math.pow(t, 0.45) * 0.9), 'var(--illus-gold)');
  return s + `<text x="160" y="40" class="illus-label">α &lt; 1</text>`;
}

function cobweb() {
  let s = `<line x1="20" y1="135" x2="220" y2="135" stroke="var(--illus-line)"/><line x1="20" y1="135" x2="20" y2="10" stroke="var(--illus-line)"/>`;
  s += `<line x1="20" y1="135" x2="150" y2="10" stroke="var(--illus-muted)" stroke-dasharray="3 3"/>`;
  const T = (x) => 0.55 * x + 38; // in data coords 0..130
  let d = 'M', fx = (x) => 20 + x, fy = (y) => 135 - y;
  let pd = '';
  for (let x = 0; x <= 130; x += 2) pd += (pd ? ' L' : 'M') + fx(x) + ',' + f(fy(T(x) + 8 * Math.sin(x / 14)));
  s += `<path d="${pd}" fill="none" stroke="var(--illus-accent)" stroke-width="1.8"/>`;
  let x = 8, path = `M${fx(x)},${fy(0)}`;
  for (let k = 0; k < 7; k++) {
    const y = T(x) + 8 * Math.sin(x / 14);
    path += ` L${fx(x)},${f(fy(y))} L${f(fx(y))},${f(fy(y))}`;
    x = y;
  }
  s += `<path d="${path}" fill="none" stroke="var(--illus-gold)" stroke-width="1.3"/>`;
  return s;
}

function network() {
  const layers = [[40, [35, 65, 95, 125]], [120, [25, 55, 85, 115, 140].map((v) => v - 5)], [200, [60, 95]]];
  let s = '';
  for (let l = 0; l < layers.length - 1; l++) {
    const [x1, ys1] = layers[l], [x2, ys2] = layers[l + 1];
    for (const a of ys1) for (const b of ys2) s += `<line x1="${x1}" y1="${a}" x2="${x2}" y2="${b}" stroke="var(--illus-line)" stroke-width="0.7" opacity="0.7"/>`;
  }
  layers.forEach(([x, ys], i) => ys.forEach((y) => {
    s += `<circle cx="${x}" cy="${y}" r="6" fill="var(--illus-bg)" stroke="${i === 2 ? 'var(--illus-gold)' : 'var(--illus-accent)'}" stroke-width="1.6"/>`;
  }));
  return s;
}

function image() {
  let s = '';
  const n = 8, sz = 12;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = Math.max(0, 1 - Math.hypot(i - 3.5, j - 3.5) / 5.2);
    const blur = (v * 0.7 + 0.15).toFixed(2);
    s += `<rect x="${20 + j * sz}" y="${27 + i * sz}" width="${sz - 1}" height="${sz - 1}" fill="var(--illus-muted)" opacity="${blur}"/>`;
    const sharp = (Math.hypot(i - 3.5, j - 3.5) < 3 ? 0.95 : 0.12).toFixed(2);
    s += `<rect x="${124 + j * sz}" y="${27 + i * sz}" width="${sz - 1}" height="${sz - 1}" fill="var(--illus-accent)" opacity="${sharp}"/>`;
  }
  return s + `<path d="M114 75 l6 0 m-3 -3 l3 3 l-3 3" stroke="var(--illus-gold)" stroke-width="1.6" fill="none"/>`;
}

function map() {
  let s = '';
  const cells = [[40, 30, .3], [80, 30, .6], [120, 30, .45], [160, 30, .8], [40, 70, .5], [80, 70, .9], [120, 70, .7], [160, 70, .35], [40, 110, .25], [80, 110, .55], [120, 110, .4], [160, 110, .6]];
  for (const [x, y, v] of cells) s += `<rect x="${x}" y="${y}" width="38" height="38" rx="4" fill="var(--illus-accent)" opacity="${v}"/>`;
  return s + `<path d="M205 40 c0-12 18-12 18 0 c0 10 -9 20 -9 20 c0 0 -9 -10 -9 -20z" fill="var(--illus-gold)"/><circle cx="214" cy="40" r="3" fill="var(--illus-bg)"/>`;
}

function control() {
  let s = `<line x1="20" y1="130" x2="225" y2="130" stroke="var(--illus-line)"/>`;
  let d = '', u = '';
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    d += (d ? ' L' : 'M') + f(20 + 205 * t) + ',' + f(110 - 80 * (1 - Math.exp(-4 * t)) - 8 * Math.exp(-3 * t) * Math.sin(14 * t));
    u += (u ? ' L' : 'M') + f(20 + 205 * t) + ',' + f(125 - 30 * Math.exp(-3 * t));
  }
  s += `<line x1="20" y1="30" x2="225" y2="30" stroke="var(--illus-gold)" stroke-dasharray="4 4"/>`;
  return s + `<path d="${d}" fill="none" stroke="var(--illus-accent)" stroke-width="2"/><path d="${u}" fill="none" stroke="var(--illus-muted)" stroke-width="1.4" stroke-dasharray="3 3"/>`;
}

function lattice() {
  let s = '';
  const P = (i, j) => [120 + (i - j) * 18, 30 + (i + j) * 10];
  for (let i = 0; i <= 5; i++) {
    const [a, b] = P(i, 0), [c, d] = P(i, 5);
    s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="var(--illus-line)"/>`;
    const [e, g] = P(0, i), [h, k] = P(5, i);
    s += `<line x1="${e}" y1="${g}" x2="${h}" y2="${k}" stroke="var(--illus-line)"/>`;
  }
  for (const [i, j] of [[1, 2], [3, 1], [4, 4], [2, 4]]) { const [x, y] = P(i, j); s += `<circle cx="${x}" cy="${y}" r="4" fill="var(--illus-accent)"/>`; }
  const [x, y] = P(3, 3); s += `<circle cx="${x}" cy="${y}" r="5" fill="var(--illus-gold)"/>`;
  return s;
}

function pulse() {
  let d = 'M15,85 L70,85 L80,70 L90,85 L100,85 L108,40 L118,120 L128,60 L136,85 L225,85';
  let s = `<path d="${d}" fill="none" stroke="var(--illus-accent)" stroke-width="2" stroke-linejoin="round"/>`;
  for (let i = 0; i < 6; i++) s += `<circle cx="${150 + i * 13}" cy="${115 - (i % 3) * 9}" r="3" fill="${i % 2 ? 'var(--illus-gold)' : 'var(--illus-muted)'}"/>`;
  return s;
}

function operator() { return projection(); }

const LIB = { contours, projection, spiral, fractional, cobweb, network, image, map, control, lattice, pulse, operator };

export function illustration(name, label = 'Mathematical illustration') {
  const fn = LIB[name] || contours;
  return wrap(fn(), label);
}
