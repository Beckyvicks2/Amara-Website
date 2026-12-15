// Page shell: <head>, header/navigation, footer. Shared by every page.
import { escapeHtml } from './md.mjs';

export const icons = {
  email: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11Z"/><path d="m3.5 6 8.5 7 8.5-7"/>',
  scholar: '<path d="M12 3 2 9l10 6 10-6-10-6Z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/>',
  orcid: '<circle cx="12" cy="12" r="9"/><path d="M8.5 10v6.5M8.5 7.5v.01M11.5 16.5V10h2.2a3.2 3.2 0 0 1 0 6.5h-2.2Z"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.5V17M7.5 7.5v.01M11 17v-6.5M11 13.5c0-1.7 1.2-3 2.8-3s2.7 1.1 2.7 3V17"/>',
  github: '<path d="M9 19c-4 1.3-4-2-6-2.5m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  download: '<path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 19h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6m12 12 1.4 1.4M2.5 12h2m15 0h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14m0 0-5-5m5 5-5 5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  pdf: '<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5"/>',
  code: '<path d="m8 8-4 4 4 4m8-8 4 4-4 4M14 5l-4 14"/>',
  play: '<path d="M7 5v14l11-7L7 5Z"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14m6-12v14"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4m8-4v4"/>',
  camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="12.5" r="3.5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
export const icon = (name, cls = 'icon') =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name] || ''}</svg>`;

export const monogram = (initials = 'A.R.E') =>
  `<span class="monogram" aria-hidden="true"><span class="monogram-ring"></span><span class="monogram-text">${escapeHtml(initials)}</span><span class="monogram-dot"></span></span>`;

function navModel(avail) {
  const g = (href, label) => (avail.has(href) ? { href, label } : null);
  return [
    { href: '', label: 'Home' },
    { label: 'About', children: [g('about/', 'About me'), g('journey/', 'Ph.D. journey'), g('teaching/', 'Teaching'), g('mentorship/', 'Mentorship'), g('service/', 'Service & leadership'), g('skills/', 'Skills'), g('gallery/', 'Gallery')].filter(Boolean) },
    { label: 'Research', children: [g('research/', 'Research areas'), g('research/dissertation/', 'Dissertation'), g('publications/', 'Publications'), g('projects/', 'Projects'), g('talks/', 'Talks & conferences'), g('awards/', 'Honors & awards')].filter(Boolean) },
    { href: 'lab/', label: 'Math Lab' },
    { label: 'Updates', children: [g('news/', 'News'), g('blog/', 'Blog')].filter(Boolean) },
    { href: 'cv/', label: 'CV' },
    { href: 'contact/', label: 'Contact' },
  ].filter((n) => !n.children || n.children.length);
}

function renderNav(rel, current, avail) {
  const isCur = (href) => current === href || (href && current.startsWith(href) && href !== '');
  return navModel(avail).map((n, i) => {
    if (n.children) {
      const active = n.children.some((c) => isCur(c.href));
      if (n.children.length === 1) {
        const c = n.children[0];
        return `<li><a class="nav-link${isCur(c.href) ? ' is-active' : ''}" href="${rel}${c.href}"${isCur(c.href) ? ' aria-current="page"' : ''}>${c.label}</a></li>`;
      }
      return `<li class="has-menu"><button class="nav-link nav-toggle${active ? ' is-active' : ''}" type="button" aria-expanded="false" aria-controls="menu-${i}">${n.label}<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
        <ul class="submenu" id="menu-${i}">${n.children.map((c) => `<li><a href="${rel}${c.href}"${isCur(c.href) ? ' aria-current="page" class="is-active"' : ''}>${c.label}</a></li>`).join('')}</ul></li>`;
    }
    const cur = n.href === '' ? current === '' : isCur(n.href);
    return `<li${n.href === 'contact/' ? ' class="nav-item-contact"' : ''}><a class="nav-link${cur ? ' is-active' : ''}" href="${rel}${n.href}"${cur ? ' aria-current="page"' : ''}>${n.label}</a></li>`;
  }).join('');
}

export function socialLinks(site, rel, { labels = false, cls = 'social' } = {}) {
  const L = site.links;
  const items = [
    L.email_primary && ['email', `mailto:${L.email_primary}`, 'Email'],
    L.google_scholar && ['scholar', L.google_scholar, 'Google Scholar'],
    L.orcid && ['orcid', L.orcid, 'ORCID'],
    L.linkedin && ['linkedin', L.linkedin, 'LinkedIn'],
    L.github && ['github', L.github, 'GitHub'],
  ].filter(Boolean);
  return `<ul class="${cls}">${items.map(([ic, href, label]) => `<li><a href="${escapeHtml(href)}"${href.startsWith('http') ? ' rel="me noopener" target="_blank"' : ''} aria-label="${label}${href.startsWith('http') ? ' (opens in a new tab)' : ''}">${icon(ic)}${labels ? `<span>${label}</span>` : ''}</a></li>`).join('')}</ul>`;
}

// Breadcrumbs: Home / section / page, built from the page path and navigation labels.
function breadcrumbs(rel, p, avail) {
  if (!p.path || p.path === '404.html') return '';
  const labels = { 'research/dissertation/': 'Dissertation', 'blog/': 'Blog', 'news/': 'News' };
  for (const n of navModel(avail)) { if (n.href) labels[n.href] = n.label; (n.children || []).forEach((c) => { labels[c.href] = c.label; }); }
  const segs = p.path.split('/').filter(Boolean);
  const crumbs = [`<li><a href="${rel}">Home</a></li>`];
  for (let i = 1; i < segs.length; i++) {
    const h = segs.slice(0, i).join('/') + '/';
    if (labels[h]) crumbs.push(`<li><a href="${rel}${h}">${escapeHtml(labels[h])}</a></li>`);
  }
  crumbs.push(`<li aria-current="page">${escapeHtml(p.crumb || p.title || labels[p.path] || '')}</li>`);
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${crumbs.join('')}</ol></nav>`;
}

export function layout(ctx, p) {
  const { site, dev, avail, buildDate } = ctx;
  const rel = p.rel;
  const url = site.url ? `${site.url}/${p.path}` : '';
  const title = p.title ? `${p.title} | ${site.profile.name}` : `${site.profile.name}: ${site.profile.position}, ${site.profile.institution}`;
  const desc = p.description || site.description;
  const og = site.url ? `${site.url}/${p.ogImage || site.og_image}` : `${rel}${p.ogImage || site.og_image}`;
  const jsonld = p.jsonld ? `<script type="application/ld+json">${JSON.stringify(p.jsonld).replace(/</g, '\\u003c')}</script>` : '';
  const css = (p.css || []).map((h) => `<link rel="stylesheet" href="${rel}${h}">`).join('');
  const js = (p.js || []).map((h) => `<script src="${rel}${h}" defer></script>`).join('');
  const draftBanner = p.draft ? `<div class="draft-banner" role="note"><strong>Draft for review.</strong> This page is hidden on the public site until you set <code>review: approved</code>.</div>` : '';
  return `<!DOCTYPE html>
<html lang="${site.language || 'en'}" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(desc)}">
${url ? `<link rel="canonical" href="${url}">` : ''}
<meta name="author" content="${escapeHtml(site.profile.name)}">
${site.google_site_verification ? `<meta name="google-site-verification" content="${escapeHtml(site.google_site_verification)}">` : ''}
${dev ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:title" content="${escapeHtml(p.title || site.profile.name)}">
<meta property="og:description" content="${escapeHtml(desc)}">
<meta property="og:site_name" content="${escapeHtml(site.profile.name)}">
${url ? `<meta property="og:url" content="${url}">` : ''}
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2b1238">
<link rel="icon" href="${rel}img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${rel}img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${rel}img/apple-touch-icon.png">
<link rel="preload" href="${rel}assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${rel}assets/fonts/cormorant-garamond-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>(function(){try{var t=localStorage.getItem('theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t);var l=localStorage.getItem('lens');if(l)document.documentElement.setAttribute('data-lens',l)}catch(e){}})();</script>
<link rel="stylesheet" href="${rel}assets/css/main.css?v=${ctx.version}">
${p.math ? `<link rel="stylesheet" href="${rel}assets/vendor/katex/katex.min.css">` : ''}
${css}
${jsonld}
</head>
<body class="${p.bodyClass || ''}" data-root="${rel}">
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header" id="top">
  <div class="header-inner">
    <a class="brand" href="${rel}" aria-label="${escapeHtml(site.profile.name)}, home">${monogram(site.profile.initials)}<span class="brand-name">${escapeHtml(site.profile.name)}</span></a>
    <nav class="main-nav" id="main-nav" aria-label="Main">
      <ul class="nav-list">${renderNav(rel, p.path, avail)}</ul>
      <div class="nav-mobile-extras">
        <div class="lens-switch" role="group" aria-label="Site view">
          <button type="button" data-lens-set="academic" aria-pressed="true">Academic view</button>
          <button type="button" data-lens-set="industry" aria-pressed="false">Industry view</button>
        </div>
      </div>
    </nav>
    <div class="header-tools">
      <button class="tool-btn search-open" type="button" aria-label="Search the site (Ctrl+K)" data-search-open>${icon('search')}<kbd class="kbd-hint">Ctrl K</kbd></button>
      <div class="lens-switch lens-desktop" role="group" aria-label="Site view">
        <button type="button" data-lens-set="academic" aria-pressed="true" title="Academic view">Academic</button>
        <button type="button" data-lens-set="industry" aria-pressed="false" title="Industry view: highlights applied ML, data science and the résumé">Industry</button>
      </div>
      ${avail.has('contact/') ? `<a class="btn btn-primary btn-sm header-contact" href="${rel}contact/">${icon('email')}Contact</a>` : ''}
      <button class="tool-btn theme-toggle" type="button" aria-label="Switch to dark mode" data-theme-toggle>${icon('moon', 'icon icon-moon')}${icon('sun', 'icon icon-sun')}</button>
      <button class="tool-btn menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav" data-menu-toggle>${icon('menu', 'icon icon-menu')}${icon('close', 'icon icon-close')}</button>
    </div>
  </div>
</header>
<main id="main" tabindex="-1">
${draftBanner}
${(() => { const bc = breadcrumbs(rel, p, avail); const marker = '<header class="page-hero">\n  <div class="container narrow">'; return bc && p.body.includes(marker) ? p.body.replace(marker, marker + '\n    ' + bc) : p.body; })()}
</main>
<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <p class="footer-name">${escapeHtml(site.profile.name)}</p>
      <p class="footer-meta">${escapeHtml(site.profile.position)}, ${escapeHtml(site.profile.department)}<br>${escapeHtml(site.profile.institution)}, ${escapeHtml(site.profile.location)}</p>
      ${socialLinks(site, rel)}
    </div>
    <nav aria-label="Footer">
      <ul class="footer-links">
        ${[['research/', 'Research'], ['publications/', 'Publications'], ['lab/', 'Math Lab'], ['talks/', 'Talks'], ['cv/', 'Curriculum vitae'], ['speaker-kit/', 'Speaker kit'], ['contact/', 'Contact']].filter(([h]) => avail.has(h)).map(([h, l]) => `<li><a href="${rel}${h}">${l}</a></li>`).join('')}
      </ul>
    </nav>
    <p class="footer-fine">© ${new Date().getFullYear()} ${escapeHtml(site.profile.name)}. Last updated ${buildDate}.<br>Math Lab apps are educational demonstrations, not production software.<br><a href="#top">Back to top ↑</a></p>
  </div>
</footer>
<div class="search-dialog" id="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-title" hidden>
  <div class="search-panel">
    <h2 id="search-title" class="visually-hidden">Search this site</h2>
    <div class="search-field">${icon('search')}<input id="search-input" type="search" placeholder="Search papers, talks, projects, posts…" autocomplete="off" aria-describedby="search-help" aria-controls="search-results"><button type="button" class="search-close" data-search-close aria-label="Close search">Esc</button></div>
    <p id="search-help" class="visually-hidden">Results update as you type. Use arrow keys to move through results.</p>
    <ul id="search-results" class="search-results" role="listbox" aria-label="Search results"></ul>
  </div>
</div>
<div class="toast" role="status" aria-live="polite" id="toast"></div>
<script src="${rel}assets/js/main.js?v=${ctx.version}" defer></script>
${js}
</body>
</html>`;
}
