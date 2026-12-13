/* Interactive conference map (Leaflet). Tiles: CARTO basemaps (OpenStreetMap data).
   If tiles cannot load, markers still appear on a plain background. */
(function () {
  'use strict';
  var el = document.getElementById('talk-map'), dataEl = document.getElementById('talks-data');
  if (!el || !dataEl || typeof L === 'undefined') return;
  var data = JSON.parse(dataEl.textContent);
  var map = L.map(el, { scrollWheelZoom: false, worldCopyJump: true, attributionControl: true }).setView([38, -60], 3);
  var tiles = {};
  function tileUrl(theme) { return 'https://{s}.basemaps.cartocdn.com/' + (theme === 'dark' ? 'dark_all' : 'light_all') + '/{z}/{x}/{y}{r}.png'; }
  var layer = L.tileLayer(tileUrl(document.documentElement.getAttribute('data-theme')), {
    maxZoom: 18, subdomains: 'abcd',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
  }).addTo(map);
  document.addEventListener('themechange', function (e) { layer.setUrl(tileUrl(e.detail)); });

  // group events at the same location
  var groups = {};
  data.forEach(function (d) { var k = d.city + '|' + d.country; (groups[k] = groups[k] || []).push(d); });
  var esc = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var markers = [];
  Object.keys(groups).forEach(function (k) {
    var g = groups[k], n = g.length;
    var icon = L.divIcon({ className: '', html: '<div class="talk-marker' + (n > 1 ? ' many' : '') + '">' + (n > 1 ? n : '') + '</div>', iconSize: n > 1 ? [28, 28] : [24, 24] });
    var html = '<strong>' + esc(g[0].city) + (g[0].country && g[0].country !== 'USA' ? ', ' + esc(g[0].country) : '') + '</strong><br>' +
      g.map(function (d) { return '<a href="#talk-' + d.id + '">' + esc(d.event) + '</a> <span style="opacity:.7">(' + esc(d.date) + ' · ' + esc(d.type) + ')</span>'; }).join('<br>');
    var m = L.marker([g[0].lat, g[0].lng], { icon: icon, keyboard: true, title: g[0].city + ': ' + n + ' event' + (n > 1 ? 's' : '') }).bindPopup(html, { maxWidth: 320 }).addTo(map);
    m._items = g; markers.push(m);
  });
  var bounds = L.latLngBounds(data.map(function (d) { return [d.lat, d.lng]; }));
  map.fitBounds(bounds.pad(0.15));

  // reflect list filters on the map
  document.addEventListener('listfiltered', function (e) {
    if (e.detail.list !== '#talks-all') return;
    markers.forEach(function (m) {
      var any = m._items.some(function (d) { var li = document.getElementById('talk-' + d.id); return li && !li.hidden; });
      var node = m.getElement && m.getElement(); if (node && node.firstChild) node.firstChild.classList.toggle('dim', !any);
    });
  });
  el.addEventListener('focusin', function () { map.scrollWheelZoom.enable(); });
  el.addEventListener('mouseleave', function () { map.scrollWheelZoom.disable(); });
})();
