#!/usr/bin/env node
// Worked cases for the ICU tools written for the app (07+). Each case fills the form like a
// clinician would and checks the numbers against a hand calculation. Run after `npm run build`.
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const url = id => 'file://' + path.resolve('www/tools', id, 'index.html');
const browser = await chromium.launch();
let failed = 0;
async function tool(id, fn) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(url(id));
  const text = async sel => (await page.locator(sel).innerText()).replace(/\s+/g, ' ');
  const expect = async (name, sel, ...needles) => {
    const t = await text(sel);
    const miss = needles.filter(n => !(n instanceof RegExp ? n.test(t) : t.includes(n)));
    console.log(`${miss.length ? 'FAIL' : 'ok  '} ${id} · ${name}`);
    if (miss.length) { failed++; console.log(`     missing ${miss.join(' | ')}\n     got: ${t.slice(0, 400)}`); }
  };
  const tab = v => page.click(`.ctabs button[data-v=${v}]`);
  await fn({ page, expect, tab, fill: (s, v) => page.fill(s, String(v)), pick: (s, v) => page.selectOption(s, String(v)), check: s => page.check(s) });
  if (errs.length) { failed++; console.log(`FAIL ${id} · script errors: ${errs.join('; ')}`); }
  await page.close();
}

await tool('07-pocus-shock', async ({ expect, tab, fill, pick, check, page }) => {
  await pick('#lv', 'severe'); await fill('#ivc', 2.5); await pick('#ivcc', 'lt50'); await check('[data-f=blines]');
  await expect('cardiogenic pattern', '#rushOut', /^Cardiogenic/);
  await page.click('#reset'); await check('[data-f=eff]'); await check('[data-f=tamp]');
  await expect('tamponade alarm', '#rushOut', 'Cardiac tamponade physiology', 'Obstructive');
  await tab('vexus'); await fill('#vivc', 2.4); await pick('#hv', 2); await fill('#pvmax', 20); await fill('#pvmin', 8); await pick('#irv', 1);
  await expect('VExUS grade 3 (hepatic + portal severe)', '#vexOut', 'Grade 3', 'pulsatility 60%');
  await tab('vti'); await fill('#lvotd', 2); await fill('#vti0', 15); await fill('#hr', 100); await fill('#vti1', 17);
  await expect('SV 47 mL, CO 4.7, ΔVTI +13%', '#vtiOut', 'Stroke volume 47 mL', 'Cardiac output 4.7 L/min', 'ΔVTI +13%', 'fluid responsive');
  await tab('blue'); await pick('#bprof', 'A'); await check('#bdvt');
  await expect('BLUE A-profile + DVT = PE', '#blueOut', 'Pulmonary embolism');
});

await tool('08-resuscitation', async ({ expect, tab, fill, pick, check }) => {
  await fill('#ppmax', 60); await fill('#ppmin', 45);
  await expect('PPV 28.6%', '#fluidOut', 'PPV 28.6%', 'Likely fluid responsive');
  await fill('#plr0', 4.0); await fill('#plr1', 4.32);
  await expect('PLR +8% not responsive', '#fluidOut', 'PLR: +8%', 'not fluid responsive');
  await tab('press'); await fill('#map', 58); await fill('#ne', 0.3); await fill('#vaso', 0.03);
  await expect('NEE 0.38 and add epinephrine', '#pressOut', 'NEE 0.38', 'add epinephrine');
  await tab('mtp'); await fill('#mhr', 130); await fill('#msbp', 85); await check('#abc_pen');
  await expect('SI 1.53, ABC 3, activate', '#mtpOut', 'Shock index 1.53', 'ABC score 3 / 4', 'Activate the massive transfusion protocol');
});

await tool('09-ventilation', async ({ expect, tab, fill, pick }) => {
  await fill('#ht', 175); await fill('#vt', 500); await fill('#pplat', 32); await fill('#peep', 10); await fill('#fio2', 60);
  await expect('PBW 70.6, VT 423, DP 22', '#lpvOut', 'PBW 70.6 kg', 'VT 6 mL/kg 423 mL', 'Driving pressure 22', 'Plateau > 30');
  await tab('ox'); await fill('#opao2', 80); await fill('#ofio2', 60); await fill('#opeep', 10);
  await expect('P/F 133 moderate ARDS + prone', '#oxOut', 'P/F 133', 'Moderate ARDS', 'prone');
  await tab('ext'); await fill('#srr', 30); await fill('#svt', 250);
  await expect('RSBI 120', '#extOut', 'RSBI 120', '≥ 105');
});

await tool('10-icu-scores', async ({ expect, tab, fill, pick, check }) => {
  await pick('#g_e', 3); await pick('#g_v', 4); await pick('#g_m', 6);
  await expect('GCS 13', '#gcsOut', 'GCS 13', 'Mild');
  await tab('sofa'); await fill('#s_pf', 150); await check('#s_resp'); await fill('#s_plt', 80); await fill('#s_bili', 2.5);
  await fill('#s_ne', 0.2); await fill('#s_cr', 2.5);
  await expect('SOFA 14 (3+2+2+4+1+2)', '#sofaOut', 'SOFA 14', 'meets Sepsis-3');
  await tab('apache');
  for (const [k, v] of [['ap_t', 39.5], ['ap_map', 60], ['ap_hr', 120], ['ap_rr', 30], ['ap_fio2', 30], ['ap_pao2', 65], ['ap_ph', 7.30], ['ap_na', 140], ['ap_k', 4], ['ap_cr', 2.5], ['ap_hct', 35], ['ap_wbc', 18], ['ap_age', 70]]) await fill('#' + k, v);
  // 3+2+2+1 +1(PaO2) +2(pH) +3(Cr) +1(WBC) +2(GCS 13) +5(age) = 22
  await expect('APACHE II 22', '#apOut', 'APACHE II 22');
});

await tool('11-drug-dosing', async ({ expect, tab, fill, pick, page }) => {
  await fill('#wt', 80); await fill('#dose', 0.1);
  await expect('NE 0.1 mcg/kg/min at 80 kg = 30 mL/h', '#infOut', '30.0 mL/h', '16.0 mcg/mL');
  await pick('#drug', 9); await fill('#rate', 20); // dexmedetomidine 4 mcg/mL, 20 mL/h, 80 kg = 1 mcg/kg/h
  await expect('dex 20 mL/h = 1 mcg/kg/h', '#infOut', '= 1 mcg/kg/h');
  await tab('renal'); await fill('#rage', 70); await fill('#rwt', 80); await fill('#rht', 175); await fill('#rcr', 1.5);
  await expect('CrCl 46, cefepime 2 g q12h', '#renalOut', 'CrCl 46', '2 g every 12 h');
});

await tool('12-labs', async ({ expect, tab, fill, pick, check }) => {
  await fill('#ph', 7.10); await fill('#pco2', 20); await fill('#hco3', 6); await fill('#na', 135); await fill('#cl', 100); await fill('#alb', 4);
  await expect('DKA-like: HAGMA + resp acidosis, AG 29, delta 0.94', '#abgOut', 'Primary metabolic acidosis', 'plus respiratory acidosis', 'Anion gap 29.0', 'Delta ratio (ΔAG/ΔHCO₃⁻) 0.94', 'High anion gap metabolic acidosis');
  await tab('na'); await fill('#sna', 118); await fill('#swt', 70); await pick('#stbw', '0.5');
  await expect('3% saline 547 mL / 24 h', '#naOut', 'Δ Na⁺ per 1 L +11.0', 'about 547 mL over 24 h');
  await fill('#sna', 160); await pick('#sinf', '0');
  await expect('free water deficit 5.0 L, D5W 2250 mL', '#naOut', 'Free water deficit ≈ 5.0 L', 'about 2250 mL over 24 h');
});

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll tool logic checks passed');
process.exit(failed ? 1 : 0);
