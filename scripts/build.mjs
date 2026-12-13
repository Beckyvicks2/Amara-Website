#!/usr/bin/env node
// =====================================================================
//  Static site generator for Amara Rebecca Eze's academic website.
//  Reads content/ (YAML + Markdown), writes the finished site to _site/.
//
//    node scripts/build.mjs          production build (drafts hidden)
//    node scripts/build.mjs --dev    preview build (drafts + placeholders)
//
//  You normally never need to edit this file: edit content/ instead.
// =====================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { createRenderer, frontMatter, escapeHtml as esc, inlineText, tex, readingTime } from './lib/md.mjs';
import { layout, icon, monogram, socialLinks } from './lib/layout.mjs';
import { illustration } from './lib/illustrations.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const DEV = args.includes('--dev');
const OUT = path.join(ROOT, args.includes('--out') ? args[args.indexOf('--out') + 1] : '_site');

// ---------- loading ---------------------------------------------------
const problems = [];
function loadYaml(rel) {
  const file = path.join(ROOT, 'content', rel);
  if (!fs.existsSync(file)) return null;
  try { return yaml.load(fs.readFileSync(file, 'utf8')); }
  catch (e) { problems.push(`${rel}: ${e.message.split('\n')[0]}`); return null; }
}
function loadMd(rel) {
  const file = path.join(ROOT, 'content', rel);
  if (!fs.existsSync(file)) return null;
  return frontMatter(fs.readFileSync(file, 'utf8'));
}
function loadDir(rel) {
  const dir = path.join(ROOT, 'content', rel);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_')).sort().map((f) => {
    const { data, body } = frontMatter(fs.readFileSync(path.join(dir, f), 'utf8'));
    return { ...data, slug: data.slug || f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''), body, file: `${rel}/${f}` };
  });
}

const site = loadYaml('site.yml');
const D = {};
for (const n of ['publications', 'research', 'talks', 'awards', 'timeline', 'teaching', 'mentorship', 'grants', 'service', 'skills', 'news', 'lab', 'gallery', 'cv', 'figures']) {
  D[n] = loadYaml(`data/${n}.yml`) ?? (['teaching', 'mentorship', 'service', 'skills', 'gallery', 'cv'].includes(n) ? {} : []);
}
if (problems.length) {
  console.error('\n✖ Could not read some content files. Please fix:\n  - ' + problems.join('\n  - ') + '\n');
  process.exit(1);
}
const md = createRenderer({ dev: DEV });
const showDraft = (item) => DEV || site.publish_drafts || (item?.review || 'approved') !== 'pending';
const isDraft = (item) => (item?.review || 'approved') === 'pending';

// ---------- helpers -----------------------------------------------------
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function fmtDate(d, short = false) {
  if (!d) return '';
  const [y, m, day] = String(d).split('-');
  if (!m) return y;
  const mn = short ? MONTHS[+m - 1].slice(0, 3) : MONTHS[+m - 1];
  return day ? `${mn} ${+day}, ${y}` : `${mn} ${y}`;
}
const year = (d) => String(d || '').slice(0, 4);
const TODAY = new Date().toISOString().slice(0, 10);
// An item is "upcoming" when its date (YYYY, YYYY-MM or YYYY-MM-DD) starts after today.
const isUpcoming = (d) => { const s = String(d || ''); if (!s) return false; const end = s.length === 4 ? s + '-01-01' : s.length === 7 ? s + '-01' : s; return end > TODAY; };
const sortDesc = (a, b) => String(b.date || b.year || '').localeCompare(String(a.date || a.year || ''));
const href = (rel, h) => (!h ? '' : /^(https?:|mailto:|#)/.test(h) ? h : rel + h);
const ext = (h) => /^https?:/.test(h || '');
const extAttr = (h) => (ext(h) ? ' target="_blank" rel="noopener"' : '');
const relFor = (p) => (p ? '../'.repeat(p.split('/').filter(Boolean).length) : './');
const plain = (s = '') => String(s).replace(/\$[^$]*\$/g, '').replace(/[*_`#>\[\]]/g, '').replace(/\s+/g, ' ').trim();
const clip = (s, n = 160) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

const pages = []; // { path, title, description, body, ... }
const avail = new Set();
const searchIndex = [];
function addPage(p) {
  pages.push(p);
  avail.add(p.path);
  if (p.search !== false) searchIndex.push({ t: p.title || site.profile.name, u: p.path, k: p.kind || 'Page', d: clip(plain(p.description || ''), 140) });
}

const pageHeader = (eyebrow, title, lead = '', extra = '') => `
<header class="page-hero">
  <div class="container narrow">
    ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
    <h1>${title}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
    ${extra}
  </div>
</header>`;
const draftNote = (item) => (DEV && isDraft(item) ? `<p class="draft-pill" role="note">Draft: awaiting your review</p>` : '');

// ---------- derived data ------------------------------------------------
const pubsAll = D.publications.map((p) => ({ ...p, date: p.date || String(p.year) }));
const pubVisible = (p) => ['published', 'accepted', 'preprint'].includes(p.status) || p.public === true;
const pubs = pubsAll.filter(pubVisible).sort(sortDesc);
const pubById = Object.fromEntries(pubs.map((p) => [p.id, p]));
const talks = [...D.talks].sort(sortDesc);
const talkById = Object.fromEntries(talks.map((t) => [t.id, t]));
const awards = [...D.awards].sort(sortDesc);
const awardById = Object.fromEntries(awards.map((a) => [a.id, a]));
const areas = D.research;
const areaById = Object.fromEntries(areas.map((a) => [a.id, a]));
const projectsAll = loadDir('projects');
const projects = projectsAll.filter(showDraft);
const postsAll = loadDir('blog').map((p) => ({ ...p, date: String(p.date || '') }));
const posts = postsAll.filter(showDraft).sort(sortDesc);
const presented = talks.filter((t) => t.title);
const counts = {
  publications_published: pubs.filter((p) => p.status === 'published').length,
  talks_presented: presented.length,
  awards_honors: awards.filter((a) => a.category !== 'travel').length,
  awards_travel: awards.filter((a) => a.category === 'travel').length,
};
const TALK_TYPES = { oral: 'Oral presentation', poster: 'Poster presentation', 'three-minute-thesis': 'Three Minute Thesis', seminar: 'Seminar / course talk', workshop: 'Workshop', attendance: 'Conference participation', presentation: 'Presentation', invited: 'Invited talk' };
const STATUS = { published: 'Published', accepted: 'Accepted', preprint: 'Preprint', submitted: 'Submitted', 'in-preparation': 'In preparation' };
const AWARD_CATS = { presentation: 'Presentation award', poster: 'Poster award', academic: 'Academic distinction', scholarship: 'Scholarship', travel: 'Travel grant' };

// ---------- publication helpers ----------------------------------------
const authorList = (authors) => authors.map((a) => (a.me ? `<strong class="me">${esc(a.name)}</strong>` : esc(a.name))).join(', ');
function venueLine(p) {
  const bits = [];
  if (p.venue) bits.push(`<em>${esc(p.venue)}</em>`);
  let vol = '';
  if (p.volume) vol += esc(p.volume);
  if (p.issue) vol += `(${esc(p.issue)})`;
  if (vol) bits.push(vol);
  if (p.article) bits.push(`Article ${esc(p.article)}`);
  if (p.pages) bits.push(`pp. ${esc(p.pages)}`);
  bits.push(esc(p.year));
  return bits.join(', ');
}
function citationText(p) {
  const au = p.authors.map((a) => a.name).join(', ');
  let s = `${au} (${p.year}). ${p.title}.`;
  if (p.venue) s += ` ${p.venue}`;
  if (p.volume) s += `, ${p.volume}${p.issue ? `(${p.issue})` : ''}`;
  if (p.article) s += `, ${p.article}`;
  if (p.pages) s += `, ${p.pages}`;
  s += '.';
  if (p.doi) s += ` https://doi.org/${p.doi}`;
  return s;
}
function bibtex(p) {
  if (p.bibtex) return p.bibtex.trim();
  const last = p.authors[0].name.split(' ').pop().toLowerCase().replace(/[^a-z]/g, '');
  const w = p.title.toLowerCase().split(/\W+/).find((x) => x.length > 3) || 'paper';
  const key = `${last}${p.year}${w}`;
  const type = p.type === 'conference' ? 'inproceedings' : p.type === 'journal' ? 'article' : 'misc';
  const f = [
    ['title', `{${p.title}}`],
    ['author', p.authors.map((a) => { const parts = a.name.split(' '); const l = parts.pop(); return `${l}, ${parts.join(' ')}`; }).join(' and ')],
    [p.type === 'conference' ? 'booktitle' : 'journal', p.venue],
    ['volume', p.volume], ['number', p.issue], ['pages', (p.pages || p.article || '').replace('–', '--')],
    ['year', p.year], ['publisher', p.publisher], ['doi', p.doi],
  ].filter(([, v]) => v);
  return `@${type}{${key},\n${f.map(([k, v]) => `  ${k.padEnd(9)} = {${String(v).replace(/^\{|\}$/g, '')}}`).join(',\n')}\n}`;
}
function pubCard(p, rel, { full = false } = {}) {
  const st = p.status;
  const btn = (h, label, ic) => `<a class="chip-btn" href="${href(rel, h)}"${extAttr(h)}>${icon(ic)}${label}</a>`;
  return `<article class="pub-card reveal" id="${p.id}" data-year="${p.year}" data-status="${st}" data-type="${p.type}" data-areas="${(p.areas || []).join(' ')}" data-text="${esc((p.title + ' ' + p.authors.map((a) => a.name).join(' ') + ' ' + (p.venue || '') + ' ' + (p.keywords || []).join(' ')).toLowerCase())}">
  <div class="pub-meta-top"><span class="badge badge-${st}">${STATUS[st] || st}</span><span class="pub-year">${p.year}</span>${p.type ? `<span class="pub-type">${p.type === 'journal' ? 'Journal article' : p.type === 'conference' ? 'Conference proceedings' : p.type === 'preprint' ? 'Preprint' : 'Research output'}</span>` : ''}</div>
  <h3 class="pub-title"><a href="${rel}publications/${p.id}/">${esc(p.title)}</a></h3>
  <p class="pub-authors">${authorList(p.authors)}</p>
  ${p.name_note ? `<p class="pub-note">${esc(p.name_note)}</p>` : ''}
  ${p.venue ? `<p class="pub-venue">${venueLine(p)}</p>` : ''}
  ${(p.abstract || p.summary) ? `<details class="pub-abstract"${full ? ' open' : ''}><summary>${p.abstract ? 'Abstract' : 'Summary'}</summary><div>${p.abstract ? inlineText(p.abstract) : `<p>${inlineText(p.summary)}</p><p class="fine">Plain-language summary written for this site${DEV && !p.abstract ? ' (paste the official abstract into publications.yml)' : ''}.</p>`}</div></details>` : ''}
  <div class="pub-actions">
    ${p.doi ? btn(`https://doi.org/${p.doi}`, 'DOI', 'external') : ''}
    ${p.url && (!p.doi || !p.url.includes(p.doi)) ? btn(p.url, 'Publisher', 'external') : ''}
    ${p.pdf ? btn(p.pdf, 'PDF', 'pdf') : ''}
    ${p.code ? btn(p.code, 'Code', 'code') : ''}
    ${p.demo ? btn(p.demo, 'Live demo', 'play') : ''}
    <button class="chip-btn" type="button" data-copy="${esc(citationText(p))}">${icon('copy')}Copy citation</button>
    <button class="chip-btn" type="button" data-copy="${esc(bibtex(p))}">${icon('copy')}BibTeX</button>
  </div>
</article>`;
}

// ---------- shared fragments --------------------------------------------
const areaChips = (ids = [], rel) => ids.filter((id) => areaById[id]).map((id) => `<a class="tag" href="${rel}research/#${id}">${esc(areaById[id].title)}</a>`).join('');
const albumByTalk = Object.fromEntries((D.gallery.albums || []).filter((a) => a.talk && (a.photos || []).length).map((a) => [a.talk, a]));
const albumById = Object.fromEntries((D.gallery.albums || []).filter((a) => (a.photos || []).length).map((a) => [a.id, a]));
// Small clickable photo strip shown right on a talk or award entry; opens the shared lightbox.
function photoStrip(al, rel, label) {
  if (!al) return '';
  return `<ul class="photo-strip" data-gallery aria-label="${esc(label || 'Photos: ' + al.title)}">${al.photos.map((ph) => `<li><button type="button" class="photo-btn" data-full="${href(rel, ph.src)}" data-caption="${esc([ph.caption, fmtDate(ph.date), ph.location].filter(Boolean).join(' · '))}" aria-label="View larger: ${esc(ph.alt)}"><img src="${href(rel, ph.thumb || ph.src)}" alt="${esc(ph.alt)}" loading="lazy" decoding="async"></button></li>`).join('')}</ul>`;
}
const lightboxHtml = () => `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer" hidden>
  <button type="button" class="lb-close" aria-label="Close viewer">${icon('close')}</button>
  <button type="button" class="lb-prev" aria-label="Previous image">‹</button>
  <figure><img alt=""><figcaption></figcaption></figure>
  <button type="button" class="lb-next" aria-label="Next image">›</button>
</div>`;
const awardAlbum = (a) => (a.album && albumById[a.album]) || (a.talk && albumByTalk[a.talk]) || null;
function talkItem(t, rel) {
  const aw = t.award && awardById[t.award];
  return `<li class="talk-item reveal" data-year="${year(t.date)}" data-type="${t.type}" data-country="${esc(t.country || '')}" id="talk-${t.id}">
  <div class="talk-date">${esc(t.date_note || fmtDate(t.date, true))}</div>
  <div class="talk-body">
    <p class="talk-type"><span class="badge badge-type">${TALK_TYPES[t.type] || t.type}</span>${aw ? `<a class="badge badge-award" href="${rel}awards/#${aw.id}">★ ${esc(aw.title.split(':')[0])}</a>` : ''}</p>
    ${t.title ? `<h3 class="talk-title">“${esc(t.title)}”</h3>` : ''}${t.with ? `<p class="talk-with">With ${esc(t.with)}</p>` : ''}
    <p class="talk-event">${t.website ? `<a href="${esc(t.website)}" target="_blank" rel="noopener">${esc(t.event)}</a>` : esc(t.event)}</p>
    <p class="talk-place">${icon('pin')}${esc([t.city, t.country].filter(Boolean).join(', '))}${t.organizer ? ` · ${esc(t.organizer)}` : ''}</p>
    ${photoStrip(albumByTalk[t.id], rel, `Photos from ${t.event}`)}
    ${t.abstract ? `<details class="pub-abstract"><summary>Abstract</summary><div>${inlineText(t.abstract)}</div></details>` : ''}
    ${(t.slides || t.poster || albumByTalk[t.id]) ? `<div class="pub-actions">${t.slides ? `<a class="chip-btn" href="${href(rel, t.slides)}">${icon('pdf')}Slides</a>` : ''}${t.poster ? `<a class="chip-btn" href="${href(rel, t.poster)}">${icon('pdf')}Poster</a>` : ''}${albumByTalk[t.id] ? `<a class="chip-btn" href="${rel}gallery/#${albumByTalk[t.id].id}">${icon('camera')}See in gallery</a>` : ''}</div>` : ''}
  </div>
</li>`;
}
function photoImg(rel, base, alt, cls = '', sizes = '(max-width: 700px) 60vw, 360px', eager = false) {
  if (/\.(jpe?g|png|webp|avif)$/i.test(base)) return `<picture class="${cls}"><img src="${rel}${base}" alt="${esc(alt)}" width="480" height="480" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
  return `<picture class="${cls}"><source type="image/webp" srcset="${rel}${base}-480.webp 480w, ${rel}${base}-960.webp 960w" sizes="${sizes}"><img src="${rel}${base}-480.jpg" srcset="${rel}${base}-480.jpg 480w, ${rel}${base}-960.jpg 960w" sizes="${sizes}" alt="${esc(alt)}" width="480" height="480" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}
const portrait = (rel, cls = 'portrait', eager = false) => site.profile.photo
  ? `<div class="${cls}">${photoImg(rel, site.profile.photo, site.profile.photo_alt, '', '(max-width: 700px) 60vw, 360px', eager)}</div>`
  : `<div class="${cls} portrait-fallback">${monogram(site.profile.initials)}</div>`;

const personLd = () => ({
  '@context': 'https://schema.org', '@type': 'Person', name: site.profile.name, alternateName: [site.profile.short_name, site.profile.former_name].filter(Boolean),
  jobTitle: site.profile.position, description: site.description, url: site.url || undefined,
  image: site.url && site.profile.photo ? `${site.url}/${/\.(jpe?g|png|webp)$/i.test(site.profile.photo) ? site.profile.photo : site.profile.photo + '-960.jpg'}` : undefined,
  email: `mailto:${site.links.email_primary}`,
  affiliation: { '@type': 'CollegeOrUniversity', name: site.profile.institution, department: site.profile.department },
  alumniOf: (D.cv.education || []).map((e) => ({ '@type': 'CollegeOrUniversity', name: e.institution })),
  knowsAbout: site.interests,
  sameAs: [site.links.google_scholar, site.links.orcid, site.links.linkedin, site.links.github].filter(Boolean),
});

// =====================================================================
//  PAGES
// =====================================================================

// ---------- Home ------------------------------------------------------
function homePage() {
  const rel = './';
  const L = site.links;
  const recentPubs = pubs.filter((p) => p.status === 'published').slice(0, 3);
  const news = D.news.filter((n) => !isUpcoming(n.date)).sort(sortDesc).slice(0, 4);
  const liveApps = D.lab.filter((a) => a.status === 'live').slice(0, 3);
  const stats = (site.highlights || []).map((h) => `<li><span class="stat-num" data-count="${h.auto ? counts[h.auto] : h.value}">${h.auto ? counts[h.auto] : esc(h.value)}</span><span class="stat-label">${esc(h.label)}</span></li>`).join('');
  const figures = D.figures || [];
  const comingUp = [
    ...talks.filter((t) => isUpcoming(t.date)).sort((a, b) => String(a.date).localeCompare(String(b.date))).map((t) => `<li class="card coming-card"><p class="eyebrow">${esc(fmtDate(t.date))} · ${TALK_TYPES[t.type] || t.type}</p><h3><a href="talks/#talk-${t.id}">${esc(t.title || t.event)}</a></h3><p>${esc(t.event)}${t.city ? `, ${esc(t.city)}` : ''}</p></li>`),
    ...(D.mentorship.upcoming || []).map((u) => `<li class="card coming-card"><p class="eyebrow">${esc(u.year)} · Mentorship</p><h3><a href="mentorship/">${esc(u.project)}</a></h3><p>${esc(u.role)}, ${esc(u.title)}. ${esc(u.faculty)}.</p></li>`),
  ];
  const findLinks = [
    ['research/', 'Research', `${areas.length} areas, explained three ways`],
    ['publications/', 'Publications', `${counts.publications_published} peer-reviewed articles, with BibTeX`],
    ['projects/', 'Projects', 'Optimization, imaging and machine learning for health'],
    ['lab/', 'Math Lab', 'Interactive demos of my algorithms'],
    ['talks/', 'Talks & conferences', `${presented.length} presentations on a map`],
    ['awards/', 'Honors & awards', 'Poster and presentation awards, travel grants'],
    ['teaching/', 'Teaching & mentorship', 'Instructor of record and undergraduate research mentor'],
    ['cv/', 'Curriculum vitae', 'Full CV and a two-page industry résumé'],
  ];
  const mlProjects = projects.filter((p) => /Healthcare|Environmental|Image/.test(p.category)).slice(0, 3);
  const body = `
<section class="hero" aria-labelledby="hero-name">
  <canvas class="hero-canvas" id="hero-canvas" aria-hidden="true"></canvas>
  <div class="container hero-grid">
    <div class="hero-text">
      <p class="eyebrow">${esc(site.profile.position)} · ${esc(site.profile.institution)}</p>
      <h1 id="hero-name" class="hero-name">${esc(site.profile.name)}</h1>
      <p class="hero-tagline">${esc(site.tagline)}</p>
      <p class="hero-affil">${esc(site.profile.department)}<br>Advisor: ${esc(site.profile.advisor)}</p>
      <p class="hero-intro">${esc(site.profile.intro)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="research/">Explore my research ${icon('arrow')}</a>
        <a class="btn btn-ghost" href="${site.cv.academic_pdf}" download>${icon('download')}Download CV</a>
        <a class="btn btn-ghost lens-industry-only" href="${site.cv.resume_pdf}" download>${icon('download')}Résumé</a>
      </div>
      ${socialLinks(site, rel, { labels: true, cls: 'social social-labeled' })}
    </div>
    <div class="hero-portrait">
      ${portrait(rel, 'portrait portrait-hero', true)}
      <p class="portrait-caption"><span class="dot"></span>Ph.D. candidate since March 2026 · Graduating ${esc(site.profile.anticipated_graduation)}</p>
    </div>
  </div>
  <p class="hero-anim-note"><button type="button" class="link-btn" data-hero-toggle aria-pressed="false">Pause animation</button> <span class="fine">Background: an inertial algorithm converging on an optimization landscape.</span></p>
</section>

<div class="home-sections">
<section class="section stats-band" aria-label="At a glance" style="--order:1">
  <div class="container"><ul class="stats">${stats}</ul></div>
</section>

${figures.length ? `<section class="figure-strip-band" aria-labelledby="figs-h" style="--order:1">
  <h2 id="figs-h" class="visually-hidden">Research in pictures</h2>
  <ul class="figure-strip">${figures.map((f) => `<li><a href="${href(rel, f.link)}"><img src="${href(rel, f.image)}" alt="" loading="lazy" decoding="async" width="640" height="400"><span class="fig-cap"><strong>${esc(f.title)}</strong>${f.caption ? `<span>${esc(f.caption)}</span>` : ''}${f.credit ? `<span class="fig-credit">${esc(f.credit)}</span>` : ''}</span></a></li>`).join('')}</ul>
</section>` : ''}

<section class="section lens-industry-only industry-band" aria-labelledby="industry-h" style="--order:2">
  <div class="container">
    <div class="section-head"><p class="eyebrow">For industry & data science teams</p><h2 id="industry-h">Applied mathematics for machine learning and healthcare data</h2></div>
    <div class="grid three">
      <div class="card"><h3>What I bring</h3><ul class="checks"><li>Design and analysis of optimization algorithms with convergence guarantees</li><li>Machine learning for disease prediction (kidney, heart, breast cancer, diabetes)</li><li>Image recovery and inverse problems</li><li>Python, MATLAB, R, SQL, Git, LaTeX</li></ul></div>
      <div class="card"><h3>Selected applied work</h3><ul class="plain-list">${(mlProjects.length ? mlProjects.map((p) => `<li><a href="projects/${p.slug}/">${esc(p.title)}</a></li>`) : presented.filter((t) => (t.areas || []).some((a) => ['disease-prediction', 'environmental-health', 'machine-learning'].includes(a))).slice(0, 4).map((t) => `<li><a href="talks/#talk-${t.id}">${esc(t.title)}</a></li>`)).join('')}</ul></div>
      <div class="card"><h3>Quick links</h3><ul class="plain-list"><li><a href="${site.cv.resume_pdf}" download>Industry résumé (PDF)</a></li><li><a href="skills/">Skills & certifications</a></li><li><a href="projects/">Project portfolio</a></li><li><a href="contact/">Get in touch</a></li></ul></div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="interests-h" style="--order:3">
  <div class="container">
    <div class="section-head split"><div><p class="eyebrow">Research</p><h2 id="interests-h">Research interests</h2></div><a class="more" href="research/">All research areas ${icon('arrow')}</a></div>
    <ul class="interest-grid">${site.interests.map((i, k) => {
      const a = areas.find((x) => x.title.toLowerCase().startsWith(i.toLowerCase().split(' ')[0].replace(/s$/, '')));
      return `<li class="reveal" style="--d:${k}"><a href="research/${a ? '#' + a.id : ''}">${a ? illustration(a.illustration, '') : ''}<span>${esc(i)}</span></a></li>`;
    }).join('')}</ul>
  </div>
</section>

${comingUp.length ? `<section class="section coming-up" aria-labelledby="coming-h" style="--order:3">
  <div class="container">
    <div class="section-head"><p class="eyebrow">Coming up</p><h2 id="coming-h">What's next</h2></div>
    <ul class="grid three coming-list">${comingUp.join('')}</ul>
  </div>
</section>` : ''}

<section class="section alt" aria-labelledby="pubs-h" style="--order:4">
  <div class="container">
    <div class="section-head split"><div><p class="eyebrow">Publications</p><h2 id="pubs-h">Recent peer-reviewed articles</h2></div><a class="more" href="publications/">All publications ${icon('arrow')}</a></div>
    <div class="pub-list">${recentPubs.map((p) => pubCard(p, rel)).join('')}</div>
  </div>
</section>

<section class="section" aria-labelledby="news-h" style="--order:5">
  <div class="container">
    <div class="section-head split"><div><p class="eyebrow">Highlights</p><h2 id="news-h">Recent news</h2></div><a class="more" href="news/">News archive ${icon('arrow')}</a></div>
    <ol class="news-grid">${news.map((n) => `<li class="news-card reveal"><p class="news-date">${fmtDate(n.date)}<span class="badge badge-kind">${esc(n.kind)}</span></p><h3>${n.link ? `<a href="${href(rel, n.link)}">${esc(n.title)}</a>` : esc(n.title)}</h3><p>${inlineText(n.text || '')}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="section alt" aria-labelledby="find-h" style="--order:5">
  <div class="container">
    <div class="section-head"><p class="eyebrow">Explore</p><h2 id="find-h">Find what you are looking for</h2></div>
    <ul class="find-grid">${findLinks.map(([h, t, d]) => `<li><a href="${h}"><strong>${t}</strong><span>${d}</span>${icon('arrow')}</a></li>`).join('')}</ul>
  </div>
</section>

<section class="section lab-band" aria-labelledby="lab-h" style="--order:6">
  <div class="container">
    <div class="section-head split"><div><p class="eyebrow">Interactive</p><h2 id="lab-h">Math Lab</h2><p class="section-lead">Try the mathematics behind my research in your browser.</p></div><a class="more" href="lab/">Open the lab ${icon('arrow')}</a></div>
    <div class="grid three">${liveApps.map((a) => `<a class="lab-card reveal" href="lab/${a.id}/">${illustration(a.illustration, '')}<h3>${esc(a.title)}</h3><p>${inlineText(a.description)}</p><span class="launch">Launch ${icon('arrow')}</span></a>`).join('')}</div>
  </div>
</section>

<section class="section" aria-labelledby="journey-h" style="--order:7">
  <div class="container journey-teaser">
    <div>
      <p class="eyebrow">Ph.D. journey</p>
      <h2 id="journey-h">From a mathematics classroom in Nigeria to doctoral research in the United States</h2>
      <p>Each milestone is an iterate; the sequence converges toward a fixed point: the dissertation, anticipated in ${esc(site.profile.anticipated_graduation)}.</p>
      <a class="btn btn-ghost" href="journey/">Follow the journey ${icon('arrow')}</a>
    </div>
    <div class="converge-mini" aria-hidden="true">${convergeSvg(D.timeline.length, true)}</div>
  </div>
</section>

<section class="section cta-band" aria-labelledby="cta-h" style="--order:8">
  <div class="container narrow center">
    <h2 id="cta-h">Let's collaborate</h2>
    <p class="lead">I welcome conversations about research collaborations, speaking invitations, mentorship, and opportunities in optimization, computational mathematics, and AI for health.</p>
    <a class="btn btn-primary" href="contact/">Get in touch ${icon('arrow')}</a> <a class="btn btn-ghost" href="speaker-kit/">Speaker kit</a>
  </div>
</section>
</div>`;
  addPage({ path: '', title: '', kind: 'Page', description: site.description, body, js: ['assets/js/hero.js'], math: true, bodyClass: 'home', jsonld: personLd() });
}

// Converging-sequence SVG (journey visual)
function convergeSvg(n, mini = false, items = []) {
  const W = 520, H = mini ? 260 : 300, cx = W / 2, cy = H / 2 - 6;
  let pts = [];
  for (let k = 0; k < n; k++) {
    const t = k / Math.max(1, n - 1);
    const r = Math.pow(1 - t, 1.15);
    const ang = Math.PI + k * 1.05;
    pts.push([cx + r * (W / 2 - 22) * Math.cos(ang), cy + r * (H / 2 - 30) * Math.sin(ang)]);
  }
  pts[pts.length - 1] = [cx, cy];
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  let s = `<svg viewBox="0 0 ${W} ${H}" class="converge-svg" ${mini ? 'aria-hidden="true"' : 'aria-labelledby="cv-title"'}>${mini ? '' : '<title id="cv-title">Milestones drawn as a sequence converging to graduation. Select a point to jump to that milestone.</title>'}`;
  for (let i = 1; i <= 4; i++) s += `<ellipse cx="${cx}" cy="${cy}" rx="${i * 58}" ry="${i * 30}" class="cv-ring"/>`;
  s += `<path d="${d}" class="cv-path"/>`;
  pts.forEach((p, i) => {
    const last = i === pts.length - 1;
    const it = items[i];
    const circle = `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${last ? 9 : 5.5}" class="cv-pt${last ? ' cv-final' : ''}${it && it.phase === 'foundations' ? ' cv-found' : ''}"/>`;
    s += it && !mini ? `<a href="#m-${i}" aria-label="${esc(it.title)}">${circle}<title>${esc(fmtDate(it.date))}: ${esc(it.title)}</title></a>` : circle;
  });
  s += `<text x="${W - 16}" y="${H - 10}" text-anchor="end" class="cv-label">x* = Ph.D. (gold)</text></svg>`;
  return s;
}

// ---------- About -------------------------------------------------------
function aboutPage() {
  const page = loadMd('pages/about.md');
  if (!page || !showDraft(page.data)) return;
  const rel = '../';
  const edu = (D.cv.education || []).map((e) => `<li class="reveal"><span class="edu-period">${esc(e.period)}</span><div><h3>${esc(e.degree)}</h3><p>${esc(e.institution)}, ${esc(e.location)}</p></div></li>`).join('');
  const body = `${pageHeader('About me', esc(page.data.title || 'About Me'), 'Mathematician, educator, and researcher, working where rigorous theory meets real-world problems.')}
<div class="container about-grid">
  <aside class="about-aside">
    ${portrait(rel, 'portrait portrait-about')}
    <dl class="facts">
      <dt>Position</dt><dd>${esc(site.profile.position)}, ${esc(site.profile.institution)}</dd>
      <dt>Advisor</dt><dd>${esc(site.profile.advisor)}</dd>
      <dt>Anticipated graduation</dt><dd>${esc(site.profile.anticipated_graduation)}</dd>
    </dl>
    <a class="btn btn-ghost full" href="${rel}${site.cv.academic_pdf}" download>${icon('download')}Download CV</a>
    <div class="photo-slots">${DEV ? '<div class="placeholder">Placeholder: add photos of key stages (NCE, UNN graduation, Clarkson, Morgan) in content/pages/about.md or the gallery.</div>' : ''}</div>
  </aside>
  <article class="prose">${draftNote(page.data)}${md(page.body)}
    <h2>Education at a glance</h2><ol class="edu-list">${edu}</ol>
  </article>
</div>`;
  addPage({ path: 'about/', title: 'About Me', kind: 'Page', description: page.data.description, body, math: true, draft: DEV && isDraft(page.data), jsonld: personLd() });
}

// ---------- Journey -------------------------------------------------------
function journeyPage() {
  const rel = '../';
  const items = D.timeline.filter(showDraft).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const phases = { foundations: 'Foundations', doctoral: 'Doctoral studies', upcoming: 'Ahead' };
  let lastPhase = '';
  const cards = items.map((m, i) => {
    let head = '';
    if (m.phase !== lastPhase) { head = `<li class="tl-phase"><h2>${phases[m.phase] || m.phase}</h2></li>`; lastPhase = m.phase; }
    const extra = [m.body ? `<div class="prose">${md(m.body)}</div>` : '',
      (m.photos || []).length ? `<div class="tl-photos">${m.photos.map((ph) => `<img src="${href(rel, ph.src)}" alt="${esc(ph.alt || '')}" loading="lazy">`).join('')}</div>` : '',
      m.certificate ? `<p><a href="${href(rel, m.certificate)}">${icon('pdf')}Certificate</a></p>` : '',
      (m.links || []).length ? `<p class="tl-links">${m.links.map((l) => `<a href="${href(rel, l.url)}"${extAttr(l.url)}>${esc(l.label)} ${icon('arrow')}</a>`).join('')}</p>` : ''].join('');
    return `${head}<li class="tl-item reveal kind-${m.kind}${m.highlight ? ' is-highlight' : ''}${m.phase === 'upcoming' ? ' is-upcoming' : ''}" id="m-${i}">
  <span class="tl-dot" aria-hidden="true"></span>
  <div class="tl-card">
    <p class="tl-date">${esc(fmtDate(m.date))}<span class="badge badge-kind">${esc(m.kind)}</span>${draftNote(m)}</p>
    <h3>${esc(m.title)}</h3>
    ${m.place ? `<p class="tl-place">${esc(m.place)}</p>` : ''}
    <p>${inlineText(m.summary || '')}</p>
    ${extra ? `<button class="tl-more" type="button" aria-expanded="false" aria-controls="m-${i}-x">Details</button><div class="tl-extra" id="m-${i}-x" hidden>${extra}</div>` : ''}
  </div>
</li>`;
  }).join('');
  const lessons = loadMd('pages/lessons.md');
  const lessonsHtml = lessons && showDraft(lessons.data) ? `<section class="section alt" aria-labelledby="lessons-h"><div class="container narrow prose">${draftNote(lessons.data)}<h2 id="lessons-h">${esc(lessons.data.title)}</h2>${md(lessons.body)}</div></section>` : '';
  const body = `${pageHeader('My Ph.D. journey', 'A sequence converging to a doctorate', 'An evolving, chronological record of my doctoral journey, from foundations in Nigeria to candidacy and beyond. Select a point to jump to a milestone.')}
<div class="container"><div class="converge-wrap">${convergeSvg(items.length, false, items)}</div></div>
<section class="section"><div class="container narrow"><ol class="timeline">${cards}</ol></div></section>
${lessonsHtml}`;
  addPage({ path: 'journey/', title: 'My Ph.D. Journey', kind: 'Page', description: 'An interactive timeline of Amara Eze’s doctoral journey: milestones, conferences, publications, awards, and lessons learned.', body, math: true });
}

// ---------- Research ------------------------------------------------------
function researchPage() {
  const rel = '../';
  const cards = areas.map((a, i) => {
    const relPubs = pubs.filter((p) => (p.areas || []).includes(a.id));
    const relProj = projects.filter((p) => (p.areas || []).includes(a.id));
    const relTalks = presented.filter((t) => (t.areas || []).includes(a.id));
    return `<article class="area-card reveal" id="${a.id}">
  <div class="area-illus">${illustration(a.illustration, `Illustration: ${a.title}`)}</div>
  <div class="area-body">
    <h3>${esc(a.title)}</h3>
    <p class="area-short">${inlineText(a.short)}</p>
    <div class="explain" data-explain>
      <div class="seg" role="tablist" aria-label="Explanation level for ${esc(a.title)}">
        ${['general', 'student', 'specialist'].map((lv, k) => `<button role="tab" type="button" id="${a.id}-t-${lv}" aria-controls="${a.id}-p-${lv}" aria-selected="${k === 0}" tabindex="${k === 0 ? 0 : -1}" data-level="${lv}">${{ general: 'Everyone', student: 'Student', specialist: 'Specialist' }[lv]}</button>`).join('')}
      </div>
      ${['general', 'student', 'specialist'].map((lv, k) => `<div role="tabpanel" id="${a.id}-p-${lv}" aria-labelledby="${a.id}-t-${lv}" data-level="${lv}"${k ? ' hidden' : ''}><p>${inlineText(a.explain?.[lv] || '')}</p></div>`).join('')}
    </div>
    ${a.equation ? `<div class="area-eq" tabindex="0" role="group" aria-label="Key equation">${tex(a.equation, true)}</div>` : ''}
    ${(relPubs.length || relProj.length || relTalks.length) ? `<details class="area-related"><summary>Related work <span class="count">${relPubs.length + relProj.length + relTalks.length}</span></summary>
      ${relPubs.length ? `<h4>Publications</h4><ul>${relPubs.map((p) => `<li><a href="${rel}publications/${p.id}/">${esc(p.title)}</a> <span class="fine">(${p.year})</span></li>`).join('')}</ul>` : ''}
      ${relProj.length ? `<h4>Projects</h4><ul>${relProj.map((p) => `<li><a href="${rel}projects/${p.slug}/">${esc(p.title)}</a></li>`).join('')}</ul>` : ''}
      ${relTalks.length ? `<h4>Talks</h4><ul>${relTalks.slice(0, 4).map((t) => `<li><a href="${rel}talks/#talk-${t.id}">${esc(t.title)}</a> <span class="fine">(${year(t.date)})</span></li>`).join('')}${relTalks.length > 4 ? `<li><a href="${rel}talks/">+ ${relTalks.length - 4} more</a></li>` : ''}</ul>` : ''}
    </details>` : ''}
  </div>
</article>`;
  }).join('');
  const diss = loadMd('pages/dissertation.md');
  const grants = D.grants.map((g) => `<li class="grant reveal"><span class="grant-year">${esc(g.year)}</span><div><h3>${esc(g.title)}</h3><p>${esc(g.funder)}</p><p class="fine">My role: ${esc(g.role)} · ${esc(g.lead)}</p></div></li>`).join('');
  const body = `${pageHeader('Research', 'Algorithms with guarantees, for problems that matter', 'I design and analyze iterative algorithms for optimization and variational problems, and apply them in machine learning, image recovery, and health. Each card below can be read at three levels.')}
<div class="container">
  <div class="explain-all" role="group" aria-label="Set explanation level for all cards"><span>Explain every card for:</span>
    <button type="button" data-explain-all="general" aria-pressed="true">Everyone</button><button type="button" data-explain-all="student" aria-pressed="false">Students</button><button type="button" data-explain-all="specialist" aria-pressed="false">Specialists</button>
  </div>
  ${diss && showDraft(diss.data) ? `<a class="diss-banner reveal" href="dissertation/"><span class="eyebrow">Dissertation research</span><strong>${esc(diss.data.subtitle)}</strong><span class="fine">Motivation, objectives, methods, and applications ${icon('arrow')}</span></a>` : ''}
  <h2 class="visually-hidden">Research areas</h2>
  <div class="area-grid">${cards}</div>
</div>
<section class="section alt" aria-labelledby="funding-h"><div class="container narrow">
  <h2 id="funding-h">Research funding</h2>
  <p class="section-lead">Funded projects in which I have served as research associate, graduate mentor, or fellow.</p>
  <ol class="grant-list">${grants}</ol>
</div></section>`;
  addPage({ path: 'research/', title: 'Research', kind: 'Page', description: 'Research areas of Amara Eze: nonlinear optimization, variational inequalities, fixed-point theory, fractional dynamical systems, inertial algorithms, machine learning, image recovery, and healthcare analytics.', body, math: true });

  if (diss && showDraft(diss.data)) {
    const dbody = `${pageHeader('Dissertation research', esc(diss.data.subtitle), `Advisor: ${esc(diss.data.advisor)} · ${esc(diss.data.status)}`)}
<div class="container narrow"><article class="prose">${draftNote(diss.data)}${md(diss.body)}</article></div>`;
    addPage({ path: 'research/dissertation/', title: 'Dissertation Research', kind: 'Page', description: `Dissertation: ${diss.data.subtitle}`, body: dbody, math: true, draft: DEV && isDraft(diss.data) });
  }
}

// ---------- Publications -------------------------------------------------
function publicationsPages() {
  const rel = '../';
  const years = [...new Set(pubs.map((p) => p.year))].sort().reverse();
  const usedAreas = [...new Set(pubs.flatMap((p) => p.areas || []))].filter((a) => areaById[a]);
  const types = [...new Set(pubs.map((p) => p.type))];
  const statuses = [...new Set(pubs.map((p) => p.status))];
  const opt = (v, l) => `<option value="${esc(v)}">${esc(l)}</option>`;
  const body = `${pageHeader('Publications', 'Publications & manuscripts', `Peer-reviewed articles and other research outputs. Published work is clearly distinguished from manuscripts under review or in preparation. Also on <a href="${esc(site.links.google_scholar)}" target="_blank" rel="noopener">Google Scholar</a>${site.links.orcid ? ` and <a href="${esc(site.links.orcid)}" target="_blank" rel="noopener">ORCID</a>` : ''}.`)}
<div class="container">
  <form class="filters" role="search" aria-label="Filter publications" data-filter-list="#pub-list" onsubmit="return false">
    <label class="f-search"><span class="visually-hidden">Search publications</span>${icon('search')}<input type="search" name="q" placeholder="Search title, author, journal, keyword"></label>
    <label><span>Year</span><select name="year"><option value="">All years</option>${years.map((y) => opt(y, y)).join('')}</select></label>
    <label><span>Topic</span><select name="areas"><option value="">All topics</option>${usedAreas.map((a) => opt(a, areaById[a].title)).join('')}</select></label>
    <label><span>Type</span><select name="type"><option value="">All types</option>${types.map((t) => opt(t, { journal: 'Journal article', conference: 'Conference proceedings', preprint: 'Preprint', other: 'Other' }[t] || t)).join('')}</select></label>
    <label><span>Status</span><select name="status"><option value="">All statuses</option>${statuses.map((s) => opt(s, STATUS[s])).join('')}</select></label>
  </form>
  <div class="filter-bar"><p class="filter-count" aria-live="polite" data-count-for="#pub-list"></p><a class="chip-btn" href="amara-eze-publications.bib" download>${icon('download')}Download all as BibTeX</a></div>
  <h2 class="visually-hidden">All publications</h2>
  <div class="pub-list" id="pub-list">${pubs.map((p) => pubCard(p, rel)).join('')}</div>
  <p class="empty-msg" hidden data-empty-for="#pub-list">No publications match these filters.</p>
</div>`;
  fs.mkdirSync(path.join(OUT, 'publications'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'publications', 'amara-eze-publications.bib'), pubs.filter((p) => p.status === 'published').map(bibtex).join('\n\n') + '\n');
  addPage({ path: 'publications/', title: 'Publications', kind: 'Page', description: 'Peer-reviewed publications of Amara R. Eze in optimization, variational inequalities, fixed-point theory, image recovery, and machine learning for medical diagnosis.', body, math: true, js: ['assets/js/filters.js'] });

  for (const p of pubs) {
    const prel = '../../';
    const relTalks = presented.filter((t) => (t.areas || []).some((a) => (p.areas || []).includes(a))).slice(0, 3);
    const pbody = `${pageHeader(STATUS[p.status], esc(p.title), `${authorList(p.authors)}`)}
<div class="container narrow">
  <h2 class="visually-hidden">Publication details</h2>
  ${pubCard(p, prel, { full: true })}
  ${p.keywords?.length ? `<p class="kw"><strong>Keywords:</strong> ${p.keywords.map(esc).join(' · ')}</p>` : ''}
  ${p.areas?.length ? `<p class="tags">${areaChips(p.areas, prel)}</p>` : ''}
  <h2>Cite this work</h2>
  <div class="code-block"><button class="copy-btn" type="button" data-copy-code aria-label="Copy BibTeX">Copy</button><pre tabindex="0"><code>${esc(bibtex(p))}</code></pre></div>
  ${relTalks.length ? `<h2>Related talks</h2><ul class="plain-list">${relTalks.map((t) => `<li><a href="${prel}talks/#talk-${t.id}">${esc(t.title)}</a> · ${esc(t.event)} (${year(t.date)})</li>`).join('')}</ul>` : ''}
</div>`;
    addPage({ path: `publications/${p.id}/`, title: p.title, kind: 'Publication', description: clip(plain(p.abstract || p.summary || `${p.title}. ${p.venue}, ${p.year}.`), 300), body: pbody, math: true, ogType: 'article',
      jsonld: { '@context': 'https://schema.org', '@type': 'ScholarlyArticle', headline: p.title, name: p.title, author: p.authors.map((a) => ({ '@type': 'Person', name: a.name })), datePublished: p.date, isPartOf: p.venue ? { '@type': 'Periodical', name: p.venue } : undefined, sameAs: p.doi ? `https://doi.org/${p.doi}` : undefined, keywords: (p.keywords || []).join(', ') } });
  }
}

// ---------- Projects -------------------------------------------------------
function projectsPages() {
  const rel = '../';
  const cats = [...new Set(projects.map((p) => p.category))];
  const card = (p) => `<a class="project-card reveal" href="${p.slug}/" data-cat="${esc(p.category)}">
    <div class="project-illus">${p.image ? `<img src="${rel}${p.image}" alt="" loading="lazy">` : illustration(areaById[(p.areas || [])[0]]?.illustration || 'contours', '')}</div>
    <div class="project-body"><p class="eyebrow">${esc(p.category)}${p.status === 'live' ? ' · <span class="live">Live demo</span>' : p.status === 'in-progress' ? ' · In progress' : ''}</p><h3>${esc(p.title)}</h3><p>${inlineText(p.summary || '')}</p>${draftNote(p)}</div></a>`;
  const body = `${pageHeader('Portfolio', 'Research projects', 'Mathematical, computational, and machine learning projects, from algorithm design to applications in healthcare, imaging, and environmental health.')}
<div class="container">
  ${cats.length > 1 ? `<div class="chip-filter" role="group" aria-label="Filter by category" data-chip-filter="#proj-grid"><button type="button" aria-pressed="true" data-cat="">All</button>${cats.map((c) => `<button type="button" aria-pressed="false" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
  <h2 class="visually-hidden">Projects</h2>
  <div class="grid three" id="proj-grid">${projects.map(card).join('')}</div>
  ${projects.length < 3 ? `<p class="section-lead">More project write-ups (disease prediction, image reconstruction, environmental health) are being prepared.</p>` : ''}
</div>`;
  addPage({ path: 'projects/', title: 'Research Projects', kind: 'Page', description: 'Portfolio of mathematical optimization, machine learning, healthcare analytics, and image recovery projects by Amara Eze.', body, math: true, js: ['assets/js/filters.js'] });

  for (const p of projects) {
    const prel = '../../';
    const relPubs = (p.publications || []).map((id) => pubById[id]).filter(Boolean);
    const relTalks = (p.talks || []).map((id) => talkById[id]).filter(Boolean);
    const hasChart = /```chart/.test(p.body);
    const pbody = `${pageHeader(`<a href="${prel}projects/">Projects</a> / ${esc(p.category)}`, esc(p.title), inlineText(p.summary || ''), `<div class="hero-actions">${p.demo ? `<a class="btn btn-primary" href="${href(prel, p.demo)}">${icon('play')}Live demonstration</a>` : ''}${p.github ? `<a class="btn btn-ghost" href="${esc(p.github)}" target="_blank" rel="noopener">${icon('github')}GitHub repository</a>` : ''}</div>`)}
<div class="container project-layout">
  <article class="prose">${draftNote(p)}${md(p.body)}</article>
  <aside class="project-aside">
    <dl class="facts"><dt>Status</dt><dd>${p.status === 'live' ? 'Live' : p.status === 'in-progress' ? 'In progress' : esc(p.status || '')}</dd><dt>Category</dt><dd>${esc(p.category)}</dd></dl>
    ${(p.areas || []).length ? `<h2 class="h4">Research areas</h2><p class="tags">${areaChips(p.areas, prel)}</p>` : ''}
    ${relPubs.length ? `<h2 class="h4">Related publications</h2><ul class="plain-list">${relPubs.map((x) => `<li><a href="${prel}publications/${x.id}/">${esc(x.title)}</a></li>`).join('')}</ul>` : ''}
    ${relTalks.length ? `<h2 class="h4">Presented at</h2><ul class="plain-list">${relTalks.map((t) => `<li><a href="${prel}talks/#talk-${t.id}">${esc(t.event)}</a> <span class="fine">${fmtDate(t.date, true)}</span></li>`).join('')}</ul>` : ''}
  </aside>
</div>`;
    addPage({ path: `projects/${p.slug}/`, title: p.title, kind: 'Project', description: clip(plain(p.summary || ''), 300), body: pbody, math: true, draft: DEV && isDraft(p), js: hasChart ? ['assets/vendor/chart.umd.min.js', 'assets/js/md-charts.js'] : [],
      jsonld: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, about: p.category, author: { '@type': 'Person', name: site.profile.name }, description: plain(p.summary || '') } });
  }
}

// ---------- Math Lab -------------------------------------------------------
function labPages() {
  const rel = '../';
  const card = (a) => {
    const live = a.status === 'live';
    return `<article class="lab-card${live ? '' : ' is-soon'} reveal" id="${a.id}">
  <div class="lab-preview">${a.preview ? `<img src="${rel}${a.preview}" alt="" loading="lazy">` : illustration(a.illustration, '')}${live ? '' : '<span class="soon-badge">Coming soon</span>'}</div>
  <h2 class="h3">${esc(a.title)}</h2>
  <p>${inlineText(a.description)}</p>
  ${a.background ? `<details class="lab-bg"><summary>Mathematical background</summary><p>${inlineText(a.background)}</p></details>` : ''}
  <div class="pub-actions">${live ? `<a class="btn btn-primary btn-sm" href="${a.id}/">${icon('play')}Launch</a>` : ''}${a.source ? `<a class="chip-btn" href="${esc(a.source)}" target="_blank" rel="noopener">${icon('code')}Source code</a>` : live && site.links.github ? '' : ''}</div>
  ${(a.related || []).length ? `<p class="tags">${areaChips(a.related, rel)}</p>` : ''}
</article>`;
  };
  const body = `${pageHeader('Interactive research laboratory', 'Math Lab', 'Interactive applications that make the mathematics behind my research visible. Every app runs entirely in your browser.')}
<div class="container"><div class="grid two lab-grid">${D.lab.map(card).join('')}</div></div>`;
  addPage({ path: 'lab/', title: 'Math Lab', kind: 'Page', description: 'Interactive mathematics laboratory: optimization visualizer, projection explorer, algorithm comparison lab, and image recovery demo.', body, math: true });

  for (const a of D.lab.filter((x) => x.status === 'live')) {
    const dir = path.join(ROOT, 'lab', a.id);
    if (!fs.existsSync(path.join(dir, 'app.js'))) { console.warn(`  ⚠ lab/${a.id}/app.js missing; skipping`); continue; }
    const tpl = fs.existsSync(path.join(dir, 'app.html')) ? fs.readFileSync(path.join(dir, 'app.html'), 'utf8') : '<div id="app"></div>';
    const notes = fs.existsSync(path.join(dir, 'notes.md')) ? md(frontMatter(fs.readFileSync(path.join(dir, 'notes.md'), 'utf8')).body) : '';
    const prel = '../../';
    const needsChart = !!a.chart;
    const pbody = `${pageHeader(`<a href="${prel}lab/">Math Lab</a>`, esc(a.title), inlineText(a.description))}
<div class="container lab-app" data-app="${a.id}">${tpl}</div>
${notes ? `<section class="section alt"><div class="container narrow prose">${notes}</div></section>` : ''}`;
    addPage({ path: `lab/${a.id}/`, title: a.title, kind: 'Math Lab', description: plain(a.description), body: pbody, math: true, bodyClass: 'lab-page',
      js: [...(needsChart ? ['assets/vendor/chart.umd.min.js'] : []), 'assets/js/lab-common.js', `lab/${a.id}/app.js`] });
  }
}

// ---------- Teaching -------------------------------------------------------
function teachingPage() {
  const rel = '../';
  const T = D.teaching;
  const phil = loadMd('pages/teaching-philosophy.md');
  const roleBadge = { 'instructor-of-record': 'Instructor of Record', 'teaching-assistant': 'Teaching Assistant', tutor: 'Tutor', 'classroom-teacher': 'Classroom Teacher' };
  const pos = (T.positions || []).map((p) => `<section class="teach-block reveal role-${p.role}">
  <header><span class="badge badge-role">${roleBadge[p.role] || esc(p.role)}</span><h3>${esc(p.title)}</h3><p>${esc(p.institution)} · ${esc(p.period)}</p><p class="fine">${esc(p.duties || '')}</p></header>
  ${(p.courses || []).length ? `<div class="table-wrap"><table class="course-table"><thead><tr><th scope="col">Course</th><th scope="col">Title</th>${p.courses.some((c) => c.terms) ? '<th scope="col">Terms</th>' : ''}</tr></thead><tbody>${p.courses.map((c) => `<tr><td>${esc(c.code || '')}</td><td>${esc(c.name)}</td>${p.courses.some((x) => x.terms) ? `<td>${(c.terms || []).map(esc).join(', ')}</td>` : ''}</tr>`).join('')}</tbody></table></div>` : ''}
</section>`).join('');
  const resources = (T.resources || []);
  const body = `${pageHeader('Teaching', 'Teaching & educational experience', 'Instructor of Record for precalculus and calculus at Morgan State University since 2023, with roots in mathematics education in Nigeria.')}
<div class="container narrow">
  <h2 class="visually-hidden">Teaching positions</h2>
  <p class="legend"><span class="badge badge-role">Instructor of Record</span> full responsibility for a course · <span class="badge badge-role alt">Teaching Assistant / Tutor</span> supporting role</p>
  ${pos}
  ${phil && showDraft(phil.data) ? `<section class="prose section-sm">${draftNote(phil.data)}<h2>${esc(phil.data.title)}</h2>${md(phil.body)}</section>` : ''}
  ${(T.training || []).length ? `<section class="section-sm"><h2>Teaching development</h2><ul class="plain-list">${T.training.map((t) => `<li><strong>${esc(t.title)}</strong>, ${esc(t.provider)} (${esc(t.date)})${t.description ? `<br><span class="fine">${esc(t.description)}</span>` : ''}</li>`).join('')}</ul></section>` : ''}
  ${resources.length ? `<section class="section-sm"><h2>Educational resources</h2><ul class="resource-list">${resources.map((r) => `<li><a href="${href(rel, r.file || r.url)}">${icon(r.type === 'video' ? 'play' : 'pdf')}${esc(r.title)}</a> <span class="fine">${esc(r.course || '')}${r.description ? ' · ' + esc(r.description) : ''}</span></li>`).join('')}</ul></section>` : DEV ? '<div class="placeholder">Placeholder: add lecture notes, worksheets, and videos under <code>resources:</code> in teaching.yml.</div>' : ''}
  <p class="fine privacy-note">Student information, grades, and evaluations are never published on this site.</p>
</div>`;
  addPage({ path: 'teaching/', title: 'Teaching', kind: 'Page', description: 'Teaching experience of Amara Eze: Instructor of Record for Precalculus I and II, Calculus I, and Fundamentals of Mathematics at Morgan State University.', body, math: true });
}

// ---------- Mentorship ----------------------------------------------------
function mentorshipPage() {
  const M = D.mentorship;
  if (!M.program) return;
  const body = `${pageHeader('Research mentorship', 'Mentoring undergraduate researchers', `${esc(M.program.name)}, ${esc(M.program.host)}`)}
<div class="container narrow">
  <p class="lead-sm">My role: <strong>${esc(M.program.my_role)}</strong></p>
  ${(M.cohorts || []).map((c) => `<section class="cohort reveal"><h2><span class="cohort-year">${esc(c.year)}</span> cohort</h2><p class="cohort-theme">${esc(c.theme)}</p>
    <ul class="mentee-grid">${c.projects.map((p) => `<li class="mentee-card">${illustration('pulse', '')}<h3>${esc(p.title)}</h3>${p.field ? `<p class="fine">Student major: ${esc(p.field)}</p>` : ''}${p.student ? `<p>${esc(p.student)}</p>` : ''}${p.outcome ? `<p>${esc(p.outcome)}</p>` : ''}</li>`).join('')}</ul></section>`).join('')}
  ${M.contributions && showDraft(M) ? `<section class="section-sm">${draftNote(M)}<h2>Who did what</h2><dl class="contrib"><dt>My contribution</dt><dd>${esc(M.contributions.mine)}</dd><dt>Faculty leadership</dt><dd>${esc(M.contributions.faculty)}</dd><dt>Student-led work</dt><dd>${esc(M.contributions.students)}</dd></dl></section>` : ''}
  ${(M.upcoming || []).length ? `<section class="section-sm"><h2>Upcoming</h2>${M.upcoming.map((u) => `<div class="card"><p class="eyebrow">${esc(u.year)}</p><h3>${esc(u.title)}</h3><p>${esc(u.role)}: ${esc(u.project)}</p><p class="fine">${esc(u.faculty)}</p></div>`).join('')}</section>` : ''}
  <p class="fine privacy-note">Students are described by project only. Names and photographs appear only with their permission.</p>
</div>`;
  addPage({ path: 'mentorship/', title: 'Research Mentorship', kind: 'Page', description: 'Undergraduate research mentorship in the CEAMLS Summer AI Research Institute at Morgan State University.', body });
}

// ---------- Awards ---------------------------------------------------------
function awardsPage() {
  const rel = '../';
  const yrs = [...new Set(awards.map((a) => year(a.date)))].sort().reverse();
  const cats = [...new Set(awards.map((a) => a.category))];
  const card = (a) => `<li class="award-card reveal cat-${a.category}" id="${a.id}" data-year="${year(a.date)}" data-category="${a.category}" data-text="${esc((a.title + ' ' + a.organization + ' ' + (a.description || '')).toLowerCase())}">
  <div class="award-medal" aria-hidden="true">${a.category === 'travel' ? icon('map') : '★'}</div>
  <div><p class="award-date">${esc(fmtDate(a.date))}${a.date_end ? `–${esc(a.date_end)}` : ''}<span class="badge badge-cat">${AWARD_CATS[a.category] || a.category}</span></p>
  <h3>${esc(a.title)}</h3><p class="award-org">${esc(a.organization)}</p>${a.description ? `<p>${esc(a.description)}</p>` : ''}
  ${a.talk && talkById[a.talk]?.title ? `<p class="fine">For: <a href="${rel}talks/#talk-${a.talk}">“${esc(talkById[a.talk].title)}”</a></p>` : ''}
  ${photoStrip(awardAlbum(a), rel, `Photos: ${a.title}`)}
  ${a.image ? `<img class="award-img" src="${href(rel, a.image)}" alt="${esc(a.image_alt || 'Certificate for ' + a.title)}" loading="lazy">` : ''}${a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener">More ${icon('external')}</a>` : ''}</div>
</li>`;
  const body = `${pageHeader('Recognition', 'Honors, awards & travel grants', `${counts.awards_honors} honors and awards and ${counts.awards_travel} competitive travel grants, presented chronologically.`)}
<div class="container narrow">
  <form class="filters" aria-label="Filter awards" data-filter-list="#award-list" onsubmit="return false">
    <label class="f-search"><span class="visually-hidden">Search awards</span>${icon('search')}<input type="search" name="q" placeholder="Search awards"></label>
    <label><span>Category</span><select name="category"><option value="">All categories</option>${cats.map((c) => `<option value="${c}">${AWARD_CATS[c] || c}</option>`).join('')}</select></label>
    <label><span>Year</span><select name="year"><option value="">All years</option>${yrs.map((y) => `<option>${y}</option>`).join('')}</select></label>
  </form>
  <p class="filter-count" aria-live="polite" data-count-for="#award-list"></p>
  <h2 class="visually-hidden">Awards and grants</h2>
  <ol class="award-list" id="award-list">${awards.map(card).join('')}</ol>
  <p class="empty-msg" hidden data-empty-for="#award-list">No awards match these filters.</p>
</div>`;
  addPage({ path: 'awards/', title: 'Honors & Awards', kind: 'Page', description: 'Honors, presentation awards, poster awards, scholarships, and travel grants received by Amara Eze, including CAARMS, NAM MATHFest, NSEA, AMS, SIAM, and ICERM.', body: body + lightboxHtml(), js: ['assets/js/filters.js', 'assets/js/gallery.js'] });
}

// ---------- Talks ------------------------------------------------------------
function talksPage() {
  const rel = '../';
  const yrs = [...new Set(talks.map((t) => year(t.date)))].sort().reverse();
  const types = [...new Set(talks.map((t) => t.type))];
  const countries = [...new Set(talks.map((t) => t.country).filter(Boolean))].sort();
  const mapData = talks.filter((t) => t.lat != null).map((t) => ({ id: t.id, lat: t.lat, lng: t.lng, city: t.city, country: t.country, event: t.event, title: t.title, date: t.date_note || fmtDate(t.date, true), type: TALK_TYPES[t.type] || t.type, y: year(t.date), tp: t.type }));
  const places = new Set(mapData.map((m) => m.city)).size;
  const upcomingTalks = talks.filter((t) => isUpcoming(t.date)).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const pastTalks = talks.filter((t) => !isUpcoming(t.date));
  const pastYrs = [...new Set(pastTalks.map((t) => year(t.date)))].sort().reverse();
  const byYear = (upcomingTalks.length ? `<section class="talk-year talk-upcoming" data-year-group="upcoming"><h2 class="year-h">Upcoming</h2><ol class="talk-list">${upcomingTalks.map((t) => talkItem(t, rel)).join('')}</ol></section>` : '')
    + pastYrs.map((y) => `<section class="talk-year" data-year-group="${y}"><h2 class="year-h">${y}</h2><ol class="talk-list">${pastTalks.filter((t) => year(t.date) === y).map((t) => talkItem(t, rel)).join('')}</ol></section>`).join('');
  const body = `${pageHeader('Conferences, talks & workshops', 'Sharing research across the map', `${presented.length} talks and presentations, plus workshops and conferences, in ${places} places across the United States, France, and Nigeria.`)}
<div class="container">
  <div class="map-wrap"><div id="talk-map" class="talk-map" role="region" aria-label="Map of conference locations. The same information is listed below."></div><noscript><p>The interactive map needs JavaScript; all events are listed below.</p></noscript></div>
  <script type="application/json" id="talks-data">${JSON.stringify(mapData).replace(/</g, '\\u003c')}</script>
  <form class="filters" aria-label="Filter talks" data-filter-list="#talks-all" onsubmit="return false">
    <label class="f-search"><span class="visually-hidden">Search talks</span>${icon('search')}<input type="search" name="q" placeholder="Search titles, events, cities"></label>
    <label><span>Year</span><select name="year"><option value="">All years</option>${yrs.map((y) => `<option>${y}</option>`).join('')}</select></label>
    <label><span>Type</span><select name="type"><option value="">All types</option>${types.map((t) => `<option value="${t}">${TALK_TYPES[t] || t}</option>`).join('')}</select></label>
    <label><span>Country</span><select name="country"><option value="">All locations</option>${countries.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
  </form>
  <p class="filter-count" aria-live="polite" data-count-for="#talks-all"></p>
  <div id="talks-all" class="talks-all" data-item-selector=".talk-item">${byYear}</div>
  <p class="empty-msg" hidden data-empty-for="#talks-all">No events match these filters.</p>
  ${DEV ? '<div class="placeholder">Placeholder: entries typed “Presentation” need their format (oral or poster). Add abstracts, slides, posters, photos, and conference websites in talks.yml.</div>' : ''}
</div>`;
  // talk item search text
  const withText = body.replace(/<li class="talk-item([^"]*)" data-year="(\d+)" data-type="([^"]+)" data-country="([^"]*)" id="talk-([^"]+)">/g, (m, c, y, tp, co, id) => {
    const t = talkById[id];
    return `<li class="talk-item${c}" data-year="${y}" data-type="${tp}" data-country="${co}" id="talk-${id}" data-text="${esc([t.title, t.event, t.city, t.country, t.organizer].join(' ').toLowerCase())}">`;
  });
  addPage({ path: 'talks/', title: 'Conferences & Talks', kind: 'Page', description: 'Conference presentations, posters, talks, and workshops by Amara Eze, with an interactive map of locations.', body: withText + lightboxHtml(),
    css: ['assets/vendor/leaflet/leaflet.css'], js: ['assets/vendor/leaflet/leaflet.js', 'assets/js/filters.js', 'assets/js/talks-map.js', 'assets/js/gallery.js'] });
  for (const t of presented) searchIndex.push({ t: t.title, u: `talks/#talk-${t.id}`, k: 'Talk', d: `${t.event}, ${t.date_note || fmtDate(t.date)}` });
}

// ---------- Service ------------------------------------------------------------
function servicePage() {
  const S = D.service;
  const groups = { reviewing: 'Journal reviewing', judging: 'Science fair & olympiad judging', leadership: 'Student organization leadership', outreach: 'Mathematics & STEM outreach' };
  const showWhy = DEV || site.publish_drafts || S.why_review !== 'pending';
  const body = `${pageHeader('Service & leadership', 'Professional service & leadership', 'Contributions to the academic and professional community.')}
<div class="container narrow">
  ${Object.entries(groups).map(([g, label]) => {
    const items = (S.roles || []).filter((r) => r.group === g);
    if (!items.length) return '';
    return `<section class="service-group reveal"><h2>${label}</h2>${showWhy && S.why?.[g] ? `<p class="why">${esc(S.why[g])}${DEV && S.why_review === 'pending' ? ' <span class="draft-pill">Draft</span>' : ''}</p>` : ''}<ul class="role-list">${items.map((r) => `<li><strong>${esc(r.title)}</strong><span>${esc(r.org)}</span><span class="fine">${esc(r.period)}</span></li>`).join('')}</ul></section>`;
  }).join('')}
  <section class="service-group reveal"><h2>Professional memberships</h2><ul class="member-grid">${(S.memberships || []).map((m) => `<li><strong>${esc(m.name)}</strong><span class="fine">${m.level ? esc(m.level) + ', ' : ''}since ${esc(m.since)}</span></li>`).join('')}</ul></section>
</div>`;
  addPage({ path: 'service/', title: 'Service & Leadership', kind: 'Page', description: 'Peer reviewing, science fair judging, student leadership, and professional memberships of Amara Eze.', body });
}

// ---------- Skills ----------------------------------------------------------------
function skillsPage() {
  const S = D.skills;
  const body = `${pageHeader('Skills', 'Skills & professional development', 'Expertise organized by area, each backed by concrete evidence instead of arbitrary ratings.')}
<div class="container">
  <div class="grid three">${(S.areas || []).map((a) => `<section class="card skill-card reveal"><h2 class="h3">${esc(a.name)}</h2><ul class="checks">${a.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>${a.evidence ? `<p class="evidence"><span>Evidence</span>${esc(a.evidence)}</p>` : ''}</section>`).join('')}</div>
  <section class="section-sm"><h2>Tools & technologies</h2><div class="tool-groups">${(S.tools || []).map((t) => `<div><h3 class="h5">${esc(t.group)}</h3><ul class="tool-chips">${t.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div></section>
  <section class="section-sm"><h2>Certifications</h2><ul class="cert-list">${(S.certifications || []).map((c) => `<li class="cert ${c.status}"><span class="badge badge-${c.status === 'completed' ? 'published' : 'submitted'}">${c.status === 'completed' ? 'Completed' : 'In progress'}</span><strong>${esc(c.title)}</strong><span class="fine">${esc(c.provider)}${c.date ? ', ' + esc(c.date) : ''}</span></li>`).join('')}</ul></section>
  ${(S.development || []).length ? `<section class="section-sm"><h2>Ongoing professional development</h2><ul class="plain-list bullets">${S.development.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></section>` : ''}
</div>`;
  addPage({ path: 'skills/', title: 'Skills', kind: 'Page', description: 'Mathematical modeling, numerical analysis, optimization, machine learning, and programming skills of Amara Eze, with certifications.', body });
}

// ---------- Gallery ------------------------------------------------------------
function galleryPage() {
  const albums = (D.gallery.albums || []).filter((a) => (a.photos || []).length).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  if (!albums.length && !DEV) return;
  const rel = '../';
  const body = `${pageHeader('Gallery', 'Academic gallery', 'Moments from conferences, presentations, awards, mentorship, and milestones.')}
<div class="container">
  ${albums.length ? albums.map((al) => `<section class="album reveal" id="${al.id}"><h2>${esc(al.title)}</h2><p class="fine">${[al.date && esc(fmtDate(al.date)), al.location && esc(al.location), al.talk && talkById[al.talk] && `<a href="${rel}talks/#talk-${al.talk}">About this ${talkById[al.talk].type === 'poster' ? 'poster' : 'talk'}</a>`, al.link && `<a href="${href(rel, al.link)}">${esc(al.link_label || 'Related page')}</a>`].filter(Boolean).join(' · ')}</p>
  <ul class="photo-grid" data-gallery>${al.photos.map((ph) => `<li><button type="button" class="photo-btn" data-full="${href(rel, ph.src)}" data-caption="${esc([ph.caption, fmtDate(ph.date), ph.location].filter(Boolean).join(' · '))}" aria-label="View larger: ${esc(ph.alt)}"><img src="${href(rel, ph.thumb || ph.src)}" alt="${esc(ph.alt)}" loading="lazy" decoding="async"></button></li>`).join('')}</ul></section>`).join('')
    : '<div class="placeholder">Placeholder: no albums yet. Add photos to static/img/gallery/ and list them in content/data/gallery.yml. This page is hidden on the public site until an album exists.</div>'}
</div>
${lightboxHtml()}`;
  addPage({ path: 'gallery/', title: 'Gallery', kind: 'Page', description: 'Photographs from conferences, presentations, awards, and milestones of Amara Eze’s academic journey.', body, js: ['assets/js/gallery.js'] });
}

// ---------- Blog -----------------------------------------------------------------
function blogPages() {
  if (!posts.length) return;
  const rel = '../';
  const cats = [...new Set(posts.map((p) => p.category).filter(Boolean))];
  const card = (p, r) => `<article class="post-card reveal" data-cat="${esc(p.category || '')}" data-text="${esc((p.title + ' ' + (p.summary || '') + ' ' + (p.tags || []).join(' ')).toLowerCase())}">
  <p class="post-meta">${fmtDate(p.date)} · ${readingTime(p.body)} min read${p.category ? ` · ${esc(p.category)}` : ''}</p>
  <h2 class="h3"><a href="${r}blog/${p.slug}/">${esc(p.title)}</a></h2><p>${inlineText(p.summary || '')}</p>${draftNote(p)}</article>`;
  const body = `${pageHeader('Blog', 'Notes, explanations & reflections', 'Mathematical explanations, research insights, computational tutorials, and reflections on graduate school.')}
<div class="container narrow">
  <form class="filters" aria-label="Filter posts" data-filter-list="#post-list" onsubmit="return false"><label class="f-search"><span class="visually-hidden">Search posts</span>${icon('search')}<input type="search" name="q" placeholder="Search posts"></label>
  ${cats.length ? `<label><span>Category</span><select name="cat"><option value="">All categories</option>${cats.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>` : ''}</form>
  <div id="post-list" class="post-list">${posts.map((p) => card(p, rel)).join('')}</div>
  <p class="empty-msg" hidden data-empty-for="#post-list">No posts match.</p>
</div>`;
  addPage({ path: 'blog/', title: 'Blog', kind: 'Page', description: 'Mathematical explanations, research insights, tutorials, and Ph.D. reflections by Amara Eze.', body, js: ['assets/js/filters.js'] });
  for (const p of posts) {
    const prel = '../../';
    const related = posts.filter((q) => q !== p && (q.category === p.category || (q.tags || []).some((t) => (p.tags || []).includes(t)))).slice(0, 3);
    const hasChart = /```chart/.test(p.body);
    const pbody = `${pageHeader(`<a href="${prel}blog/">Blog</a>${p.category ? ' / ' + esc(p.category) : ''}`, esc(p.title), `${fmtDate(p.date)} · ${readingTime(p.body)} min read`)}
<div class="container narrow"><article class="prose">${draftNote(p)}${md(p.body)}</article>
${(p.tags || []).length ? `<p class="tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</p>` : ''}
${related.length ? `<section class="section-sm"><h2>Related articles</h2><div class="post-list">${related.map((q) => card(q, prel)).join('')}</div></section>` : ''}</div>`;
    addPage({ path: `blog/${p.slug}/`, title: p.title, kind: 'Blog post', description: clip(plain(p.summary || p.body), 200), body: pbody, math: true, ogType: 'article', draft: DEV && isDraft(p),
      js: hasChart ? ['assets/vendor/chart.umd.min.js', 'assets/js/md-charts.js'] : [],
      jsonld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, datePublished: p.date, author: { '@type': 'Person', name: site.profile.name }, keywords: (p.tags || []).join(', ') } });
  }
}

// ---------- News ---------------------------------------------------------------------
function newsPage() {
  const rel = '../';
  const upcomingNews = D.news.filter((n) => isUpcoming(n.date)).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const items = D.news.filter((n) => !isUpcoming(n.date)).sort(sortDesc);
  const yrs = [...new Set(items.map((n) => year(n.date)))];
  const body = `${pageHeader('News', 'News & updates', 'Publications, awards, presentations, and milestones.')}
<div class="container narrow">${upcomingNews.length ? `<section class="news-upcoming"><h2 class="year-h">Coming up</h2><ol class="news-list">${upcomingNews.map((n) => `<li class="reveal"><p class="news-date">${fmtDate(n.date)}<span class="badge badge-kind">${esc(n.kind)}</span></p><h3>${n.link ? `<a href="${href(rel, n.link)}"${extAttr(n.link)}>${esc(n.title)}</a>` : esc(n.title)}</h3><p>${inlineText(n.text || '')}</p></li>`).join('')}</ol></section>` : ''}${yrs.map((y) => `<section><h2 class="year-h">${y}</h2><ol class="news-list">${items.filter((n) => year(n.date) === y).map((n) => `<li class="reveal"><p class="news-date">${fmtDate(n.date)}<span class="badge badge-kind">${esc(n.kind)}</span></p><h3>${n.link ? `<a href="${href(rel, n.link)}"${extAttr(n.link)}>${esc(n.title)}</a>` : esc(n.title)}</h3><p>${inlineText(n.text || '')}</p></li>`).join('')}</ol></section>`).join('')}</div>`;
  addPage({ path: 'news/', title: 'News', kind: 'Page', description: 'Recent news: publications, awards, talks, and milestones of Amara Eze.', body, math: true });
}

// ---------- CV ----------------------------------------------------------------------
function cvBody(rel, { resume = false } = {}) {
  const C = D.cv, T = D.teaching, S = D.skills, SV = D.service, M = D.mentorship;
  const sec = (t, inner) => `<section class="cv-sec"><h2>${t}</h2>${inner}</section>`;
  const row = (left, right, sub = '') => `<div class="cv-row"><div class="cv-main">${left}${sub ? `<div class="cv-sub">${sub}</div>` : ''}</div><div class="cv-when">${right}</div></div>`;
  const edu = (C.education || []).map((e) => row(`<strong>${esc(e.degree)}</strong>, ${esc(e.institution)}, ${esc(e.location)}`, esc(e.period), [...(e.details || []), C.show_gpa && e.gpa ? `GPA: ${e.gpa}` : ''].filter(Boolean).map(esc).join('<br>'))).join('');
  const pubsHtml = `<ol class="cv-pubs">${pubs.map((p) => `<li>${authorList(p.authors)}. “${esc(p.title)}.” ${venueLine(p)}.${p.doi ? ` <a href="https://doi.org/${p.doi}">doi:${esc(p.doi)}</a>` : ''}</li>`).join('')}</ol>`;
  const teach = (T.positions || []).map((p) => row(`<strong>${esc(p.title)}</strong>, ${esc(p.institution)}`, esc(p.period), (p.courses || []).map((c) => `${esc(c.code || '')} ${esc(c.name)}${c.terms ? ` (${c.terms.join(', ')})` : ''}`).join('; '))).join('');
  const aw = (cat) => awards.filter(cat).map((a) => row(`<strong>${esc(a.title)}</strong>, ${esc(a.organization)}`, esc(fmtDate(a.date, true)))).join('');
  const talkRows = presented.map((t) => row(`“${esc(t.title)}.” ${esc(t.event)}, ${esc(t.city)}${t.country && t.country !== 'USA' ? ', ' + esc(t.country) : ''}. <span class="fine">(${TALK_TYPES[t.type]})</span>`, esc(t.date_note || fmtDate(t.date, true)))).join('');
  if (resume) {
    return [
      sec('Summary', `<p>${esc(C.resume_summary)}</p>`),
      sec('Technical skills', `<ul class="cv-skills">${(S.tools || []).filter((t) => t.group !== 'Office').map((t) => `<li><strong>${esc(t.group)}:</strong> ${t.items.map(esc).join(', ')}</li>`).join('')}<li><strong>Methods:</strong> nonlinear optimization, iterative algorithms, machine learning classification, image recovery, statistical analysis, data visualization</li></ul>`),
      sec('Research experience', row(`<strong>Graduate Research Assistant</strong>, Morgan State University`, '2023 – present', '<ul><li>Design and prove convergence of inertial, self-adaptive optimization algorithms; four peer-reviewed papers since 2024.</li><li>Apply algorithms to disease prediction (kidney disease, heart disease, breast cancer, diabetes) and image recovery.</li><li>Research associate on Transform Morgan (2025–2026) and Title III (2024) research grants.</li></ul>') + row(`<strong>Graduate Mentor</strong>, CEAMLS Summer AI Research Institute`, '2025 – 2026', '<ul><li>Mentored eight undergraduate researchers on machine learning projects for disease prediction and respiratory health risk.</li></ul>') + row(`<strong>Graduate Research Assistant</strong>, Clarkson University`, '2022 – 2023')),
      sec('Selected publications', `<ol class="cv-pubs">${pubs.filter((p) => p.status === 'published').slice(0, 4).map((p) => `<li>${authorList(p.authors)}. “${esc(p.title)}.” <em>${esc(p.venue)}</em>, ${p.year}.</li>`).join('')}</ol>`),
      sec('Teaching & leadership', row('<strong>Instructor of Record</strong>, Precalculus I & II, Calculus I, Morgan State University', '2023 – present') + row('<strong>Peer reviewer</strong> for four Springer Nature journals', '2026 – present') + row('<strong>Treasurer</strong>, ASA Student Chapter, Morgan State University', '2023 – present')),
      sec('Education', (C.education || []).filter((e) => !/Graduate study/.test(e.degree)).map((e) => row(`<strong>${esc(e.degree)}</strong>, ${esc(e.institution)}`, esc(e.period))).join('')),
      sec('Honors', `<p>${awards.filter((a) => ['poster', 'presentation'].includes(a.category)).map((a) => `${esc(a.title.split(':')[0])} (${esc(a.organization.split('(')[0].trim())}, ${year(a.date)})`).join('; ')}; ${counts.awards_travel} competitive travel grants (AMS, SIAM, ICERM, AWM, CAARMS).</p>`),
      sec('Certifications', `<p>${(S.certifications || []).map((c) => `${esc(c.title)} (${esc(c.provider)}${c.status === 'in-progress' ? ', in progress' : ''})`).join('; ')}</p>`),
    ].join('');
  }
  return [
    sec('Education', edu),
    sec('Research interests', `<p>${areas.map((a) => esc(a.title)).join(' · ')}</p>`),
    sec('Academic appointments', (C.appointments || []).map((a) => row(`<strong>${esc(a.title)}</strong>, ${esc(a.org)}`, esc(a.period))).join('')),
    sec('Refereed journal publications', pubsHtml),
    sec('Research funding', D.grants.map((g) => row(`<strong>${esc(g.title)}</strong>`, esc(g.year), `${esc(g.funder)} · Role: ${esc(g.role)} · ${esc(g.lead)}`)).join('')),
    sec('Teaching experience', teach),
    sec('Research mentorship', (M.cohorts || []).map((c) => row(`<strong>Graduate Mentor</strong>, ${esc(M.program?.name || '')}, ${esc(c.year)} cohort`, esc(c.year), `${esc(c.theme)}. Student projects: ${c.projects.map((p) => esc(p.title)).join('; ')}.`)).join('')),
    sec('Honors & awards', aw((a) => a.category !== 'travel')),
    sec('Travel grants', aw((a) => a.category === 'travel')),
    sec('Presentations', talkRows),
    sec('Professional service', (SV.roles || []).map((r) => row(`<strong>${esc(r.title)}</strong>, ${esc(r.org)}`, esc(r.period))).join('')),
    sec('Professional memberships', `<p>${(SV.memberships || []).map((m) => esc(m.name) + (m.level ? ` (${esc(m.level)})` : '')).join('; ')}</p>`),
    sec('Technical skills', `<ul class="cv-skills">${(S.tools || []).map((t) => `<li><strong>${esc(t.group)}:</strong> ${t.items.map(esc).join(', ')}</li>`).join('')}</ul>`),
    sec('Certifications', `<ul class="cv-skills">${(S.certifications || []).map((c) => `<li>${esc(c.title)}, ${esc(c.provider)}${c.date ? ', ' + esc(c.date) : ''}${c.status === 'in-progress' ? ' (in progress)' : ''}</li>`).join('')}</ul>`),
    sec('References', '<p>Available upon request.</p>'),
  ].join('');
}
function cvPages() {
  const rel = '../';
  const L = site.links;
  const contactLine = `${esc(site.profile.department)}, ${esc(site.profile.institution)}, ${esc(site.profile.location)} · <a href="mailto:${L.email_primary}">${esc(L.email_primary)}</a>${L.email_secondary ? ` · <a href="mailto:${L.email_secondary}">${esc(L.email_secondary)}</a>` : ''}<br>${[L.google_scholar && `<a href="${esc(L.google_scholar)}">Google Scholar</a>`, L.orcid && `<a href="${esc(L.orcid)}">ORCID ${esc(L.orcid.split('/').pop())}</a>`, L.linkedin && `<a href="${esc(L.linkedin)}">LinkedIn</a>`, L.github && `<a href="${esc(L.github)}">GitHub</a>`, site.url && `<a href="${site.url}">${site.url.replace(/^https?:\/\//, '')}</a>`].filter(Boolean).join(' · ')}`;
  const doc = (title, inner) => `<div class="cv-doc"><header class="cv-head"><h1>${esc(site.profile.name)}</h1><p class="cv-title">${title}</p><p class="cv-contact">${contactLine}</p></header>${inner}</div>`;
  const tools = (other, otherLabel) => `<div class="cv-tools no-print"><a class="btn btn-primary" href="${rel}${site.cv.academic_pdf}" download>${icon('download')}Academic CV (PDF)</a><a class="btn btn-ghost" href="${rel}${site.cv.resume_pdf}" download>${icon('download')}Industry résumé (PDF)</a><button class="btn btn-ghost" type="button" onclick="window.print()">${icon('pdf')}Print</button><a class="more" href="${rel}${other}">${otherLabel} ${icon('arrow')}</a></div>`;
  addPage({ path: 'cv/', title: 'Curriculum Vitae', kind: 'Page', description: 'Academic curriculum vitae of Amara Rebecca Eze: education, publications, teaching, research, awards, presentations, and service.', bodyClass: 'cv-page', math: false,
    body: `<div class="container cv-container">${tools('resume/', 'View the industry résumé')}<p class="fine no-print">Last updated ${esc(site.cv.last_updated)}. This page is generated from the same data as the rest of the site.</p>${doc(`${esc(site.profile.position)} in Computational Mathematics · ${esc(site.profile.institution)}`, cvBody(rel))}</div>` });
  addPage({ path: 'resume/', title: 'Résumé', kind: 'Page', description: 'Industry-oriented résumé of Amara Rebecca Eze: optimization, machine learning, and data science.', bodyClass: 'cv-page resume-page',
    body: `<div class="container cv-container">${tools('cv/', 'View the full academic CV')}${doc('Computational Mathematics · Optimization · Machine Learning', cvBody(rel, { resume: true }))}</div>` });
}

// ---------- Speaker kit & Contact ----------------------------------------------------
function speakerPage() {
  const page = loadMd('pages/speaker-kit.md');
  if (!page || !showDraft(page.data)) return;
  const rel = '../';
  const d = page.data;
  const bio = (label, text, id) => `<section class="bio-block reveal"><div class="bio-head"><h2 class="h3">${label}</h2><span class="fine">${text.split(/\s+/).length} words</span><button class="chip-btn" type="button" data-copy="${esc(text)}">${icon('copy')}Copy</button></div><p id="${id}">${esc(text)}</p></section>`;
  const body = `${pageHeader('For organizers', 'Speaker kit', 'Everything a conference organizer or host needs: biographies of different lengths, a headshot, and talk topics.')}
<div class="container narrow">${draftNote(d)}
  <div class="speaker-top">${portrait(rel, 'portrait portrait-sm')}<div>${site.profile.photo ? `<a class="btn btn-ghost" href="${rel}${/\.(jpe?g|png|webp)$/i.test(site.profile.photo) ? site.profile.photo : site.profile.photo + '-960.jpg'}" download="Amara-Eze-headshot.jpg">${icon('download')}Download headshot (JPG)</a>` : ''}<p class="fine">Preferred name: ${esc(site.profile.name)} · ${esc(site.profile.position)}, ${esc(site.profile.institution)}</p></div></div>
  ${bio('Short bio', d.bio_short || '', 'bio-s')}${bio('Medium bio', d.bio_medium || '', 'bio-m')}${bio('Long bio', d.bio_long || '', 'bio-l')}
  <section class="section-sm"><h2>Talk topics</h2><ul class="plain-list bullets">${(d.topics || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p>See past talks on the <a href="${rel}talks/">talks page</a>. For invitations, please <a href="${rel}contact/">get in touch</a>.</p></section>
</div>`;
  addPage({ path: 'speaker-kit/', title: 'Speaker Kit', kind: 'Page', description: d.description, body, draft: DEV && isDraft(d) });
}
function contactPage() {
  const rel = '../';
  const L = site.links;
  const body = `${pageHeader('Contact', 'Let’s work together', 'I welcome research collaborations, academic discussions, speaking engagements, mentorship opportunities, and relevant professional opportunities.')}
<div class="container narrow contact-grid">
  <section class="card"><h2 class="h3">Email</h2>
    <p><a class="big-link" href="mailto:${esc(L.email_primary)}">${icon('email')}${esc(L.email_primary)}</a><br><span class="fine">University email</span></p>
    ${L.email_secondary ? `<p><a class="big-link" href="mailto:${esc(L.email_secondary)}">${icon('email')}${esc(L.email_secondary)}</a><br><span class="fine">Personal email</span></p>` : ''}
    <button class="chip-btn" type="button" data-copy="${esc(L.email_primary)}">${icon('copy')}Copy university email</button>
  </section>
  <section class="card"><h2 class="h3">Affiliation</h2><p>${esc(site.profile.position)}<br>${esc(site.profile.department)}<br>${esc(site.profile.institution)}<br>${esc(site.profile.location)}</p></section>
  <section class="card wide"><h2 class="h3">Profiles</h2>${socialLinks(site, rel, { labels: true, cls: 'social social-labeled' })}</section>
  <section class="card wide"><h2 class="h3">I’d especially like to hear about</h2><ul class="checks two-col"><li>Collaborations in optimization, variational inequalities, and fixed-point methods</li><li>Applications of optimization to machine learning and health data</li><li>Invitations to speak at seminars, conferences, and workshops</li><li>Mentoring students interested in mathematics and AI</li><li>Postdoctoral, research, and industry opportunities</li></ul></section>
</div>`;
  addPage({ path: 'contact/', title: 'Contact', kind: 'Page', description: 'Contact Amara Eze for research collaborations, speaking engagements, and opportunities.', body });
}
function notFound() {
  addPage({ path: '404.html', title: 'Page not found', search: false, body: `${pageHeader('404', 'This page diverged', 'The page you were looking for does not exist, or has moved. Let’s get you back to a stable point.', '<p><a class="btn btn-primary" href="/">Go to the homepage</a></p>')}` });
}

// =====================================================================
//  BUILD
// =====================================================================
function copyDir(src, dst, filter = () => true) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d, filter);
    else if (filter(s)) fs.copyFileSync(s, d);
  }
}
function copyAssets() {
  const nm = path.join(ROOT, 'node_modules');
  copyDir(path.join(ROOT, 'static'), OUT);
  copyDir(path.join(ROOT, 'src'), path.join(OUT, 'assets'));
  // lab apps: copy JS/CSS/assets (not app.html/notes.md which are templated)
  copyDir(path.join(ROOT, 'lab'), path.join(OUT, 'lab'), (f) => !/(app\.html|notes\.md)$/.test(f));
  // vendor libraries (pinned in package.json)
  const v = path.join(OUT, 'assets/vendor');
  fs.mkdirSync(path.join(v, 'katex'), { recursive: true });
  fs.copyFileSync(path.join(nm, 'katex/dist/katex.min.css'), path.join(v, 'katex/katex.min.css'));
  copyDir(path.join(nm, 'katex/dist/fonts'), path.join(v, 'katex/fonts'), (f) => f.endsWith('.woff2'));
  fs.mkdirSync(path.join(v, 'leaflet'), { recursive: true });
  fs.copyFileSync(path.join(nm, 'leaflet/dist/leaflet.js'), path.join(v, 'leaflet/leaflet.js'));
  fs.copyFileSync(path.join(nm, 'leaflet/dist/leaflet.css'), path.join(v, 'leaflet/leaflet.css'));
  copyDir(path.join(nm, 'leaflet/dist/images'), path.join(v, 'leaflet/images'));
  fs.copyFileSync(path.join(nm, 'chart.js/dist/chart.umd.min.js'), path.join(v, 'chart.umd.min.js'));
  // fonts
  const fdst = path.join(OUT, 'assets/fonts'); fs.mkdirSync(fdst, { recursive: true });
  for (const w of ['500-normal', '600-normal', '700-normal', '500-italic', '600-italic'])
    fs.copyFileSync(path.join(nm, `@fontsource/cormorant-garamond/files/cormorant-garamond-latin-${w}.woff2`), path.join(fdst, `cormorant-garamond-latin-${w}.woff2`));
  for (const w of ['wght-normal', 'wght-italic'])
    fs.copyFileSync(path.join(nm, `@fontsource-variable/inter/files/inter-latin-${w}.woff2`), path.join(fdst, `inter-latin-${w}.woff2`));
}

function main() {
  const t0 = Date.now();
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  copyAssets();

  // determine availability first (for navigation), then render
  const builders = [homePage, aboutPage, journeyPage, researchPage, publicationsPages, projectsPages, labPages, teachingPage, mentorshipPage, awardsPage, talksPage, servicePage, skillsPage, galleryPage, blogPages, newsPage, cvPages, speakerPage, contactPage, notFound];
  builders.forEach((b) => b());
  const ctx = { site, dev: DEV, avail, buildDate: fmtDate(new Date().toISOString().slice(0, 10)), version: Date.now().toString(36) };
  for (const p of pages) {
    const rel = p.path === '404.html' ? (site.url ? site.url.replace(/^https?:\/\/[^/]+/, '') + '/' : '/') : relFor(p.path);
    let html = layout(ctx, { ...p, rel });
    if (p.path === '404.html') html = html.replace('href="/"', `href="${rel}"`);
    const file = p.path.endsWith('.html') ? path.join(OUT, p.path) : path.join(OUT, p.path, 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  }
  // search index, sitemap, robots, misc
  fs.writeFileSync(path.join(OUT, 'search-index.json'), JSON.stringify(searchIndex));
  if (site.url) {
    const urls = pages.filter((p) => p.path !== '404.html' && !p.draft).map((p) => `<url><loc>${site.url}/${p.path}</loc></url>`).join('');
    fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
  }
  fs.writeFileSync(path.join(OUT, 'robots.txt'), DEV ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n${site.url ? `Sitemap: ${site.url}/sitemap.xml\n` : ''}`);
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
  const domain = site.custom_domain || '';
  if (domain) fs.writeFileSync(path.join(OUT, 'CNAME'), domain + '\n');

  const drafts = pages.filter((p) => p.draft).length;
  console.log(`✔ Built ${pages.length} pages into ${path.relative(ROOT, OUT)}/ in ${Date.now() - t0} ms (${DEV ? `preview mode, ${drafts} draft pages shown` : 'production mode, drafts hidden'})`);
}
main();
