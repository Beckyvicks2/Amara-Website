/* Full-screen image viewer with keyboard navigation. */
(function () {
  'use strict';
  var lb = document.getElementById('lightbox'); if (!lb) return;
  var img = lb.querySelector('img'), cap = lb.querySelector('figcaption'), btns = [], i = 0, last = null;
  // Each [data-gallery] list is its own set: arrows move within the album, talk, or award you opened.
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var set = Array.prototype.slice.call(g.querySelectorAll('.photo-btn'));
    set.forEach(function (b, k) { b.addEventListener('click', function () { btns = set; open(k); }); });
  });
  function show(k) { i = (k + btns.length) % btns.length; var b = btns[i]; img.src = b.getAttribute('data-full'); img.alt = b.querySelector('img').alt; cap.textContent = b.getAttribute('data-caption') || ''; }
  function open(k) { lb.classList.toggle('single', btns.length < 2); last = document.activeElement; show(k); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }
  function close() { lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(i - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(i + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'Tab') { var f = Array.prototype.filter.call(lb.querySelectorAll('button'), function (x) { return x.offsetParent !== null; }); if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  });
  var sx = 0; lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); });
})();
