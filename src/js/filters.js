/* Generic list filtering: <form data-filter-list="#list"> with inputs/selects
   whose names match data-* attributes on the list items ("q" = free text). */
(function () {
  'use strict';
  document.querySelectorAll('form[data-filter-list]').forEach(function (form) {
    var sel = form.getAttribute('data-filter-list');
    var list = document.querySelector(sel);
    if (!list) return;
    var itemSel = list.getAttribute('data-item-selector') || ':scope > *';
    var items = Array.prototype.slice.call(list.querySelectorAll(itemSel));
    var count = document.querySelector('[data-count-for="' + sel + '"]');
    var empty = document.querySelector('[data-empty-for="' + sel + '"]');
    var total = items.length;
    function apply() {
      var fd = new FormData(form), q = (fd.get('q') || '').toString().toLowerCase().trim(), shown = 0;
      items.forEach(function (it) {
        var ok = true;
        fd.forEach(function (v, k) {
          if (!v || k === 'q') return;
          var attr = (it.getAttribute('data-' + k) || '');
          if (k === 'areas') { if ((' ' + attr + ' ').indexOf(' ' + v + ' ') < 0) ok = false; }
          else if (attr !== v) ok = false;
        });
        if (ok && q) {
          var text = (it.getAttribute('data-text') || it.textContent).toLowerCase();
          ok = q.split(/\s+/).every(function (w) { return text.indexOf(w) > -1; });
        }
        it.hidden = !ok; if (ok) shown++;
      });
      // hide empty groups (e.g. year sections on the talks page)
      list.querySelectorAll('[data-year-group]').forEach(function (g) {
        g.hidden = !g.querySelector(itemSel.replace(':scope > ', '') + ':not([hidden])');
      });
      if (count) count.textContent = shown === total ? 'Showing all ' + total : 'Showing ' + shown + ' of ' + total;
      if (empty) empty.hidden = shown !== 0;
      document.dispatchEvent(new CustomEvent('listfiltered', { detail: { list: sel, form: form } }));
    }
    form.addEventListener('input', apply);
    form.addEventListener('change', apply);
    apply();
  });
})();
