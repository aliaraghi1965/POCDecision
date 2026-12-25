#!/usr/bin/env node
// Opens every page in www/ in a phone-sized browser with all network access blocked except the
// bundled files, and fails on any blocked request, missing file, script error or unloaded font.
// Usage: node tests/offline-check.mjs [--shots dir]
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { TOOLS } from '../scripts/tools.config.mjs';

const WWW = path.resolve('www');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer(async (req, res) => {
  const p = path.join(WWW, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(WWW)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }).end(await readFile(p)); }
  catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

const shotsIdx = process.argv.indexOf('--shots');
const shots = shotsIdx > 0 ? process.argv[shotsIdx + 1] : null;
if (shots) await mkdir(shots, { recursive: true });

// Every page has the menu button; the menu lists every tool, marks the current page, covers the
// page and closes again.
async function checkMenu(page, id) {
  const out = [];
  try {
    await page.getByRole('button', { name: 'Open the tool menu' }).click({ timeout: 3000 });
    const menu = page.getByRole('dialog', { name: 'Tools' });
    await menu.waitFor({ timeout: 2000 });
    for (const t of TOOLS) if (await menu.getByRole('link', { name: t.title }).count() !== 1) out.push(`menu: "${t.title}" missing`);
    if (await menu.locator('a[aria-current]').count() !== 1) out.push('menu: current page not marked');
    if (!(await menu.innerText()).includes('Developed by Ali Araghi, MD')) out.push('menu: copyright line missing');
    if (shots && (id === 'home' || id === '02-pe')) { await page.waitForTimeout(300); await page.screenshot({ path: path.join(shots, `${id}-menu.png`) }); }
    await page.touchscreen.tap(380, 500); // the dimmed page beside the menu
    await menu.waitFor({ state: 'hidden', timeout: 2000 });
  } catch (e) { out.push(`menu: ${e.message.split('\n')[0]}`); }
  return out;
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const pages = [['home', 'index.html'], ['about', 'about.html'], ...TOOLS.map(t => [t.id, `tools/${t.id}/index.html`])];
let failed = 0;

for (const [id, rel] of pages) {
  const page = await ctx.newPage();
  const problems = [];
  await page.route('**/*', r => {
    if (r.request().url().startsWith(base)) return r.continue();
    problems.push(`network request blocked: ${r.request().url()}`);
    return r.abort();
  });
  page.on('pageerror', e => problems.push(`script error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`console error: ${m.text()}`); });
  page.on('response', r => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.goto(base + rel, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const info = await page.evaluate(() => ({
    placeholder: /Not synced yet/.test(document.body.innerText) || document.documentElement.hasAttribute('data-poc-about') && !document.querySelector('style'),
    textLen: document.body.innerText.length,
    badFonts: [...document.fonts].filter(f => f.status === 'error').map(f => f.family),
    badImages: [...document.images].filter(i => i.complete && !i.naturalWidth && i.getAttribute('src')).map(i => i.src),
    hScroll: document.documentElement.scrollWidth > innerWidth + 1,
  }));
  if (info.badFonts.length) problems.push(`fonts failed: ${info.badFonts.join(', ')}`);
  if (info.textLen < 200 && !info.placeholder) problems.push(`page looks empty (${info.textLen} chars)`);
  if (id === 'home' && info.badImages.length) problems.push(`picture did not load: ${info.badImages.join(', ')}`);
  problems.push(...await checkMenu(page, id));
  if (shots) await page.screenshot({ path: path.join(shots, `${id}.png`), fullPage: false });
  const status = problems.length ? 'FAIL' : info.placeholder ? 'SKIP (not synced)' : 'ok';
  console.log(`${status.padEnd(18)} ${id}  ${info.textLen} chars${info.hScroll ? '  [wider than phone screen]' : ''}`);
  for (const p of problems) console.log('    ' + p);
  if (problems.length) failed++;
  await page.close();
}

// From the opening screen, tapping each name in the menu must open that tool.
{
  const page = await ctx.newPage();
  for (const t of TOOLS) {
    await page.goto(base + 'index.html');
    await page.getByRole('button', { name: 'Choose a tool' }).click();
    await page.getByRole('dialog').getByRole('link', { name: t.title }).click();
    const ok = await page.waitForURL(`**/tools/${t.id}/index.html`, { timeout: 5000 }).then(() => true, () => false);
    if (!ok) { failed++; console.log(`FAIL               menu: "${t.title}" did not open ${t.id}`); }
  }
  console.log('checked            menu opens each tool from the opening screen');
  await page.close();
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
