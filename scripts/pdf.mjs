#!/usr/bin/env node
// Generates the downloadable CV and résumé PDFs from the built /cv/ and
// /resume/ pages using headless Chrome/Chromium.
//   node scripts/pdf.mjs            (after: node scripts/build.mjs)
// If you prefer your own PDF, put it in static/files/cv/ with the same
// file name and it will be used instead (this script then skips it).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');
const site = yaml.load(fs.readFileSync(path.join(ROOT, 'content/site.yml'), 'utf8'));
const candidates = [process.env.CHROME_PATH, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean);
function findChrome() {
  for (const c of candidates) { try { execFileSync(c, ['--version'], { stdio: 'ignore' }); return c; } catch { /* try next */ } }
  return null;
}
const chrome = findChrome();
if (!chrome) { console.warn('⚠ Chrome/Chromium not found: PDFs not generated. Set CHROME_PATH or install Chrome.'); process.exit(0); }
const jobs = [['cv/index.html', site.cv.academic_pdf], ['resume/index.html', site.cv.resume_pdf]];
for (const [page, target] of jobs) {
  if (fs.existsSync(path.join(ROOT, 'static', target))) { console.log(`• Using your own ${target}`); continue; }
  const src = path.join(OUT, page), dst = path.join(OUT, target);
  if (!fs.existsSync(src)) { console.warn(`⚠ ${page} not built yet; run the build first.`); continue; }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  execFileSync(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--force-prefers-reduced-motion', '--no-pdf-header-footer',
    '--virtual-time-budget=4000', `--print-to-pdf=${dst}`, 'file://' + src], { stdio: 'ignore' });
  console.log(`✔ ${target} (${Math.round(fs.statSync(dst).size / 1024)} KB)`);
}
