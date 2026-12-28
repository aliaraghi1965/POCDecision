# ICU POC Decision app

Offline Android and iOS app for the POC Decision tools published at
https://aliaraghimd.org/poc-decision/. Built with [Capacitor](https://capacitorjs.com): every tool
is bundled inside the app as the same HTML and JavaScript the website serves, so the apps work with
no connection and the clinical logic is exactly what is published.

## How the tools get into the app

| Tool | Published at | Snapshot in this repo |
| --- | --- | --- |
| Opening screen | app only | `sources/app/home.html`, `www/app/home.css`, `www/app/img/home.jpg` |
| About, disclaimer and guidance | aliaraghimd.org/poc-decision/ | `sources/site/home.json` |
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
- a top bar with a menu button on every page, opening a left sidebar that lists every tool (built from
  `TOOLS` in `scripts/tools.config.mjs`, so a new tool appears by itself), and Android back-button handling;
- links on the About page pointing at the bundled tools, and the "may require a Claude.ai sign-in"
  sentences replaced with "All tools run on this device and work offline";
- reference links (PubMed, DOI, articles) open in the phone's browser when online.

The opening-screen photo is [Clinicians in Intensive Care Unit](https://commons.wikimedia.org/wiki/File:Clinicians_in_Intensive_Care_Unit.jpg)
by Calleamanecer, CC BY-SA 3.0, resized. Its license requires the credit line on that screen to stay.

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

## The nursing app: ICU RN POC Decision

A second app for ICU nurses, in English and Farsi, that installs beside the first one (app ID
`org.aliaraghimd.icurnpocdecision`). `nursing/` holds only what differs:

| Part | Where |
| --- | --- |
| Name, version, languages, copyright line | `nursing/app.config.mjs` |
| Opening screen, About page, photo | `nursing/app/` |
| Icon and launch screen | `nursing/native/` |
| Tools and their order | `standalone/icu-nursing-*.html`, `standalone/icu-nursing-tools.json` (built, see `standalone/icu-nursing-src/README.md`) |

The menu, top bar, `android/` and `ios/` are shared: `scripts/nursing-native.mjs` copies the two projects
into `nursing/` at build time and changes the app ID, name, version and icon. A new nursing tool appears in
the app as soon as it is in `icu-nursing-tools.json`.

```
npm run nursing:build     # nursing/www
npm run nursing:test      # every page offline, on a phone screen, in both languages
npm run nursing:android   # nursing/android, ready for gradlew
npm run nursing:ios       # nursing/ios
```

To release it, run the same two publish workflows with **app** set to `icu-rn`. Raise `VERSION_CODE` first.
The Android file always has the same address, and never becomes the "latest" release that the first app's
QR code opens:

https://github.com/aliaraghi1965/POCDecision/releases/download/icu-rn-android/ICU-RN-POC-Decision.apk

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

## Installing the app on a phone

Run the *Publish the Android app* workflow in GitHub Actions with a tag such as `android-2026-11-28`.
It runs the offline check, builds the APK and attaches it to a GitHub release, so the download link
stays the same for every build:

https://github.com/aliaraghi1965/POCDecision/releases/latest/download/ICU-POC-Decision.apk

That link works for anyone only while the repository is public. On the phone: open the link,
download the file and open it; Android asks once to allow installs from the app you downloaded with.

The APK is signed with Android's debug key, which is generated fresh on each build runner, so a new
build may refuse to install over an older one. If that happens, uninstall the old app first. The
repository secret `ANDROID_SIGNING_KEY` removes that step: with it, both apps are signed with one lasting
key. It holds the base64 text of a PKCS12 keystore (alias `poc`, store password `android`; the secret
itself is what protects it). Keep a copy somewhere safe, because a lost key cannot be replaced.

### iPhone (TestFlight)

iPhones install the app through Apple's free TestFlight app. Run the *Publish the iPhone app to
TestFlight* workflow. It runs the offline check, builds and signs the app on a macOS runner, uploads
it to App Store Connect and adds it to the **Colleagues** TestFlight group, whose public link anyone
can open on an iPhone to install the app.

One-time setup, all in App Store Connect:
- An app record for the bundle ID `org.aliaraghimd.pocdecision`.
- An API key with the **Admin** role (Users and Access > Integrations > App Store Connect API),
  saved as the repository secrets `APPSTORE_KEY_ID`, `APPSTORE_ISSUER_ID` and `APPSTORE_API_KEY`
  (the whole text of the `.p8` file).
- An external TestFlight group named **Colleagues** with the public link turned on, and the
  TestFlight *Test Information* filled in (needed for Apple's Beta App Review).

Signing needs no stored certificate: each run creates a temporary distribution certificate and
App Store profile through the API and revokes them at the end, which does not affect uploaded builds.
The build number is the workflow's run number. The first build for external testers waits for
Apple's Beta App Review (about a day); later builds are usually approved quickly.
