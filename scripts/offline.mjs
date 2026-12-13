// Makes a copy of _site/ that works when opened straight from your computer
// (double-click index.html), with no web server. Links to folders ("about/")
// are rewritten to their files ("about/index.html").
//   npm run build:offline   →   _offline/   (open _offline/index.html)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, '_site'), DST = path.join(ROOT, '_offline');
if (!fs.existsSync(SRC)) { console.error('✖ Run "npm run build" first.'); process.exit(1); }
fs.rmSync(DST, { recursive: true, force: true });
fs.cpSync(SRC, DST, { recursive: true });

const fix = (m, attr, url) => {
  if (/^(https?:|mailto:|#|data:)/.test(url)) return m;
  url = url.replace(/\?v=[^"#]*/, '');
  let [p, h] = url.split('#');
  if (p === '.' || p === '..') p += '/index.html';
  else if (p.endsWith('/')) p += 'index.html';
  return `${attr}="${p}${h ? '#' + h : ''}"`;
};
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let n = 0;
for (const f of walk(DST)) {
  if (!f.endsWith('.html')) continue;
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/(href|src)="([^"]*)"/g, fix));
  n++;
}
const si = path.join(DST, 'search-index.json');
if (fs.existsSync(si)) {
  const idx = JSON.parse(fs.readFileSync(si, 'utf8')).map((x) => ({ ...x, u: x.u === '' || x.u.endsWith('/') ? x.u + 'index.html' : x.u.replace('/#', '/index.html#') }));
  fs.writeFileSync(si, JSON.stringify(idx));
}
console.log(`✔ Offline copy in _offline/ (${n} pages). Open _offline/index.html in your browser. Site search needs the live site.`);
