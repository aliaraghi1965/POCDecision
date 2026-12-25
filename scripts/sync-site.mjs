#!/usr/bin/env node
// Pulls the published POC Decision pages from aliaraghimd.org into sources/site/.
// Needs network access to the site. Run it whenever a tool changes on the website,
// review the diff, then `npm run build`. The build itself never touches the network.
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { parseHTML } from 'linkedom';
import { SITE, SITE_PAGES, EMBED_PAGES, STANDALONE, TOOLS } from './tools.config.mjs';

const OUT = path.resolve('sources/site');
const EMBED_OUT = path.resolve('sources/embedded');
const UA = { 'user-agent': 'POCDecisionApp-sync/1.0' };

async function get(url, binary = false) {
  const r = await fetch(url, { headers: UA, redirect: 'follow' });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return binary ? Buffer.from(await r.arrayBuffer()) : r.text();
}

// Styles that belong to WordPress.com chrome, not to the page design.
const SKIP_STYLE = /jetpack|emoji|admin-bar|likes|gravatar|related-posts|stats/i;

await rm(OUT, { recursive: true, force: true });
await mkdir(path.join(OUT, 'assets'), { recursive: true });
const manifest = { site: SITE, syncedAt: new Date().toISOString(), pages: {}, assets: {} };

async function saveAsset(absUrl) {
  if (manifest.assets[absUrl]) return manifest.assets[absUrl];
  const u = new URL(absUrl);
  const ext = path.extname(u.pathname) || '.bin';
  const name = path.basename(u.pathname, ext).replace(/[^\w-]/g, '_').slice(0, 40) + '-' +
    createHash('sha1').update(absUrl).digest('hex').slice(0, 8) + ext;
  await writeFile(path.join(OUT, 'assets', name), await get(absUrl, true));
  manifest.assets[absUrl] = name;
  return name;
}

// Download fonts/images referenced from CSS and point url() at the local copy.
async function localizeCss(css, baseUrl) {
  const refs = [...css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)];
  for (const [, , ref] of refs) {
    if (ref.startsWith('data:') || ref.startsWith('#')) continue;
    const abs = new URL(ref, baseUrl).href;
    if (!/\.(woff2?|ttf|otf|svg|png|jpe?g|gif|webp)(\?|$)/i.test(abs)) continue;
    const name = await saveAsset(abs);
    css = css.split(ref).join(`__ASSETS__/${name}`);
  }
  return css;
}

for (const page of SITE_PAGES) {
  const url = SITE + page.path;
  const html = await get(url);
  const { document } = parseHTML(html);
  const content = document.querySelector('.entry-content, .wp-block-post-content');
  if (!content) throw new Error(`No post content found on ${url}`);

  const css = [];
  for (const el of document.querySelectorAll('head style, head link[rel="stylesheet"]')) {
    const id = el.getAttribute('id') || el.getAttribute('href') || '';
    if (SKIP_STYLE.test(id)) continue;
    if (el.tagName === 'STYLE') {
      css.push(`/* ${id || 'inline'} */\n` + await localizeCss(el.textContent, url));
    } else {
      const href = new URL(el.getAttribute('href'), url);
      if (href.host !== new URL(SITE).host) continue;
      css.push(`/* ${href.pathname} */\n` + await localizeCss(await get(href.href), href.href));
    }
  }

  const out = {
    id: page.id,
    url,
    title: (document.querySelector('h1')?.textContent || document.title).trim(),
    bodyClass: document.body.getAttribute('class') || '',
    contentClass: content.getAttribute('class') || '',
    css: css.join('\n\n'),
    content: content.innerHTML,
  };
  await writeFile(path.join(OUT, `${page.id}.json`), JSON.stringify(out, null, 1));
  manifest.pages[page.id] = { url, bytes: out.content.length, sha256: createHash('sha256').update(out.content).digest('hex') };
  console.log(`synced ${page.id.padEnd(16)} ${(out.content.length / 1024).toFixed(0)} KB  ${url}`);
}

// ---------- pages that carry a whole tool as one base64 string ----------
// The published block is: <script>...f.srcdoc=d("<base64>")...</script>, where d() is
// decodeURIComponent(escape(atob(x))). Decode it back to the tool's own HTML file.
await mkdir(EMBED_OUT, { recursive: true });
manifest.embedded = {};
for (const page of EMBED_PAGES) {
  const url = SITE + page.path;
  const html = await get(url);
  const m = html.match(/srcdoc\s*=\s*d\(\s*"([A-Za-z0-9+/=]{1000,})"\s*\)/);
  if (!m) throw new Error(`No embedded tool found on ${url}`);
  let tool = Buffer.from(m[1], 'base64').toString('utf8');
  if (!/<html[\s>]/i.test(tool)) throw new Error(`Embedded block on ${url} is not an HTML document`);
  // Google Fonts are fine: the build swaps them for the bundled copies. Anything else cannot work offline.
  const outside = (tool.match(/<(?:link|script)[^>]+https?:\/\/[^>]*>/gi) || []).filter(t => !/fonts\.(googleapis|gstatic)\.com/.test(t));
  if (outside.length) throw new Error(`Embedded tool on ${url} loads outside files, so it cannot work offline: ${outside.join(' ')}`);
  // Images live in the website's media library. Save them next to the tool and point at the copies,
  // so the bundled tool shows its radiology and pathology pictures with no connection.
  const imgDir = path.join(EMBED_OUT, `${page.id}-img`);
  await rm(imgDir, { recursive: true, force: true });
  const imgs = [...new Set((tool.match(/https?:\/\/[^"'` )]+\.(?:jpe?g|png|webp|gif|svg)/gi) || []))];
  if (imgs.length) await mkdir(imgDir, { recursive: true });
  let imgBytes = 0;
  for (const src of imgs) {
    const name = path.basename(new URL(src).pathname).replace(/[^\w.-]/g, '_');
    const bytes = await get(src, true);
    imgBytes += bytes.length;
    await writeFile(path.join(imgDir, name), bytes);
    tool = tool.split(src).join(`img/${name}`);
  }
  const stillOutside = tool.match(/(?:src|href)\s*=\s*["']https?:\/\/[^"']+\.(?:jpe?g|png|webp|gif|svg)/i);
  if (stillOutside) throw new Error(`Embedded tool on ${url} still points at an outside image: ${stillOutside[0]}`);
  await writeFile(path.join(EMBED_OUT, `${page.id}.html`), tool);
  if (imgs.length) console.log(`         ${String(imgs.length).padStart(2)} images  ${(imgBytes / 1024 / 1024).toFixed(1)} MB  -> sources/embedded/${page.id}-img/`);
  manifest.embedded[page.id] = { url, bytes: tool.length, images: imgs.length, sha256: createHash('sha256').update(tool).digest('hex') };
  console.log(`decoded ${page.id.padEnd(16)} ${(tool.length / 1024).toFixed(0)} KB  ${url}`);
}

// ---------- tools written in this repository ----------
// The app bundles standalone/<file>, and the website carries a pasted copy. Compare the two, so an
// edit made only on the website is noticed. A differing website copy is saved next to the decoded
// tools as <id>.site.html for review; the app keeps using the repository file.
manifest.standalone = {};
for (const sa of STANDALONE) {
  const url = `https://${TOOLS.find(t => t.id === sa.id).links[0]}/`.replace('https://aliaraghimd.org', SITE);
  const review = path.join(EMBED_OUT, `${sa.id}.site.html`);
  await rm(review, { force: true });
  let status;
  try {
    const m = (await get(url)).match(/srcdoc\s*=\s*\w+\(\s*["']([A-Za-z0-9+/=]{1000,})["']\s*\)/);
    if (!m) status = 'no embedded tool found on the page';
    else {
      const live = Buffer.from(m[1], 'base64').toString('utf8');
      const same = live.replace(/\r\n/g, '\n').trim() === (await readFile(path.resolve(sa.file), 'utf8')).replace(/\r\n/g, '\n').trim();
      status = same ? 'same as website' : 'differs from website';
      if (!same) await writeFile(review, live);
    }
  } catch (e) { status = `could not check: ${e.message}`; }
  manifest.standalone[sa.id] = { url, status };
  console.log(`checked ${sa.id.padEnd(28)} ${status}`);
}

await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`\n${Object.keys(manifest.assets).length} assets saved. Now run: npm run build`);
