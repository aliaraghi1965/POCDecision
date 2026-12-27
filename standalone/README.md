# Standalone POC Decision pages

Self-contained HTML pages written for the POC Decision page of aliaraghimd.org. Each file is a
single document with inline CSS and JavaScript, no external requests and no storage, so it can be
pasted into a WordPress Custom HTML block (or served as-is) and works offline.

| File | Tool |
| --- | --- |
| `polysubstance-intoxication-icu.html` | Polysubstance Intoxication & Withdrawal in the ICU |
| `cardiometabolic-syndrome.html` | Cardiometabolic Syndrome (hypertension, dyslipidemia, diabetes, obesity) |
| `critical-care-cardiology-console.html` | Critical Care Cardiology Console (16 tabs: shock, heart failure, ACS, arrhythmias, mechanical support, emergencies) |

Everything is namespaced under one id per page (`#psu`, `#cms`, `#ccc`) so the site theme is not affected.

The PREVENT risk calculator in `cardiometabolic-syndrome.html` is transcribed from the AHA's own
`AHAprevent` R package (base model, 10- and 30-year CVD, ASCVD and heart failure) and reproduces
the worked example in Khan et al., Circulation 2024 (14.7% CVD, 9.2% ASCVD, 8.1% HF).

`critical-care-cardiology-console.html` is generated: each tab's content, flowchart and calculators live in
plain JavaScript objects, and the ECG strips and IABP/Impella waveforms are drawn as inline SVG at runtime
from small parametric generators (schematic teaching illustrations, not recordings).
