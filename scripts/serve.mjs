#!/usr/bin/env node
// Local preview server with automatic rebuilds.
//   npm run dev     → preview build (drafts visible), http://localhost:8080
//   npm start       → production build, http://localhost:8080
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');
const DEV = process.argv.includes('--dev');
const PORT = +(process.env.PORT || 8080);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain' };

function build() {
  try { execFileSync(process.execPath, [path.join(ROOT, 'scripts/build.mjs'), ...(DEV ? ['--dev'] : [])], { stdio: 'inherit' }); }
  catch { console.error('Build failed; fix the message above and save again.'); }
}
build();
let timer;
for (const dir of ['content', 'src', 'lab', 'static']) {
  fs.watch(path.join(ROOT, dir), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(build, 200); });
}
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.join(OUT, p);
  if (!file.startsWith(OUT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return fs.createReadStream(path.join(OUT, '404.html')).pipe(res); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`\n  Preview: http://localhost:${PORT}/  (${DEV ? 'drafts visible' : 'production view'}; edits rebuild automatically, Ctrl+C to stop)\n`));
