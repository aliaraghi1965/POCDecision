// App chrome shared by the home page and every tool. Never changes a tool's own behaviour.
(function () {
  var root = document.documentElement;
  var tool = root.getAttribute('data-poc-tool');
  var Cap = window.Capacitor;
  var plugins = (Cap && Cap.Plugins) || {};

  // Back bar on tool pages (iOS has no system back button).
  if (tool) {
    var bar = document.createElement('nav');
    bar.className = 'pocapp-bar';
    bar.setAttribute('aria-label', 'App');
    bar.innerHTML = '<a href="../../index.html" aria-label="Back to all tools">&#8249;&nbsp;ICU POC Decision</a>' +
      '<span class="pocapp-n">TOOL ' + tool + '</span>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // Links that leave the app (references, articles) open in the system browser.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var url;
    try { url = new URL(a.getAttribute('href'), location.href); } catch (_) { return; }
    if (!/^https?:$/.test(url.protocol) || url.host === location.host) return;
    e.preventDefault();
    if (!navigator.onLine) {
      alertOffline(url.href);
      return;
    }
    if (plugins.Browser) plugins.Browser.open({ url: url.href });
    else window.open(url.href, '_blank', 'noopener');
  }, true);

  function alertOffline(href) {
    var n = document.getElementById('pocapp-toast') || document.createElement('div');
    n.id = 'pocapp-toast';
    n.setAttribute('role', 'status');
    n.style.cssText = 'position:fixed;left:16px;right:16px;bottom:24px;z-index:99;background:#1d2b42;color:#fff;' +
      'padding:12px 14px;border-radius:10px;font:14px/1.4 -apple-system,system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25)';
    n.textContent = 'You are offline. This link needs an internet connection: ' + href;
    document.body.appendChild(n);
    clearTimeout(n._t); n._t = setTimeout(function () { n.remove(); }, 4000);
  }

  // Android hardware back: go back a page, or leave the app from the home screen.
  if (plugins.App) {
    plugins.App.addListener('backButton', function (ev) {
      if (ev.canGoBack) history.back(); else plugins.App.exitApp();
    });
  }
})();
