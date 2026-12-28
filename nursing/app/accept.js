// Shows the disclaimer the first time the app is opened. Nothing else opens until it is accepted.
// Raise TERMS when the wording changes in a way people should accept again.
(function () {
  var KEY = 'icurn-accepted', TERMS = '1';
  try { if (localStorage.getItem(KEY) === TERMS) return; } catch (_) {}
  var box = document.querySelector('.accept');
  box.addEventListener('cancel', function (e) { e.preventDefault(); });
  // Some browsers let a second Escape close a dialog all the same.
  box.addEventListener('close', function () { if (box.returnValue !== TERMS) box.showModal(); });
  box.querySelector('.accept-ok').addEventListener('click', function () {
    try { localStorage.setItem(KEY, TERMS); } catch (_) {}
    box.close(TERMS);
  });
  box.showModal();
  box.scrollTop = 0;
})();
