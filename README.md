# ICU POC Decision app

Offline Android and iOS app for the POC Decision tools published at
https://aliaraghimd.org/poc-decision/. Built with [Capacitor](https://capacitorjs.com): every tool
is bundled inside the app as the same HTML and JavaScript the website serves, so the apps work with
no connection and the clinical logic is exactly what is published.

## How the tools get into the app

| Tool | Published at | Snapshot in this repo |
| --- | --- | --- |
| Home screen | aliaraghimd.org/poc-decision/ | `sources/site/home.json` |
| 01 Empirical Antibiotic Therapy | Claude artifact | `sources/artifacts/01-antibiotics.html` |
| 02 Pulmonary Embolism Console | Claude artifact | `sources/artifacts/02-pe.html` |
| 03 PEEP Optimization (obese ARDS) | aliaraghimd.org/poc-peep-optimization-obese-ards/ | `sources/site/03-peep.json` |
| 04 COPD (GOLD 2026) | aliaraghimd.org/poc-copd-gold-2026/ | `sources/site/04-copd.json` |
| 05 Asthma (GINA 2026) | aliaraghimd.org/poc-asthma-gina-2026/ | `sources/site/05-asthma.json` |
| 06 End-of-Life & Capacity | aliaraghimd.org/poc-end-of-life-capacity/ | `sources/site/06-end-of-life.json` |
| 07 ARDS & Its Mimics | aliaraghimd.org/poc-ards-mimics/ | `sources/embedded/07-ards-mimics.html` |
| 08 Polysubstance Intoxication & Withdrawal in the ICU | aliaraghimd.org/poc-polysubstance-icu/ | `standalone/polysubstance-intoxication-icu.html` |

The build only adds what an app needs around the tools:

- the website theme's CSS and the Inter font, saved locally, so pages look as they do on the site;
- local copies of the Google Fonts the two artifact tools use;
- a small "‹ ICU POC Decision" back bar on each tool page, and Android back-button handling;
- links on the home page pointing at the bundled tools, and the "may require a Claude.ai sign-in"
  sentences replaced with "All tools run on this device and work offline";
- reference links (PubMed, DOI, articles) open in the phone's browser when online.

## Updating a tool

Tools 07 and 08 are single self-contained HTML files (inline CSS and JS, no outside requests), so the
app bundles the file itself rather than the website page around it. Tool 08's file lives in this
repository under `standalone/`; tool 07 is published only on the website, where the page carries the
whole tool as one base64 string, and `npm run sync` decodes it into `sources/embedded/`.

- **Website tools (home, 03–07):** run the *Sync tools from the website* workflow in GitHub Actions
  (it also runs every Monday). It opens a pull request with the new snapshot. Review and merge it.
  Locally: `npm run sync`.
- **Artifact tools (01–02):** replace the file in `sources/artifacts/` with the artifact's current HTML.
- **Repository tools (08):** edit the file in `standalone/`, then paste the same file into the
  website page's Custom HTML block so the app and the site stay identical.

Then ship a new app version.

## Commands

```
npm ci
npm run sync        # pull website pages (needs internet)
npm run build       # build www/ from the snapshots (offline)
npm test            # open every page with the network blocked; fails on any outside request or error
npm run cap:sync    # build + copy into the android/ and ios/ projects
```

GitHub Actions builds an Android debug APK and an iOS simulator build on every push
(`.github/workflows/ci.yml`). iOS builds need macOS, which the GitHub runner provides.

## Trying the Android test app

1. Open the latest *Build apps* run under the repository's **Actions** tab.
2. Under **Artifacts**, download **ICU-POC-Decision-Android-test** and unzip it.
3. Copy `ICU-POC-Decision-test.apk` to the phone (or download it there) and open it. Android asks once
   to allow installs from that app (Files, Chrome or Drive); allow it, then tap **Install**.
