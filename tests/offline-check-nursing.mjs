#!/usr/bin/env node
// The nursing app: opens every page of nursing/www on a phone-sized screen with the network blocked, in
// English and in Farsi, and fails on any outside request, script error, missing file, text left in the
// other language's direction, or a language choice that is not kept from page to page.
// Usage: node tests/offline-check-nursing.mjs [--shots dir]
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const WWW = path.resolve('nursing/www');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const server = http.createServer(async (req, res) => {
  const p = path.join(WWW, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(WWW)) { res.writeHead(403).end(); return; }
  try { const body = await readFile(p); res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const { tools, copyright, feedback } = JSON.parse((await readFile(path.join(WWW, 'app/tools.js'), 'utf8')).match(/window\.POCAPP = ([\s\S]*);/)[1]);

const at = process.argv.indexOf('--shots');
const shots = at > 0 ? process.argv[at + 1] : null;
if (shots) await mkdir(shots, { recursive: true });

const OPEN = { en: 'Open the tool menu', fa: 'باز کردن فهرست ابزارها' };
const MENU = { en: 'Tools', fa: 'ابزارها' };
let failed = 0;
const report = (name, problems) => {
  console.log(`${problems.length ? 'FAIL' : 'ok'}  ${name}`);
  for (const p of problems) console.log('    ' + p);
  if (problems.length) failed++;
};
const browser = await chromium.launch();

await Promise.all(['en', 'fa'].map(async lang => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'en-US' });
  const problems = [];
  await ctx.route('**/*', r => {
    if (r.request().url().startsWith(base)) return r.continue();
    problems.push(`network request blocked: ${r.request().url()}`);
    return r.abort();
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => problems.push(`script error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`console error: ${m.text()}`); });
  page.on('response', r => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });

  // Choose the language once, on the opening screen; every other page must follow.
  await page.goto(base + 'index.html');
  const terms = page.locator('dialog.accept');
  try {
    await terms.locator(`.home-langs [lang=${lang}]`).click({ timeout: 3000 });
    if (shots) await page.screenshot({ path: path.join(shots, `${lang}-disclaimer.png`) });
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    if (!await terms.isVisible()) problems.push('the disclaimer can be skipped');
    await terms.locator('.accept-ok').click();
    if (await terms.isVisible()) problems.push('the disclaimer stays open');
    await page.reload();
    if (await terms.isVisible()) problems.push('the disclaimer comes back after it was accepted');
  } catch (e) { problems.push(e.message.split('\n')[0]); }
  report(`${lang}  disclaimer on first opening`, problems.splice(0));

  for (const [id, rel, tool] of [['home', 'index.html'], ['about', 'about.html'], ...tools.map(t => [t.id, `tools/${t.id}/index.html`, t])]) {
    try {
      if (tool) { // reach each tool the way a nurse does, by its name in the menu
        await page.goto(base + 'index.html');
        await page.locator('.home-open').click();
        await page.getByRole('dialog', { name: MENU[lang] }).getByRole('link', { name: tool.title[lang] }).click();
        await page.waitForURL(`**/${rel}`, { timeout: 5000 });
      } else await page.goto(base + rel);
      await page.evaluate(() => document.fonts.ready);
      const info = await page.evaluate(() => {
        const r = document.getElementById('rn') || document.documentElement;
        const seen = document.body.innerText;
        return { lang: r.lang, dir: getComputedStyle(r).direction, persian: (seen.match(/[\u0600-\u06FF]/g) || []).length, latin: (seen.match(/[A-Za-z]/g) || []).length,
          wide: document.documentElement.scrollWidth - innerWidth, fonts: [...document.fonts].filter(f => f.status === 'error').map(f => f.family),
          pics: [...document.images].filter(i => !i.naturalWidth).map(i => i.src), left: /\[\[|\]\]|\{\{|\}\}/.test(seen), provider: /\bprovider/i.test(seen), draft: /\bdraft\b|pending clinical review|پیش‌نویس|در انتظار بازبینی بالینی/i.test(document.body.textContent) };
      });
      if (info.lang !== lang || info.dir !== (lang === 'fa' ? 'rtl' : 'ltr')) problems.push(`page is ${info.lang}/${info.dir}, not ${lang}`);
      if (lang === 'fa' ? info.persian < info.latin : info.persian > 60) problems.push(`language looks mixed (${info.persian} Persian and ${info.latin} Latin letters)`);
      if (info.wide > 1) problems.push(`page is ${info.wide}px wider than the phone screen`);
      if (info.fonts.length) problems.push(`fonts failed: ${info.fonts}`);
      if (info.pics.length) problems.push(`pictures failed: ${info.pics}`);
      if (info.left) problems.push('unfinished template text on the page');
      if (info.draft) problems.push('still says it is a draft');
      if (id === 'home') {
        const url = 'https://aliaraghimd.org/poc-decision/icu-rn-poc-decision/';
        if (!await page.locator(`.desktop a[href="${url}"]`).isVisible()) problems.push('the desktop version notice is missing');
        const mail = await page.locator('.desktop-mail').getAttribute('href');
        if (!decodeURIComponent(mail).endsWith('body=' + url)) problems.push('the email with the desktop address is wrong');
      }
      if (info.provider) problems.push('says "provider"; Ali asked for "physician"');
      if (shots) await page.screenshot({ path: path.join(shots, `${lang}-${id}.png`) });

      await page.getByRole('button', { name: OPEN[lang] }).click({ timeout: 3000 });
      const menu = page.getByRole('dialog', { name: MENU[lang] });
      for (const t of tools) if (await menu.getByRole('link', { name: t.title[lang] }).count() !== 1) problems.push(`menu: "${t.title[lang]}" missing`);
      if (await menu.locator('a[aria-current]').count() !== 1) problems.push('menu: current page not marked');
      if (!(await menu.innerText()).includes(copyright[lang])) problems.push('menu: copyright line missing');
      if (await menu.locator(`a[href="${feedback}"]`).count() !== 1) problems.push('menu: feedback link missing');
      if (shots && ['home', tools[0].id].includes(id)) { await page.waitForTimeout(300); await page.screenshot({ path: path.join(shots, `${lang}-${id}-menu.png`) }); }
      await page.touchscreen.tap(lang === 'fa' ? 10 : 380, 500); // the dimmed page beside the menu
      await menu.waitFor({ state: 'hidden', timeout: 2000 });
    } catch (e) { problems.push(e.message.split('\n')[0]); }
    report(`${lang}  ${id}`, problems.splice(0));
  }

  // Changing the language from the menu inside a tool changes the tool too and keeps what was typed.
  const other = lang === 'en' ? 'fa' : 'en';
  try {
    await page.goto(`${base}tools/${tools[0].id}/index.html`);
    const box = page.locator('#rn input[type=text]:visible').first();
    await box.fill('37');
    await page.getByRole('button', { name: OPEN[lang] }).click();
    await page.getByRole('dialog').locator(`[data-pocapp-lang=${other}]`).click();
    if (await page.locator('#rn').getAttribute('lang') !== other) problems.push('the tool did not change language');
    if (await box.inputValue() !== '37') problems.push('typed value was lost');
    await page.getByRole('dialog').locator('.close').click();
    await page.locator(`#rn [data-lang=${lang}]`).first().click(); // the tool's own switch changes the app back
    if (await page.locator('.pocapp-bar').getAttribute('lang') !== lang) problems.push('the top bar did not follow the tool');
  } catch (e) { problems.push(e.message.split('\n')[0]); }
  report(`${lang} to ${other} and back inside a tool`, problems.splice(0));
  await ctx.close();
}));

// A phone set to Farsi starts in Farsi.
{
  const ctx = await browser.newContext({ locale: 'fa-IR' });
  const page = await ctx.newPage();
  await page.goto(`${base}tools/${tools[0].id}/index.html`);
  report('a phone set to Farsi starts in Farsi', await page.locator('#rn').getAttribute('lang') === 'fa' ? [] : ['started in English']);
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
