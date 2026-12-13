/* Renders ```chart code blocks in Markdown (Chart.js config as JSON). */
(function () {
  'use strict';
  if (typeof Chart === 'undefined') return;
  document.querySelectorAll('canvas[data-chart]').forEach(function (c) {
    try { new Chart(c, JSON.parse(c.getAttribute('data-chart'))); }
    catch (e) { c.outerHTML = '<p class="placeholder">Chart could not be drawn: ' + e.message + '</p>'; }
  });
})();
