// Single source of truth for which tools ship in the app and where they come from.
// App name shown on the home screen, under the app icon and in the back bar (Ali, 2026-11-19).
export const APP_NAME = 'ICU POC Decision';
// Shown at the bottom of the opening screen and of the sidebar menu (Ali, 2026-12-25).
export const COPYRIGHT = '© 2026 Developed by Ali Araghi, MD';

export const SITE = process.env.POC_SITE || 'https://aliaraghimd.org';

// Pages pulled from the website by `npm run sync`. "home" is the POC Decision page itself.
export const SITE_PAGES = [
  { id: 'home', path: '/poc-decision/' },
  { id: '03-peep', path: '/poc-peep-optimization-obese-ards/' },
  { id: '04-copd', path: '/poc-copd-gold-2026/' },
  { id: '05-asthma', path: '/poc-asthma-gina-2026/' },
  { id: '06-end-of-life', path: '/poc-end-of-life-capacity/' },
];

// Tools published as Claude artifacts. Their HTML is snapshotted in sources/artifacts/.
// To update one, replace the file with the artifact's current HTML.
export const ARTIFACTS = [
  { id: '01-antibiotics', url: 'https://claude.ai/artifact/8HaAPj3iMwuN6cBxVwbcp2' },
  { id: '02-pe', url: 'https://claude.ai/artifact/VUhWDKDrG5aknNF4fQdmmb' },
];

// Tools written in this repository as one self-contained HTML file (inline CSS and JS, no outside
// requests). The same file is pasted into a Custom HTML block on the website, so the app and the
// site ship identical logic. See standalone/README.md.
export const STANDALONE = [
  { id: '08-polysubstance', file: 'standalone/polysubstance-intoxication-icu.html' },
  { id: '09-cardiometabolic', file: 'standalone/cardiometabolic-syndrome.html' },
  { id: '10-critical-care-cardiology', file: 'standalone/critical-care-cardiology-console.html' },
  { id: '11-interstitial-lung-disease', file: 'standalone/interstitial-lung-disease.html' },
  { id: '12-icu-psychiatry', file: 'standalone/icu-psychiatry-psychotropics.html' },
  { id: '13-niv-bipap', file: 'standalone/niv-bipap-setup.html' },
];

// Website pages that embed a whole self-contained tool as one base64 string inside a Custom HTML
// block. `npm run sync` decodes that string into sources/embedded/<id>.html, so the app bundles the
// tool itself rather than the page around it, and it works offline like any other bundled tool.
export const EMBED_PAGES = [
  { id: '07-ards-mimics', path: '/poc-ards-mimics/' },
];

// Every tool in home-page order, with the link(s) the website uses for it.
export const TOOLS = [
  { id: '01-antibiotics', n: '01', title: 'Empirical Antibiotic Therapy', links: ['claude.ai/artifact/8HaAPj3iMwuN6cBxVwbcp2'] },
  { id: '02-pe', n: '02', title: 'Pulmonary Embolism Console', links: ['claude.ai/artifact/VUhWDKDrG5aknNF4fQdmmb'] },
  { id: '03-peep', n: '03', title: 'PEEP Optimization in Obese Patients with ARDS', links: ['aliaraghimd.org/poc-peep-optimization-obese-ards'] },
  { id: '04-copd', n: '04', title: 'COPD: Stable Disease, Exacerbations, Oxygen & NIV', links: ['aliaraghimd.org/poc-copd-gold-2026'] },
  { id: '05-asthma', n: '05', title: 'Asthma: Diagnosis, Outpatient, Acute Care & Biologics', links: ['aliaraghimd.org/poc-asthma-gina-2026'] },
  { id: '06-end-of-life', n: '06', title: 'End-of-Life Decisions & Decision-Making Capacity', links: ['aliaraghimd.org/poc-end-of-life-capacity'] },
  { id: '07-ards-mimics', n: '07', title: 'ARDS & Its Mimics', links: ['aliaraghimd.org/poc-ards-mimics'] },
  { id: '08-polysubstance', n: '08', title: 'Polysubstance Intoxication & Withdrawal in the ICU', links: ['aliaraghimd.org/poc-polysubstance-icu'] },
  { id: '09-cardiometabolic', n: '09', title: 'Cardiometabolic Syndrome', links: ['aliaraghimd.org/poc-cardiometabolic-syndrome'],
    blurb: 'Hypertension and resistant hypertension, dyslipidemia, diabetes and obesity: definitions, pathophysiology, diagnosis and guideline-based management, with 26 calculators including PREVENT and the Body Roundness Index.' },
  { id: '10-critical-care-cardiology', n: '10', title: 'Critical Care Cardiology Console', links: ['aliaraghimd.org/poc-critical-care-cardiology'],
    blurb: 'Cardiogenic shock, HFrEF, HFpEF, STEMI, NSTE-ACS, malignant arrhythmias, AF, IABP, LVAD/RVAD, Impella, VA-ECMO, tamponade, aortic dissection, hypertensive emergency, myocarditis and post-arrest care: clickable diagnostic flowcharts, ECG and IABP waveform illustrations, and 47 calculators.' },
  { id: '11-interstitial-lung-disease', n: '11', title: 'Interstitial Lung Disease Console', links: ['aliaraghimd.org/poc-interstitial-lung-disease'],
    blurb: 'IPF, progressive pulmonary fibrosis, NSIP, hypersensitivity pneumonitis, organizing pneumonia, sarcoidosis, CTD-ILD, smoking-related ILD, AIP and acute exacerbation, LIP, PPFE, LAM and PLCH, eosinophilic pneumonias, drug-induced ILD, pneumoconioses and PAP: definitions, HRCT, BAL and biopsy findings, treatment and prognosis, a BAL and CD4/CD8 interpretation flowchart, and 23 calculators.' },
  { id: '12-icu-psychiatry', n: '12', title: 'ICU Psychiatry & Psychotropic Console', links: ['aliaraghimd.org/poc-icu-psychiatry-psychotropics'],
    blurb: 'Psychotropic medication reconciliation with an ICU interaction checker, withdrawal and discontinuation syndromes, serotonin syndrome, NMS, anticholinergic toxicity, lithium and tricyclic poisoning, the suicide attempt pathway, agitation and delirium, depression, bipolar disorder, schizophrenia, anxiety, catatonia and eating disorders, safe restarting at transfer, and 19 scores and calculators.' },
  { id: '13-niv-bipap', n: '13', title: 'NIV & BiPAP Setup Console', links: ['aliaraghimd.org/poc-niv-bipap-setup'],
    blurb: 'Noninvasive ventilation at the bedside: starting settings by disease, a breath simulator for physiology and mechanics, acute and chronic indications, acute hypercapnic respiratory failure, obesity hypoventilation, high-intensity BiPAP, home NIV settings with US Medicare criteria, troubleshooting, and 15 calculators.' },
];

// Home-page sentences that only make sense on the website. Each is replaced (or removed
// when the replacement is '') so the app does not tell people to sign in to Claude.ai.
export const HOME_TEXT_EDITS = [
  [/Tools 01 and 02 open in Claude\.ai and may require a free sign-in\.\s*Tools 03 to \d\d run directly on this website without a Claude\.ai account\./, 'All tools run on this device and work offline.'],
  [/Using this tool may require signing in to Claude\.ai\.\s*Sign-up is free\./, ''],
  [/\s*No Claude\.ai sign-in required\./, ''],
  // The page title "POC Decision" becomes APP_NAME (see build-www.mjs).
];
