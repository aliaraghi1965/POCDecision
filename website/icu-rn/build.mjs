// Builds the WordPress markup for the "ICU RN POC Decision" page and its tool subpages.
//   node website/icu-rn/build.mjs [folder holding the tool HTML files, default standalone/]
// Output (committed, so it can be moved into WordPress from GitHub): website/icu-rn/dist/hub.html and dist/<slug>.html, each one wp:html block.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(process.argv[2] || path.join(here, '../../standalone'));
const dist = path.join(here, 'dist');
const BASE = '/poc-decision/icu-rn-poc-decision/';
const tools = JSON.parse(fs.readFileSync(path.join(here, 'tools.json'), 'utf8'));
// Titles come from the tools' own list once a tool is in it, so page, tool and app agree.
const plain = s => s.replace(/&amp;/g, "&");
const listFile = path.join(src, 'icu-nursing-tools.json');
const list = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : [];
tools.forEach((t, i) => {
  const m = list.find(x => x.order === i + 1);
  if (m) { t.file = m.file; t.en[0] = plain(m.title.en); t.fa[0] = plain(m.title.fa); }
});
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// WordPress turns a blank line inside some blocks into a paragraph, so none are emitted.
const block = html => `<!-- wp:html -->\n${html.replace(/\n\s*\n+/g, '\n').trim()}\n<!-- /wp:html -->\n`;

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const card = (t, i, lang) => {
  const [title, text] = t[lang];
  const n = lang === 'fa' ? (i + 1).toLocaleString('fa-IR', { minimumIntegerDigits: 2 }) : String(i + 1).padStart(2, '0');
  const body = `<span class="n">${n}</span><h3>${esc(title)}</h3><p>${esc(text)}</p>`;
  if (!t.ready) return `<div class="tool soon">${body}<span class="go">${lang === 'fa' ? 'در حال آماده‌سازی' : 'In preparation'}</span></div>`;
  return `<a class="tool" href="${BASE}${t.slug}/${lang === 'fa' ? '?lang=fa' : ''}">${body}<span class="go">${lang === 'fa' ? 'باز کردن ابزار ←' : 'Open tool →'}</span></a>`;
};
const hub = fs.readFileSync(path.join(here, 'hub.html'), 'utf8')
  .replace(/<!--CARDS:(en|fa)-->/g, (_, l) => tools.map((t, i) => card(t, i, l)).join('\n'));
fs.writeFileSync(path.join(dist, 'hub.html'), block(hub));

const shell = fs.readFileSync(path.join(here, 'tool-page.html'), 'utf8');
for (const t of tools.filter(t => t.ready)) {
  const html = fs.readFileSync(path.join(src, t.file));
  const out = shell.replaceAll('{{BASE}}', BASE).replaceAll('{{EN}}', () => esc(t.en[0])).replaceAll('{{FA}}', () => esc(t.fa[0]))
    .replace('{{B64}}', () => html.toString('base64'));
  fs.writeFileSync(path.join(dist, `${t.slug}.html`), block(out));
}
console.log(`hub + ${tools.filter(t => t.ready).length} of ${tools.length} tools -> ${dist}`);
fs.writeFileSync(path.join(dist, 'pages.json'), JSON.stringify(tools.filter(t => t.ready).map(t =>
  ({ slug: t.slug, title: `ICU RN: ${t.en[0]}`, excerpt: `For ICU nurses, in English and Farsi. ${t.en[1]}` })), null, 1) + '\n');
