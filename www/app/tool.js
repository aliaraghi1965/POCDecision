// Small helpers shared by the ICU tools written for the app (07+). Loaded before each tool's own script.
window.PT = (function () {
  function $(id) { return document.getElementById(id); }
  function num(id) { var e = $(id); if (!e || e.value === '') return NaN; var v = parseFloat(e.value); return isFinite(v) ? v : NaN; }
  function val(id) { var e = $(id); return e ? e.value : ''; }
  function on(id) { var e = $(id); return !!(e && e.checked); }
  function radio(name) { var e = document.querySelector('input[name="' + name + '"]:checked'); return e ? e.value : ''; }
  function fmt(x, d) { return isFinite(x) ? Number(x).toFixed(d == null ? 0 : d) : '—'; }
  function tabs(root) {
    var btns = root.querySelectorAll('.ctabs button');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        root.querySelectorAll('[data-view]').forEach(function (s) { s.hidden = s.getAttribute('data-view') !== b.dataset.v; });
        window.scrollTo(0, 0);
      });
    });
  }
  // Re-run fn whenever anything inside root changes, and once now.
  function live(root, fn) { root.addEventListener('input', fn); root.addEventListener('change', fn); fn(); }
  function clear(root) {
    root.querySelectorAll('input').forEach(function (i) { if (i.type === 'checkbox' || i.type === 'radio') i.checked = i.defaultChecked; else i.value = i.defaultValue; });
    root.querySelectorAll('select').forEach(function (s) { s.selectedIndex = 0; for (var k = 0; k < s.options.length; k++) if (s.options[k].defaultSelected) s.selectedIndex = k; });
  }
  function band(x, rows) { // rows: [[test(x)->bool, points], ...]; first match wins
    for (var i = 0; i < rows.length; i++) if (rows[i][0](x)) return rows[i][1];
    return 0;
  }
  return { $: $, num: num, val: val, on: on, radio: radio, fmt: fmt, tabs: tabs, live: live, clear: clear, band: band };
})();
document.querySelectorAll('.pt').forEach(function (r) { PT.tabs(r); });
