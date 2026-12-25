// Builds every tools/*.html into one offline page, standalone/icu-nursing-<slug>.html, plus icu-nursing-tools.json.
// Usage: node standalone/icu-nursing-src/build.mjs
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), outDir = path.dirname(here);
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
const css = read('kit/kit.css'), kit = read('kit/kit.js');
const font = fs.readFileSync(path.join(here, 'kit/vazirmatn.woff2')).toString('base64');
const RN = new Function('document', 'window', 'location', kit + ';return RN')(
  {getElementById: () => ({addEventListener() {}}), addEventListener() {}}, {addEventListener() {}}, {search: ''});
const attr = s => s.replace(/&(?![a-z#]+;)/g, '&amp;').replace(/"/g, '&quot;');
const P = '\\[\\[((?:(?!\\]\\]).)*?)\\|\\|((?:(?!\\]\\]).)*?)\\]\\]';
function expand(html, f) {
  html = html
    .replace(new RegExp(`<option([^>]*)>${P}</option>`, 'g'), (m, a, en, fa) => `<option${a} data-en="${attr(en)}" data-fa="${attr(fa)}">${en}</option>`)
    .replace(new RegExp(`placeholder="${P}"`, 'g'), (m, en, fa) => `placeholder="${attr(en)}" data-en="${attr(en)}" data-fa="${attr(fa)}"`);
  html = RN.h(html);
  if (/\[\[|\|\|/.test(html)) throw new Error(`${f}: a [[English||Farsi]] pair is not closed near "${html.slice(html.search(/\[\[|\|\|/), html.search(/\[\[|\|\|/) + 80)}"`);
  return html;
}
const list = [];
for (const f of fs.readdirSync(path.join(here, 'tools')).filter(f => f.endsWith('.html')).sort()) {
  const src = read('tools/' + f), m = /^<!--meta\s*([\s\S]*?)-->/.exec(src), meta = JSON.parse(m[1]);
  const cut = src.lastIndexOf('<script>'), body = src.slice(m[0].length, cut), script = src.slice(cut);
  const pair = a => `[[${a[0]}||${a[1]}]]`;
  const tabs = [...body.matchAll(/<section id="view-([\w-]+)" data-tab="([^"]*)"/g)];
  const why = body.search(/data-verdict/), verdictTab = tabs.filter(t => t.index < why).pop()[1];
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ICU RN: ${attr(meta.title[0])}</title>
<meta name="description" content="${attr('ICU RN POC Decision (English and Farsi): ' + meta.sub[0])}">
<!-- Built from standalone/icu-nursing-src/tools/${f}. Edit that file and run build.mjs. Font: Vazirmatn, SIL Open Font License 1.1. -->
<style>
@font-face{font-family:Vazirmatn;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${font}) format("woff2")}
${css}</style>
</head>
<body>
<div id="rn" lang="en" dir="ltr">
` + expand(`<p class="kicker">[[POC DECISION · ICU RN · UPDATED ${meta.updated[0]}||POC DECISION · ICU RN · به‌روزرسانی ${meta.updated[1]}]]</p>
<div class="safety">[[<strong>Safety first:</strong> Educational decision support for registered nurses caring for critically ill adults. It does not replace your assessment, your unit's policies, your scope of practice or a physician's orders. <strong>If you are worried, call, whatever this tool shows.</strong> No pulse or not breathing normally: start CPR and call a code. Nothing you enter is stored or sent.||<strong>اول ایمنی:</strong> این ابزار آموزشی برای کمک به تصمیم‌گیری پرستاران بزرگسالان بدحال است و جای ارزیابی شما، مقررات بخش، حدود اختیارات حرفه‌ای یا دستور پزشک را نمی‌گیرد. <strong>اگر نگران بیمار هستید، تماس بگیرید؛ هر چه این ابزار نشان دهد.</strong> اگر بیمار نبض ندارد یا طبیعی نفس نمی‌کشد، CPR را شروع کنید و کد احیا اعلام کنید. اطلاعات واردشده ذخیره یا ارسال نمی‌شود.]]</div>
<div class="top"><div><h1>${pair(meta.title)}</h1><p>${pair(meta.sub)}</p></div>
<div class="hd"><span class="badge">[[Draft · pending clinical review||پیش‌نویس · در انتظار بازبینی بالینی]]</span>
<div class="lang" role="group" aria-label="Language"><button type="button" data-lang="en" aria-pressed="true">English</button><button type="button" data-lang="fa" lang="fa" aria-pressed="false">فارسی</button></div></div></div>
<div class="stick"><nav class="tabs" aria-label="Tool sections">
${tabs.map(t => `<a href="#view-${t[1]}" data-v="${t[1]}">${t[2]}</a>`).join('\n')}
</nav><button type="button" class="strip" id="rn-strip" data-v="${verdictTab}" aria-live="polite"></button></div>
<div class="main">${body.replace(/ data-tab="[^"]*"/g, '')}</div>
<div class="disc">[[<b>Disclaimer.</b> Educational tool. Thresholds are general adult values. Written orders and your hospital's policies come first. Scope of practice differs by state, country and employer. Do not enter patient names or record numbers.||<b>سلب مسئولیت.</b> این ابزار آموزشی است و مقادیر آن برای بزرگسالان و کلی است. دستور کتبی پزشک و مقررات بیمارستان اولویت دارد. حدود اختیارات پرستار در هر کشور، ایالت و مرکز متفاوت است. نام یا شماره پرونده بیمار را وارد نکنید.]]</div>
</div>
`, f) + `<script>
${kit}</script>
${script.trim()}
</body>
</html>
`;
  const file = `icu-nursing-${meta.slug}.html`;
  fs.writeFileSync(path.join(outDir, file), page);
  list.push({id: meta.id, order: meta.order, file, title: {en: meta.title[0], fa: meta.title[1]}, subtitle: {en: meta.sub[0], fa: meta.sub[1]}});
  console.log(file, Math.round(page.length / 1024) + ' KB');
}
list.sort((a, b) => a.order - b.order);
fs.writeFileSync(path.join(outDir, 'icu-nursing-tools.json'), JSON.stringify(list, null, 2) + '\n');
