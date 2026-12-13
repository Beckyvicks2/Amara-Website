/* Site-wide behaviour: theme, navigation, view lens, search, copy, reveal. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var ROOT = document.body.getAttribute('data-root') || './';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---- Toast ---- */
  var toastEl = $('#toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }
  window.siteToast = toast;

  /* ---- Theme ---- */
  var themeBtn = $('[data-theme-toggle]');
  function setThemeLabel() {
    var dark = doc.getAttribute('data-theme') === 'dark';
    if (themeBtn) themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  setThemeLabel();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    doc.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    setThemeLabel();
    document.dispatchEvent(new CustomEvent('themechange', { detail: next }));
  });

  /* ---- Lens (academic / industry view) ---- */
  function applyLens(l) {
    if (l === 'industry') doc.setAttribute('data-lens', 'industry'); else doc.removeAttribute('data-lens');
    $$('[data-lens-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lens-set') === (l || 'academic'))); });
  }
  applyLens(doc.getAttribute('data-lens'));
  $$('[data-lens-set]').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lens-set');
      applyLens(l);
      try { localStorage.setItem('lens', l); } catch (e) {}
      toast(l === 'industry' ? 'Industry view: applied work and résumé first' : 'Academic view');
    });
  });

  /* ---- Header shadow ---- */
  var header = $('.site-header');
  var onScroll = function () { if (header) header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- Mobile menu ---- */
  var menuBtn = $('[data-menu-toggle]');
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  /* ---- Dropdown menus (click/keyboard; Esc closes) ---- */
  var toggles = $$('.nav-toggle');
  function closeAll(except) {
    toggles.forEach(function (t) { if (t !== except) { t.setAttribute('aria-expanded', 'false'); t.parentNode.classList.remove('open'); } });
  }
  toggles.forEach(function (t) {
    t.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = t.getAttribute('aria-expanded') !== 'true';
      closeAll(t);
      t.setAttribute('aria-expanded', String(open));
      t.parentNode.classList.toggle('open', open);
    });
    t.parentNode.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeAll(); t.focus(); }
      if (e.key === 'ArrowDown' && t.getAttribute('aria-expanded') === 'true') {
        var links = $$('.submenu a', t.parentNode), i = links.indexOf(document.activeElement);
        e.preventDefault(); (links[i + 1] || links[0]).focus();
      }
      if (e.key === 'ArrowUp' && t.getAttribute('aria-expanded') === 'true') {
        var l2 = $$('.submenu a', t.parentNode), j = l2.indexOf(document.activeElement);
        e.preventDefault(); (l2[j - 1] || l2[l2.length - 1]).focus();
      }
    });
    t.parentNode.addEventListener('focusout', function (e) {
      if (!t.parentNode.contains(e.relatedTarget) && window.innerWidth > 1060) closeAll();
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has-menu')) closeAll(); });

  /* ---- Copy buttons ---- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); }
      document.body.removeChild(ta);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy], [data-copy-code]');
    if (!b) return;
    var text = b.hasAttribute('data-copy') ? b.getAttribute('data-copy') : (b.parentNode.querySelector('code') || {}).textContent;
    copyText(text || '').then(function () { toast('Copied to clipboard'); }, function () { toast('Press Ctrl+C to copy'); });
  });

  /* ---- Explain it three ways (tabs) ---- */
  function selectLevel(box, level, focus) {
    $$('[role="tab"]', box).forEach(function (t) {
      var on = t.getAttribute('data-level') === level;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    $$('[role="tabpanel"]', box).forEach(function (p) { p.hidden = p.getAttribute('data-level') !== level; });
  }
  $$('[data-explain]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { selectLevel(box, t.getAttribute('data-level')); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        e.preventDefault();
        selectLevel(box, tabs[(i + n + tabs.length) % tabs.length].getAttribute('data-level'), true);
      });
    });
  });
  $$('[data-explain-all]').forEach(function (b) {
    b.addEventListener('click', function () {
      var lv = b.getAttribute('data-explain-all');
      $$('[data-explain-all]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('[data-explain]').forEach(function (box) { selectLevel(box, lv); });
    });
  });

  /* ---- Timeline details ---- */
  $$('.tl-more').forEach(function (b) {
    b.addEventListener('click', function () {
      var x = document.getElementById(b.getAttribute('aria-controls'));
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Hide details' : 'Details';
      if (x) x.hidden = !open;
    });
  });

  /* ---- Scroll reveal ---- */
  var rev = $$('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('in'); });

  /* ---- Site search (Ctrl+K or /) ---- */
  var dlg = $('#search-dialog'), input = $('#search-input'), results = $('#search-results');
  var index = null, lastFocus = null, sel = -1;
  function loadIndex() {
    if (index) return Promise.resolve(index);
    return fetch(ROOT + 'search-index.json').then(function (r) { return r.json(); }).then(function (d) { index = d; return d; }).catch(function () { index = []; return index; });
  }
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function render(q) {
    var terms = norm(q).split(/\s+/).filter(Boolean);
    sel = -1;
    if (!terms.length) { results.innerHTML = ''; return; }
    var hits = index.map(function (it) {
      var t = norm(it.t), d = norm(it.d + ' ' + it.k), score = 0;
      for (var i = 0; i < terms.length; i++) {
        var w = terms[i];
        if (t.indexOf(w) > -1) score += t.indexOf(w) === 0 ? 6 : 4; else if (d.indexOf(w) > -1) score += 1; else return null;
      }
      return { it: it, s: score };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 12);
    if (!hits.length) { results.innerHTML = '<li class="none">No results. Try another word.</li>'; return; }
    results.innerHTML = hits.map(function (h, i) {
      var e = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
      return '<li><a role="option" id="sr-' + i + '" aria-selected="false" href="' + ROOT + h.it.u + '"><span class="k">' + e(h.it.k) + '</span><span class="t">' + e(h.it.t) + '</span><span class="d">' + e(h.it.d) + '</span></a></li>';
    }).join('');
  }
  function moveSel(n) {
    var links = $$('a', results); if (!links.length) return;
    sel = (sel + n + links.length) % links.length;
    links.forEach(function (a, i) { a.setAttribute('aria-selected', String(i === sel)); });
    links[sel].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', links[sel].id);
  }
  function openSearch() {
    lastFocus = document.activeElement; dlg.hidden = false; document.body.style.overflow = 'hidden';
    input.value = ''; results.innerHTML = ''; loadIndex(); setTimeout(function () { input.focus(); }, 10);
  }
  function closeSearch() { dlg.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  $$('[data-search-open]').forEach(function (b) { b.addEventListener('click', openSearch); });
  if (dlg) {
    $('[data-search-close]').addEventListener('click', closeSearch);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeSearch(); });
    input.addEventListener('input', function () { loadIndex().then(function () { render(input.value); }); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
      else if (e.key === 'Enter' && sel > -1) { e.preventDefault(); $$('a', results)[sel].click(); }
      else if (e.key === 'Tab') { // keep focus inside dialog
        var f = $$('input, button, a', dlg); var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    var typing = /input|textarea|select/i.test((e.target.tagName || '')) || e.target.isContentEditable;
    if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
      if (dlg && dlg.hidden) { e.preventDefault(); openSearch(); }
    }
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) menuBtn.click();
  });

  /* ---- Chip filters (projects) ---- */
  $$('[data-chip-filter]').forEach(function (group) {
    var target = $(group.getAttribute('data-chip-filter'));
    $$('button', group).forEach(function (b) {
      b.addEventListener('click', function () {
        var cat = b.getAttribute('data-cat');
        $$('button', group).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-cat]', target).forEach(function (card) { card.hidden = !!cat && card.getAttribute('data-cat') !== cat; });
      });
    });
  });
})();
