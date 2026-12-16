#!/usr/bin/env node
// Builds www/ (what Capacitor bundles into the apps) from sources/. Works offline.
import { mkdir, writeFile, readFile, rm, cp, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { parseHTML } from 'linkedom';
import { APP_NAME, ARTIFACTS, STANDALONE, EMBED_PAGES, TOOLS, SITE_PAGES, HOME_TEXT_EDITS } from './tools.config.mjs';

const WWW = path.resolve('www');
const exists = p => access(p).then(() => true, () => false);
const warnings = [];
const notes = [];

// ---------- clean generated output (www/app is hand-written and kept) ----------
for (const d of ['tools', 'site', 'index.html', 'app/fonts', 'app/artifact-fonts.css', 'build-info.json'])
  await rm(path.join(WWW, d), { recursive: true, force: true });
await mkdir(path.join(WWW, 'app/fonts'), { recursive: true });

// ---------- fonts for the artifact tools (replace Google Fonts) ----------
const FONTS = [
  ['Atkinson Hyperlegible', 'atkinson-hyperlegible', [[400, 'normal'], [400, 'italic'], [700, 'normal'], [700, 'italic']]],
  ['JetBrains Mono', 'jetbrains-mono', [[400, 'normal'], [600, 'normal']]],
  ['IBM Plex Mono', 'ibm-plex-mono', [[400, 'normal'], [500, 'normal'], [600, 'normal']]],
  ['Newsreader', 'newsreader', [[500, 'normal'], [600, 'normal']]],
  ['Inter', 'inter', [[400, 'normal'], [500, 'normal'], [600, 'normal'], [700, 'normal']]],
  ['Spectral', 'spectral', [[500, 'normal'], [600, 'normal']]],
];
let fontCss = '/* Bundled copies of the Google Fonts the artifact tools load online. */\n';
for (const [family, pkg, variants] of FONTS) {
  for (const [w, style] of variants) for (const subset of ['latin', 'latin-ext']) {
    const file = `${pkg}-${subset}-${w}-${style}.woff2`;
    const src = path.resolve('node_modules/@fontsource', pkg, 'files', file);
    if (!await exists(src)) continue;
    await cp(src, path.join(WWW, 'app/fonts', file));
    const range = subset === 'latin'
      ? 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
      : 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
    fontCss += `@font-face{font-family:"${family}";font-style:${style};font-weight:${w};font-display:swap;src:url(fonts/${file}) format("woff2");unicode-range:${range}}\n`;
  }
}
await writeFile(path.join(WWW, 'app/artifact-fonts.css'), fontCss);

// ---------- link rewriting shared by every page ----------
function toolHref(href, prefix) {
  const bare = href.replace(/^https?:\/\//, '').replace(/\/+(#.*)?$/, '$1');
  for (const t of TOOLS) for (const l of t.links) {
    if (bare === l || bare.startsWith(l + '#') || bare.startsWith(l + '/#')) {
      const hash = href.includes('#') ? href.slice(href.indexOf('#')) : '';
      return `${prefix}tools/${t.id}/index.html${hash}`;
    }
  }
  return null;
}
function rewriteLinks(root, prefix) {
  for (const a of root.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    const local = toolHref(href, prefix);
    if (local) { a.setAttribute('href', local); a.removeAttribute('target'); continue; }
    if (href.startsWith('/')) a.setAttribute('href', 'https://aliaraghimd.org' + href); // site-relative → open online
  }
}
const shellHead = prefix => `<link rel="stylesheet" href="${prefix}app/shell.css">`;
const shellBody = prefix => `<script src="${prefix}app/shell.js"></script>`;

const built = {};

// ---------- tools 01–02: Claude artifact snapshots ----------
for (const a of ARTIFACTS) {
  let html = await readFile(path.resolve('sources/artifacts', `${a.id}.html`), 'utf8');
  const before = html;
  html = html.replace(/<link[^>]+fonts\.googleapis\.com[^>]*>/g, m =>
    m.includes('stylesheet') ? '<link rel="stylesheet" href="../../app/artifact-fonts.css">' : '');
  if (html === before) warnings.push(`${a.id}: no Google Fonts link found to replace`);
  const t = TOOLS.find(t => t.id === a.id);
  html = html.replace('<html>', `<html lang="en" data-poc-tool="${t.n}">`);
  // String edits only: the artifact's own markup and scripts are left byte-for-byte as published.
  html = html
    .replace('</head>', shellHead('../../') + '</head>')
    .replace(/<\/body>(?![\s\S]*<\/body>)/, shellBody('../../') + '</body>');
  await mkdir(path.join(WWW, 'tools', a.id), { recursive: true });
  await writeFile(path.join(WWW, 'tools', a.id, 'index.html'), html);
  built[a.id] = 'artifact snapshot';
}

// ---------- single-file tools: written in this repo, or decoded from the website by `npm run sync`
const SELF_CONTAINED = [
  ...STANDALONE.map(t => ({ id: t.id, file: t.file, source: `repo file ${t.file}` })),
  ...EMBED_PAGES.map(t => ({ id: t.id, file: `sources/embedded/${t.id}.html`, source: `decoded from ${t.path}`, synced: true })),
];
for (const sa of SELF_CONTAINED) {
  if (sa.synced && !await exists(path.resolve(sa.file))) {
    warnings.push(`${sa.id}: not synced yet (run npm run sync)`);
    const t0 = TOOLS.find(t => t.id === sa.id);
    await mkdir(path.join(WWW, 'tools', sa.id), { recursive: true });
    await writeFile(path.join(WWW, 'tools', sa.id, 'index.html'), placeholder({ id: sa.id }, false, '../../'));
    built[sa.id] = 'PLACEHOLDER';
    continue;
  }
  let html = await readFile(path.resolve(sa.file), 'utf8');
  const t = TOOLS.find(t => t.id === sa.id);
  if (!t) { warnings.push(`${sa.id}: no TOOLS entry`); continue; }
  html = html.replace(/<link[^>]+fonts\.googleapis\.com[^>]*>/g, m =>
    m.includes('stylesheet') ? '<link rel="stylesheet" href="../../app/artifact-fonts.css">' : '');
  const left = html.match(/<(?:link|script)[^>]+https?:\/\/[^>]*>/g);
  if (left) warnings.push(`${sa.id}: loads outside files, so it will not work offline: ${left.join(' ')}`);
  const before = html;
  // String edits only: the tool's own markup and scripts are left byte-for-byte as published.
  // Links from one tool to another tool's website page (for example tool 12 → tool 08) open the
  // bundled copy instead, so they work offline. The target attribute is dropped with it.
  html = html.replace(/<a\s([^>]*?)href="(https?:\/\/aliaraghimd\.org\/[^"]*)"([^>]*)>/g, (m, pre, href, post) => {
    const local = toolHref(href, '../../');
    if (!local) return m;
    const attrs = (pre + post).replace(/\s*target="[^"]*"/g, '').trim();
    return `<a ${attrs ? attrs + ' ' : ''}href="${local}">`.replace(/\s+>/, '>');
  });
  html = html
    .replace(/<html[^>]*>/, `<html lang="en" data-poc-tool="${t.n}">`)
    .replace('</head>', shellHead('../../') + '</head>')
    .replace(/<\/body>(?![\s\S]*<\/body>)/, shellBody('../../') + '</body>');
  if (html === before) warnings.push(`${sa.id}: app shell could not be injected`);
  await mkdir(path.join(WWW, 'tools', sa.id), { recursive: true });
  await writeFile(path.join(WWW, 'tools', sa.id, 'index.html'), html);
  const imgDir = path.resolve(`sources/embedded/${sa.id}-img`);
  if (await exists(imgDir)) await cp(imgDir, path.join(WWW, 'tools', sa.id, 'img'), { recursive: true });
  built[sa.id] = sa.source;
}

// ---------- home + tools 03–06: website snapshots ----------
const siteDir = path.resolve('sources/site');
if (await exists(path.join(siteDir, 'assets')))
  await cp(path.join(siteDir, 'assets'), path.join(WWW, 'site/assets'), { recursive: true });

function sitePage(p, { prefix, toolN }) {
  const css = p.css.split('__ASSETS__/').join(`${prefix}site/assets/`);
  return `<!doctype html>
<html lang="en"${toolN ? ` data-poc-tool="${toolN}"` : ' data-poc-home'}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title.replace(/</g, '&lt;')}</title>
<style>
${css}
</style>
${shellHead(prefix)}
</head>
<body class="${p.bodyClass}">
<div class="wp-site-blocks"><main class="wp-block-group"><div class="${p.contentClass}">
${p.content}
</div></main></div>
${shellBody(prefix)}
</body>
</html>
`;
}

for (const sp of SITE_PAGES) {
  const file = path.join(siteDir, `${sp.id}.json`);
  const isHome = sp.id === 'home';
  const prefix = isHome ? '' : '../../';
  const out = isHome ? path.join(WWW, 'index.html') : path.join(WWW, 'tools', sp.id, 'index.html');
  await mkdir(path.dirname(out), { recursive: true });
  if (!await exists(file)) {
    warnings.push(`${sp.id}: not synced yet (run npm run sync)`);
    await writeFile(out, placeholder(sp, isHome, prefix));
    built[sp.id] = 'PLACEHOLDER';
    continue;
  }
  const p = JSON.parse(await readFile(file, 'utf8'));
  const { document } = parseHTML(`<!doctype html><html><body><div id="c">${p.content}</div></body></html>`);
  const c = document.getElementById('c');
  rewriteLinks(c, prefix);
  if (isHome) {
    // Edit text nodes only, so formatting such as <strong> around other words is kept.
    const texts = [];
    const walk = n => { for (const k of n.childNodes) { if (k.nodeType === 3) texts.push(k); else if (k.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(k.tagName)) walk(k); } };
    walk(c);
    for (const [re, rep] of HOME_TEXT_EDITS) {
      let hits = 0;
      for (const t of texts) if (re.test(t.data)) { t.data = t.data.replace(new RegExp(re.source, 'g'), rep); hits++; }
      if (!hits) warnings.push(`home: text edit not applied: ${re}`);
    }
    // Tools in the app that the synced home page does not list yet (not published on the website, or
    // added after the last sync) get a simple card after the last tool, so the app always lists them.
    const toolLabels = [...c.querySelectorAll('p')].filter(p => /^POC Decision Tool \d\d$/.test(p.textContent.trim()));
    let after = toolLabels.length ? toolLabels[toolLabels.length - 1].parentElement : null;
    for (const t of TOOLS) {
      if (c.innerHTML.includes(`tools/${t.id}/index.html`)) continue;
      const card = document.createElement('div');
      card.className = 'wp-block-group alignfull has-background has-global-padding is-layout-constrained';
      card.setAttribute('style', 'background-color:#FFFFFF;padding:40px 24px');
      card.innerHTML = `<p style="color:#176B87;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em">POC Decision Tool ${t.n}</p>`
        + `<h2 class="wp-block-heading" style="font-size:32px;line-height:1.15">${t.title.replace(/&/g, '&amp;')}</h2>`
        + (t.blurb ? `<p style="color:#526A7D;font-size:16px;line-height:1.75">${t.blurb}</p>` : '')
        + `<div class="wp-block-buttons is-layout-flex"><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="tools/${t.id}/index.html">Open tool →</a></div></div>`;
      if (after && after.parentNode) { after.after(card); after = card; } else c.appendChild(card);
      notes.push(`home: ${t.id} is not on the synced home page yet; added an app-only card`);
    }
    const h1 = c.querySelector('h1');
    if (h1 && h1.textContent.trim() === 'POC Decision') h1.textContent = APP_NAME;
    else warnings.push('home: page title "POC Decision" not found');
    for (const el of c.querySelectorAll('p')) if (!el.textContent.trim() && !el.children.length) el.remove();
  }
  if (isHome) p.title = APP_NAME;
  p.content = c.innerHTML;
  const t = TOOLS.find(t => t.id === sp.id);
  await writeFile(out, sitePage(p, { prefix, toolN: t?.n }));
  built[sp.id] = `site snapshot ${p.url}`;
}

function placeholder(sp, isHome, prefix) {
  const body = isHome
    ? `<h1>${APP_NAME}</h1><ul>${TOOLS.map(t => `<li><a href="tools/${t.id}/index.html">${t.n} · ${t.title}</a></li>`).join('')}</ul>`
    : `<h1>Not synced yet</h1><p>Run <code>npm run sync</code> to pull this tool from the website.</p>`;
  return `<!doctype html><html lang="en"${isHome ? ' data-poc-home' : ' data-poc-tool="?"'}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${APP_NAME}</title>${shellHead(prefix)}</head><body style="font-family:system-ui;padding:16px">${body}${shellBody(prefix)}</body></html>`;
}

const manifest = await readFile(path.join(siteDir, 'manifest.json'), 'utf8').then(JSON.parse, () => null);
await writeFile(path.join(WWW, 'build-info.json'), JSON.stringify({ builtAt: new Date().toISOString(), siteSyncedAt: manifest?.syncedAt ?? null, pages: built }, null, 2));
for (const [k, v] of Object.entries(built)) console.log(`${k.padEnd(16)} ${v}`);
if (notes.length) console.log('\nNotes:\n- ' + notes.join('\n- '));
if (warnings.length) { console.warn('\nWarnings:\n- ' + warnings.join('\n- ')); }
if (process.argv.includes('--strict') && warnings.length) process.exit(1);
