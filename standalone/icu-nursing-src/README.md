# ICU RN tools: shared bilingual kit

Edit `tools/NN-id.html`, then run `node standalone/icu-nursing-src/build.mjs`. It writes one offline page per tool,
`standalone/icu-nursing-<slug>.html`, and the menu list `standalone/icu-nursing-tools.json`. Never edit the built pages.

## A tool file
1. `<!--meta {json} -->`: id, order, slug, title [en, fa], sub [en, fa], updated [en, fa].
2. One `<section id="view-x" data-tab="[[English||فارسی]]">` per tab (all but the first `hidden`). The build makes the tabs,
   header, language switch, safety box and disclaimer. `<div class="btns" id="rn-cases"></div>` receives the practice buttons.
3. `<div data-verdict></div>`, `<div data-why></div>` and `<pre class="sbar" id="b-text" data-call></pre>` are filled by the kit.
4. A script ending in `RN.start({evaluate, render, facts, cases, loaded})`. `evaluate()` returns
   `{level, why:[{l,t}], todo:[], sub, note, title}`; level 3 rapid response, 2 call physician, 1 continue, 0 not finished, -1 not valid.
   `facts(e)` returns lines for the call script. `cases` are `[name, {inputId: value}]`.

Helpers: `RN.h` (pair to HTML), `RN.t` (pair to plain text), `RN.num(id,lo,hi)`, `RN.on`, `RN.val`, `RN.out(id,level,html)`,
`RN.flags(box,list)` and `RN.ticked(list)` for `[id, level, text, ref]`, `RN.steps(list, all)` (a step written
`@f-id f-id2@text` shows only when one of those boxes is ticked), `RN.row`, `RN.tag`. See `tools/01-escalation.html`.

## Rules
- Text once, as `[[English||فارسی]]`, in HTML, options, placeholders and script strings. Do not nest pairs or put `]]` inside one.
- Values, doses, units and scores use Latin digits in both languages, as monitors and pumps show. Persian digits typed in a field are converted.
  Farsi drug names carry the English generic name beside them. Write "under" or ≤, not a raw `<`.
- Say "physician" / "پزشک", never "provider". Anything needing an order says "per order or protocol".
- Number fields: `type="text" inputmode="decimal|numeric" dir="ltr"`. Every field needs an id.
- Green only when everything needed is entered and checked. List non-guideline choices in the "Limits chosen by judgment" box.

## Language
- Starts from `<html data-start-lang="fa">`, else `?lang=fa`, else localStorage `icurn-lang`, else English.
- A switch in the tool saves `icurn-lang`, fires `CustomEvent("icurn-lang",{detail:"fa"})` on `document` and, in a frame,
  posts `{type:"rn-lang",lang:"fa"}` to the parent. The tool obeys the same event and the same message. Typed values are kept.
- `lang` and `dir` are set on `#rn` only. Vazirmatn (OFL, `kit/vazirmatn-OFL.txt`) is embedded in each page.

## Tools 6 to 10
Sepsis, neuro, labs, prevention and devices are written as data in `checks/NN-id.js` and share one page script, `checks/run.js`.
Edit those, then run `node standalone/icu-nursing-src/checks/gen.mjs` before `build.mjs`. It writes `tools/06-*.html` to `tools/10-*.html`,
so do not edit those five by hand. The data format is described at the top of `checks/gen.mjs`.
## Shorthand the build expands
- `{{num field-id;; [[Label||برچسب]]}}` is a number field.
- `{{neg field-id;; label}}` is the same for values that can be negative (phone number pads have no minus sign).
- `{{sel field-id;; label;; value=[[Text||متن]];; value=[[Text||متن]]}}` is a dropdown that starts with an empty "Choose…".
- `<!--decide:3-->` is the standard decision tab (tab number 3): verdict, reasons, `<div id="b-now">` for your steps, and the call script.
