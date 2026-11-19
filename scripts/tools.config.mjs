// Single source of truth for which tools ship in the app and where they come from.
// App name shown on the home screen, under the app icon and in the back bar (Ali, 2026-11-19).
export const APP_NAME = 'ICU POC Decision';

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

// Every tool in home-page order, with the link(s) the website uses for it.
export const TOOLS = [
  { id: '01-antibiotics', n: '01', title: 'Empirical Antibiotic Therapy', links: ['claude.ai/artifact/8HaAPj3iMwuN6cBxVwbcp2'] },
  { id: '02-pe', n: '02', title: 'Pulmonary Embolism Console', links: ['claude.ai/artifact/VUhWDKDrG5aknNF4fQdmmb'] },
  { id: '03-peep', n: '03', title: 'PEEP Optimization in Obese Patients with ARDS', links: ['aliaraghimd.org/poc-peep-optimization-obese-ards'] },
  { id: '04-copd', n: '04', title: 'COPD: Stable Disease, Exacerbations, Oxygen & NIV', links: ['aliaraghimd.org/poc-copd-gold-2026'] },
  { id: '05-asthma', n: '05', title: 'Asthma: Diagnosis, Outpatient, Acute Care & Biologics', links: ['aliaraghimd.org/poc-asthma-gina-2026'] },
  { id: '06-end-of-life', n: '06', title: 'End-of-Life Decisions & Decision-Making Capacity', links: ['aliaraghimd.org/poc-end-of-life-capacity'] },
];

// New ICU tools written for the app (not on the website yet). Source HTML is in sources/new-tools/.
// status 'draft' shows a "pending clinical review" label on the home screen until Ali signs off.
export const NEW_TOOLS = [
  { id: '07-pocus-shock', n: '07', status: 'draft', title: 'POCUS Shock Assessment',
    blurb: 'RUSH exam (pump, tank, pipes) to rank hypovolemic, cardiogenic, obstructive and distributive shock, with VExUS congestion grading, LVOT VTI stroke volume and fluid responsiveness, and the BLUE and FALLS lung protocols.' },
  { id: '08-resuscitation', n: '08', status: 'draft', title: 'Resuscitation',
    blurb: 'Fluid responsiveness (pulse pressure variation, passive leg raise, end-expiratory occlusion), vasopressor choice with norepinephrine-equivalent dose and escalation, and the massive transfusion trigger.' },
  { id: '09-ventilation', n: '09', status: 'draft', title: 'Mechanical Ventilation',
    blurb: 'ARDSnet tidal volume and PEEP/FiO2 tables, plateau and driving pressure, P/F and S/F with ARDS severity, and extubation readiness.' },
  { id: '10-icu-scores', n: '10', status: 'draft', title: 'ICU Severity Scores',
    blurb: 'GCS, qSOFA, SOFA and APACHE II.' },
  { id: '11-drug-dosing', n: '11', status: 'draft', title: 'ICU Drug Dosing',
    blurb: 'Weight-based infusion calculator for vasopressors, inotropes and sedation, and creatinine clearance with renal dose adjustment for common ICU drugs.' },
  { id: '12-labs', n: '12', status: 'draft', title: 'ABG Interpreter & Sodium Planner',
    blurb: 'Stepwise acid–base analysis with anion gap, Winter\'s formula and delta ratio, and a hyponatremia and hypernatremia correction planner with safe limits.' },
];

// Home-page sentences that only make sense on the website. Each is replaced (or removed
// when the replacement is '') so the app does not tell people to sign in to Claude.ai.
export const HOME_TEXT_EDITS = [
  [/Tools 01 and 02 open in Claude\.ai and may require a free sign-in\.\s*Tools 03 to 06 run directly on this website without a Claude\.ai account\./, 'All tools run on this device and work offline.'],
  [/Using this tool may require signing in to Claude\.ai\.\s*Sign-up is free\./, ''],
  [/\s*No Claude\.ai sign-in required\./, ''],
  // The page title "POC Decision" becomes APP_NAME (see build-www.mjs).
];
