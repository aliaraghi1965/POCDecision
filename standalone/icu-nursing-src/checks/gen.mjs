// Tools 6 to 10 are written as data in checks/NN-id.js. This turns each into tools/NN-id.html for build.mjs.
// Usage: node standalone/icu-nursing-src/checks/gen.mjs && node standalone/icu-nursing-src/build.mjs
//
// CK.tool({ slug, title, sub, safety, intro, green, checks, groups, tabs, asks, review, refs, cases, prep, evaluate })
//   card    {h, c: colour class, b: html, f: fields, ticks: [id, text], hint, run(v, on, tool) -> {l, h}, when}
//   field   {id, l: label, r: [min, max], d: default, o: [[value, text]], y: "time", q: leave out of the call script}
//   groups  {k, n: name, f: [[id, 3 rapid response | 2 call physician, text, ref]], d: steps ("@id id@text" = only if ticked), when}
//   evaluate(v, on, add(level, text, group), need(text))    cases  [name, {field: value}, [ticked ids]]
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const run = fs.readFileSync(path.join(here, 'run.js'), 'utf8');
const NAME = {3: ['t3', '[[Rapid response||واکنش سریع]]'], 2: ['t2', '[[Call physician||تماس با پزشک]]']};
const tick = (id, l, t, ref) => `<label class="chk"><input type="checkbox" id="f-${id}"><span>${t}${ref ? `&nbsp;<sup>${ref}</sup>` : ''}${l ? ` <span class="tag ${NAME[l][0]}">${NAME[l][1]}</span>` : ''}</span></label>`;
const when = w => w ? ` data-when="${w}"` : '';
const field = f => `<div class="fld"><label for="v-${f.id}">${f.l}</label>` + (f.o
  ? `<select id="v-${f.id}">${f.o.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select>`
  : f.y ? `<input id="v-${f.id}" type="time" dir="ltr">`
  : `<input id="v-${f.id}" type="text" inputmode="decimal" dir="ltr" autocomplete="off"${f.d === undefined ? '' : ` value="${f.d}" data-default="${f.d}"`}>`) + '</div>';
const card = (c, id) => `<div class="card ${c.c || ''}"${when(c.when)}><h2>${c.h}</h2>\n${c.b || ''}${c.f ? `<div class="row">${c.f.map(field).join('\n')}</div>` : ''}${(c.ticks || []).map(t => tick(t[0], 0, t[1], t[2])).join('\n')}${c.hint ? `<p class="hint">${c.hint}</p>` : ''}${c.run ? `<div class="out" id="${id}" aria-live="polite"></div>` : ''}</div>`;
for (const f of fs.readdirSync(here).filter(f => /^\d\d-.*\.js$/.test(f)).sort()) {
  const src = fs.readFileSync(path.join(here, f), 'utf8').replace(/ه‌ی(?=[\s<.,،؛:»)\]])/g, 'ه')
    .replace(/\]\]<sup>/g, ']]&nbsp;<sup>'); // keeps a reference number from reading as part of a value
  let t; new Function('CK', src)({tool: x => { t = x; }});
  const [, order, id] = /^(\d\d)-(.*)\.js$/.exec(f), both = s => /^\[\[([\s\S]*)\|\|([\s\S]*)\]\]$/.exec(s).slice(1);
  const meta = {id, order: +order, slug: t.slug, title: both(t.title), sub: both(t.sub), updated: ['DECEMBER 2026', 'دسامبر 2026']};
  const html = `<!--meta ${JSON.stringify(meta)} -->
<!-- Generated from checks/${f} by checks/gen.mjs. Edit that file. -->
<section id="view-check" data-tab="[[1 · Check||1 · بررسی]]">
<p class="intro">${t.intro} ${t.safety}</p>
<div class="btns" id="rn-cases"></div>
${t.checks.map((c, i) => card(c, 'o-c' + i)).join('\n')}
<p class="intro">[[Tick anything that is <b>new or getting worse</b>.||هر چه را <b>تازه است یا بدتر می‌شود</b> علامت بزنید.]]</p>
<div class="two">
${t.groups.filter(g => g.f.length).map(g => `<div class="card blue"${when(g.when)}><h2>${g.n}</h2>\n${g.f.map(x => tick(x[0], x[1], x[2], x[3])).join('\n')}</div>`).join('\n')}
</div>
<div class="card grn"><h2>[[Finish the check||پایان بررسی]]</h2>${tick('all', 0, '[[I checked every item above and ticked everything that applies.||همه موارد بالا را بررسی کردم و هر چه صدق می‌کند علامت زدم.]]')}</div>
<div class="btns"><button type="button" class="btn solid" data-v="decide">[[Next: decision||بعدی: تصمیم]]</button><button type="button" class="btn" data-clear>[[Clear everything||پاک کردن همه]]</button></div>
</section>
<section id="view-decide" data-tab="[[2 · Decision||2 · تصمیم]]" hidden>
<div data-verdict></div>
<div class="two">
<div class="card nav"><h2>[[Why||چرا]]</h2><div data-why></div></div>
<div class="card"><h2>[[Do now||اکنون انجام دهید]]</h2><div id="ck-do"></div></div>
</div>
<div class="card blue"><h2>[[Your call||متن تماس شما]]</h2>
<p class="hint">[[Fill in the brackets as you speak. Do not use the patient's name.||جاهای داخل کروشه را هنگام صحبت کامل کنید. نام بیمار را نگویید.]]</p>
<pre class="sbar" id="b-text" data-call></pre>
<div class="btns"><button type="button" class="btn solid" data-copy="b-text">[[Copy text||کپی متن]]</button><button type="button" class="btn" data-say>[[Show script in the other language||نمایش متن به زبان دیگر]]</button><span role="status" class="hint"></span></div>
<h3>[[Ask for what fits||موارد مناسب را درخواست کنید]]</h3><ul>${t.asks.map(a => `<li>${a}</li>`).join('')}</ul></div>
</section>
${(t.tabs || []).map(b => `<section id="view-${b.k}" data-tab="${b.t}" hidden>${b.intro ? `\n<p class="intro">${b.intro}</p>` : ''}\n${b.cards.map((c, i) => card(c, `o-${b.k}${i}`)).join('\n')}\n</section>`).join('\n')}
<section id="view-refs" data-tab="[[How it decides &amp; references||نحوه تصمیم‌گیری و منابع]]" hidden>
<div class="card nav"><h2>[[How the color is chosen||رنگ چگونه انتخاب می‌شود]]</h2>
<ul><li>[[<b>Red, rapid response:</b> at least one finding marked "Rapid response".||<b>قرمز، واکنش سریع:</b> دست‌کم یک یافته با برچسب «واکنش سریع».]]</li>
<li>[[<b>Yellow, call the physician:</b> at least one finding marked "Call physician" and none in red.||<b>زرد، تماس با پزشک:</b> دست‌کم یک یافته با برچسب «تماس با پزشک» و بدون مورد قرمز.]]</li>
<li>[[<b>Green, continue and reassess:</b> everything needed is entered, the last box is ticked and nothing was found.||<b>سبز، ادامه و ارزیابی مجدد:</b> همه موارد لازم وارد شده، کادر آخر علامت خورده و یافته‌ای وجود ندارد.]]</li></ul>
<p>[[A small number beside an item is its source below. Items without one follow common ICU practice.||عدد کوچک کنار هر مورد، شماره منبع آن در فهرست زیر است. موارد بدون شماره بر پایه روش رایج ICU هستند.]]</p></div>
<div class="card amb"><h2>[[For the reviewer: choices that need your judgment||برای بازبین: مواردی که به قضاوت شما نیاز دارد]]</h2>
<p>[[These are not taken word for word from a guideline. This box comes out once the tool is approved.||این موارد عیناً از راهنماها گرفته نشده‌اند. پس از تأیید ابزار، این کادر حذف می‌شود.]]</p>
<ul>${t.review.map(r => `<li>${r}</li>`).join('\n')}</ul></div>
<div class="card nav"><h2>[[References||منابع]]</h2><ol class="refs" dir="ltr" lang="en">${t.refs.map(r => `<li>${r}</li>`).join('\n')}</ol></div>
</section>
<script>
${run}
${src}</script>
`;
  fs.writeFileSync(path.join(here, '../tools', `${order}-${id}.html`), html);
}
