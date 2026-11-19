#!/usr/bin/env node
// Opens every page in www/ in a phone-sized browser with all network access blocked except the
// bundled files, and fails on any blocked request, missing file, script error or unloaded font.
// Usage: node tests/offline-check.mjs [--shots dir]
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { TOOLS, NEW_TOOLS } from '../scripts/tools.config.mjs';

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

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const pages = [['home', 'index.html'], ...[...TOOLS, ...NEW_TOOLS].map(t => [t.id, `tools/${t.id}/index.html`])];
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
    placeholder: /Not synced yet/.test(document.body.innerText) || !!document.querySelector('[data-poc-home]') && document.title === 'POC Decision' && !document.querySelector('style'),
    textLen: document.body.innerText.length,
    badFonts: [...document.fonts].filter(f => f.status === 'error').map(f => f.family),
    hScroll: document.documentElement.scrollWidth > innerWidth + 1,
  }));
  if (info.badFonts.length) problems.push(`fonts failed: ${info.badFonts.join(', ')}`);
  if (info.textLen < 200 && !info.placeholder) problems.push(`page looks empty (${info.textLen} chars)`);
  if (shots) await page.screenshot({ path: path.join(shots, `${id}.png`), fullPage: false });
  const status = problems.length ? 'FAIL' : info.placeholder ? 'SKIP (not synced)' : 'ok';
  console.log(`${status.padEnd(18)} ${id}  ${info.textLen} chars${info.hScroll ? '  [wider than phone screen]' : ''}`);
  for (const p of problems) console.log('    ' + p);
  if (problems.length) failed++;
  await page.close();
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
