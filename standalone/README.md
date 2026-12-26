# Standalone POC Decision pages

Self-contained HTML pages written for the POC Decision page of aliaraghimd.org. Each file is a
single document with inline CSS and JavaScript, no external requests and no storage, so it can be
pasted into a WordPress Custom HTML block (or served as-is) and works offline.

| File | Tool |
| --- | --- |
| `polysubstance-intoxication-icu.html` | Polysubstance Intoxication & Withdrawal in the ICU |
| `cardiometabolic-syndrome.html` | Cardiometabolic Syndrome (hypertension, dyslipidemia, diabetes, obesity) |
| `critical-care-cardiology-console.html` | Critical Care Cardiology Console (16 tabs: shock, heart failure, ACS, arrhythmias, mechanical support, emergencies) |
| `interstitial-lung-disease.html` | Interstitial Lung Disease Console (approach, 16 diagnoses with CT and histology images, BAL interpretation, 23 calculators, references) |
| `icu-psychiatry-psychotropics.html` | ICU Psychiatry & Psychotropic Console (8 tabs: med reconciliation with an interaction checker, withdrawal, toxidromes, suicide attempt pathway, agitation and delirium, conditions, 19 scores and calculators, restart at transfer) |
| `niv-bipap-setup.html` | NIV & BiPAP Setup Console (10 tabs: bedside setup, physiology with a breath simulator, indications, acute hypercapnic failure, obesity and OHS, high-intensity NIV, home NIV, troubleshooting, 15 calculators, references) |

Everything is namespaced under one id per page (`#psu`, `#cms`, `#ccc`, `#ild`, `#psy`, `#niv`) so the site theme is not affected.

The PREVENT risk calculator in `cardiometabolic-syndrome.html` is transcribed from the AHA's own
`AHAprevent` R package (base model, 10- and 30-year CVD, ASCVD and heart failure) and reproduces
the worked example in Khan et al., Circulation 2024 (14.7% CVD, 9.2% ASCVD, 8.1% HF).

`critical-care-cardiology-console.html` is generated: each tab's content, flowchart and calculators live in
plain JavaScript objects, and the ECG strips and IABP/Impella waveforms are drawn as inline SVG at runtime
from small parametric generators (schematic teaching illustrations, not recordings).

`interstitial-lung-disease.html` follows the same pattern as the cardiology console. Each diagnosis tab is a plain
JavaScript object (definition, HRCT, BAL and biopsy, treatment, prognosis, calculators, reference keys into one shared
list). Real CT and histology images come from Wikimedia Commons under open licenses (CC BY-SA 2.0/3.0, CC BY 4.0,
public domain), plus six CTs Ali supplied from Radiopaedia.org (AEP, AIP, PPF, PLCH, PPFE x2; CC BY-NC-SA 3.0, so the tool must stay non-commercial; case authors and links pending). They are resized JPEGs embedded as base64 data URIs in one `IMGS` object (caption, author, license,
Commons file name), so the page stays offline; every image is credited under it and again in the References tab
("Image credits"). CC BY-SA requires that attribution to stay with the images. Tabs with no suitably licensed image (approach) show the written HRCT description only;
Ali asked for the schematic drawings to be removed (the unused SVG generator is still in the file).

Links from one standalone tool to another tool's website page (for example `icu-psychiatry-psychotropics.html` → the
polysubstance tool) use the site URL with `target="_top"`; the app build rewrites them to the bundled copy so they work offline.
