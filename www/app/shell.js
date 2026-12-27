// App chrome shared by the home page and every tool, in both apps (ICU POC Decision and ICU RN POC
// Decision). Never changes a tool's own behaviour.
(function () {
  var root = document.documentElement;
  var tool = root.getAttribute('data-poc-tool');
  var Cap = window.Capacitor;
  var plugins = (Cap && Cap.Plugins) || {};

  var isHome = root.hasAttribute('data-poc-home');
  var app = window.POCAPP;
  var base = tool ? '../../' : '';

  // Languages. An app that sets POCAPP.langs (the nursing app: English and Farsi) gets a language switch;
  // without it everything stays in English. The choice is kept under POCAPP.langKey, and an event of the
  // same name on document carries a change to and from the tool on the page.
  var langs = app.langs || [];
  var TEXT = {
    en: { app: 'App', open: 'Open the tool menu', close: 'Close the menu', tools: 'Tools', home: 'Home', tool: 'TOOL',
      about: 'About, disclaimer and guidance', feedback: 'Send feedback', language: 'Language',
      offline: 'You are offline. This link needs an internet connection: ' },
    fa: { app: 'برنامه', open: 'باز کردن فهرست ابزارها', close: 'بستن فهرست', tools: 'ابزارها', home: 'صفحه اصلی', tool: 'ابزار',
      about: 'درباره برنامه، سلب مسئولیت و راهنما', feedback: 'ارسال نظر', language: 'زبان',
      offline: 'به اینترنت وصل نیستید. این پیوند به اینترنت نیاز دارد: ' }
  };
  var lang = 'en';
  if (langs.length) {
    var saved = null;
    try { saved = localStorage.getItem(app.langKey); } catch (_) {}
    lang = known(saved) || known((navigator.language || '').slice(0, 2)) || 'en';
    if (!saved && lang !== 'en') { store(); if (tool) announce(); }
  }
  function known(l) { return langs.some(function (x) { return x.id === l; }) ? l : null; }
  function store() { try { localStorage.setItem(app.langKey, lang); } catch (_) {} }
  function announce() { document.dispatchEvent(new CustomEvent(app.langKey, { detail: lang })); }
  function pick(v) { return v && typeof v === 'object' ? v[lang] || v.en : v; }
  function dir() { return lang === 'fa' ? 'rtl' : 'ltr'; }
  function digits(n) { return lang === 'fa' ? n.replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) : n; }

  // Top bar with the menu button, on every page.
  var bar = document.createElement('nav');
  bar.className = 'pocapp-bar';
  function drawBar() {
    var T = TEXT[lang];
    bar.lang = lang; bar.dir = dir();
    bar.setAttribute('aria-label', T.app);
    bar.innerHTML = '<button type="button" aria-label="' + T.open + '" aria-haspopup="dialog" data-pocapp-menu>' +
      '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 5.5h16M3 11h16M3 16.5h16"/></svg></button>' +
      (isHome ? '' : '<a href="' + base + 'index.html" aria-label="' + esc(app.name) + ', ' + T.home + '"><bdi>' + esc(app.name) + '</bdi></a>') +
      (tool ? '<span class="pocapp-n">' + T.tool + ' ' + digits(tool) + '</span>' : '');
  }
  drawBar();
  document.body.insertBefore(bar, document.body.firstChild);

  // Sidebar menu listing every tool. It lives in a shadow root so the tools' CSS and the menu's
  // never touch, and in a modal <dialog> so it sits above everything a tool puts on screen.
  var host = document.createElement('div');
  var shadow = host.attachShadow({ mode: 'open' });
  function item(href, label, n, current) {
    return '<li><a href="' + base + href + '"' + (current ? ' aria-current="page"' : '') + '>' +
      (n ? '<span class="n">' + digits(n) + '</span>' : '') + '<span>' + esc(pick(label)) + '</span></a></li>';
  }
  shadow.innerHTML = '<style>' +
    ':host{all:initial}*{box-sizing:border-box}' +
    'dialog{position:fixed;inset-block:0;inset-inline:0 auto;margin:0;border:0;padding:0;width:min(340px,86vw);height:100%;max-width:none;max-height:none;' +
      'background:#fff;color:#1d2b42;font:16px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;overscroll-behavior:contain}' +
    'dialog[open]{display:flex;flex-direction:column}' +
    'dialog{--off:-100%}dialog[dir=rtl]{--off:100%}dialog::backdrop{background:rgba(13,22,38,.55)}' +
    'header{display:flex;align-items:center;justify-content:space-between;background:#1d2b42;color:#fff;padding-block:6px;padding-inline:20px 6px;min-height:56px;font-weight:700;font-size:17px}' +
    'button{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;border-radius:8px}' +
    'nav{flex:1;overflow-y:auto;padding:8px 0;-webkit-overflow-scrolling:touch}' +
    'ul{list-style:none;margin:0;padding:0}' +
    'ul+ul{margin-top:8px;padding-top:8px;border-top:1px solid #d9e0e9}' +
    'a{display:flex;gap:12px;align-items:baseline;padding:12px 20px;min-height:44px;color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent}' +
    'a:hover{background:#f1f5f9}a:active,a[aria-current]{background:#dff1f4}a[aria-current]{font-weight:600}' +
    '.n{flex:none;width:22px;color:#176b87;font-weight:600;font-size:14px;font-variant-numeric:tabular-nums}' +
    'a:focus-visible,button:focus-visible{outline:3px solid #2a8ba3;outline-offset:-3px}' +
    'footer{padding:12px 20px;border-top:1px solid #d9e0e9;font-size:13px;color:#4a5b73}' +
    '.docked{box-shadow:1px 0 0 #3a4a66}.docked[dir=rtl]{box-shadow:-1px 0 0 #3a4a66}.docked .close{display:none}' +
    '[lang=fa]{font-family:Vazirmatn,Tahoma,sans-serif;line-height:1.6}' +
    '.langs{display:flex;gap:8px;padding:12px 20px;border-bottom:1px solid #d9e0e9}' +
    '.langs button{flex:1;width:auto;text-align:center;border:1px solid #aab5c5;font-weight:600}' +
    '.langs button[aria-pressed=true]{background:#1d2b42;border-color:#1d2b42;color:#fff}' +
    '@media (prefers-reduced-motion:no-preference){dialog.modal[open]{animation:in .2s ease-out}@keyframes in{from{transform:translateX(var(--off))}}}' +
    '@media print{dialog{display:none!important}}' +
    '</style><dialog></dialog>';
  document.body.appendChild(host);
  var menu = shadow.querySelector('dialog');
  function drawMenu() {
    var T = TEXT[lang];
    menu.lang = lang; menu.dir = dir();
    menu.setAttribute('aria-label', T.tools);
    menu.innerHTML = '<header><bdi>' + esc(app.name) + '</bdi>' +
      '<button type="button" class="close" aria-label="' + T.close + '"><svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button></header>' +
      (langs.length ? '<div class="langs" role="group" aria-label="' + T.language + '">' + langs.map(function (l) {
        return '<button type="button" lang="' + l.id + '" data-pocapp-lang="' + l.id + '" aria-pressed="' + (l.id === lang) + '">' + esc(l.label) + '</button>';
      }).join('') + '</div>' : '') +
      '<nav aria-label="' + T.tools + '"><ul>' + item('index.html', T.home, '', isHome) + '</ul><ul>' +
      app.tools.map(function (t) { return item('tools/' + t.id + '/index.html', t.title, t.n, t.n === tool); }).join('') +
      '</ul><ul>' + item('about.html', T.about, '', root.hasAttribute('data-poc-about')) +
      (app.feedback ? '<li><a href="' + esc(app.feedback) + '"><span>' + T.feedback + '</span></a></li>' : '') + '</ul></nav>' +
      '<footer>' + esc(pick(app.copyright)) + '</footer>';
  }
  drawMenu();

  // The home and about pages mark each text with lang="en" or lang="fa"; home.css shows the current one.
  function drawPage() { if (langs.length && !tool) { root.lang = lang; root.dir = dir(); } }
  function setLang(l) {
    if (!known(l) || l === lang) return;
    lang = l;
    drawBar(); drawMenu(); drawPage();
  }
  if (langs.length) {
    drawPage();
    document.addEventListener(app.langKey, function (e) { setLang(e.detail); });
    // Coming back with the phone's back button can restore this page as it was before a change.
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      var l = null;
      try { l = localStorage.getItem(app.langKey); } catch (_) {}
      if (known(l) && l !== lang) { setLang(l); announce(); }
    });
  }

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function openMenu() {
    if (menu.open) return;
    menu.className = 'modal';
    menu.showModal();
    var here = shadow.querySelector('a[aria-current]');
    if (here) here.scrollIntoView({ block: 'nearest' });
  }
  function closeMenu() { if (menu.open && menu.className === 'modal') { menu.close(); return true; } return false; }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-pocapp-menu]')) openMenu();
    chooseLang(e);
  });
  function chooseLang(e) {
    var b = e.target.closest && e.target.closest('[data-pocapp-lang]');
    if (!b) return false;
    setLang(b.getAttribute('data-pocapp-lang')); store(); announce();
    return true;
  }
  // A tap on the dimmed page lands on the dialog element itself, outside its box.
  menu.addEventListener('click', function (e) {
    var link = e.target.closest('a'), box = menu.getBoundingClientRect();
    if (chooseLang(e)) { e.stopPropagation(); return; }
    if (e.target.closest('.close') || (e.target === menu && (e.clientX > box.right || e.clientX < box.left))) closeMenu();
    else if (link && link.hasAttribute('aria-current')) { e.preventDefault(); closeMenu(); }
    else if (link) closeMenu(); // so the menu is shut if the person comes back to this page
  });
  // Keep keys pressed in the menu away from the tool's own keyboard handlers.
  menu.addEventListener('keydown', function (e) { e.stopPropagation(); });

  // Wide screens have room to keep the menu open beside the opening screen.
  if (isHome) {
    var wide = window.matchMedia('(min-width:1000px)');
    var dock = function () {
      if (menu.open) menu.close();
      menu.className = wide.matches ? 'docked' : '';
      root.classList.toggle('pocapp-docked', wide.matches);
      if (wide.matches) { menu.setAttribute('open', ''); }
    };
    wide.addEventListener('change', dock);
    dock();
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
    n.lang = lang; n.dir = dir();
    n.textContent = TEXT[lang].offline + href;
    document.body.appendChild(n);
    clearTimeout(n._t); n._t = setTimeout(function () { n.remove(); }, 4000);
  }

  // Android hardware back: close the menu, else go back a page, or leave the app from the home screen.
  if (plugins.App) {
    plugins.App.addListener('backButton', function (ev) {
      if (closeMenu()) return;
      if (ev.canGoBack && !isHome) history.back(); else plugins.App.exitApp();
    });
  }
})();
