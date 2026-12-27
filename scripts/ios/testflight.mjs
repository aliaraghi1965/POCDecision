// After an upload: wait for Apple to finish processing the build, then share it with the
// TestFlight group that has the public link, and send it to Beta App Review when needed.
// Usage: node scripts/ios/testflight.mjs <ascAppId> <buildNumber>
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { get, patch, post, sleep } from './asc.mjs';

const [appId, buildNumber] = process.argv.slice(2);
const GROUP = process.env.TESTFLIGHT_GROUP || 'Colleagues';
const summary = (line) => {
  console.log(line);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, line + '\n\n');
};

let build;
for (let i = 0; i < 60; i++) {
  const res = await get(`/builds?filter[app]=${appId}&filter[version]=${buildNumber}&limit=1`);
  build = res.data[0];
  const state = build?.attributes.processingState;
  console.log(`Build ${buildNumber}: ${state || 'not visible yet'}`);
  if (state === 'VALID') break;
  if (state === 'FAILED' || state === 'INVALID') throw new Error(`Apple rejected build ${buildNumber} (${state})`);
  await sleep(30_000);
}
if (build?.attributes.processingState !== 'VALID') {
  summary(`Build ${buildNumber} was uploaded but Apple is still processing it. It will appear in TestFlight on its own; add it to the "${GROUP}" group there if it does not show up for testers.`);
  process.exit(0);
}

if (process.env.NOTES) {
  try {
    const locs = await get(`/builds/${build.id}/betaBuildLocalizations`);
    const en = locs.data.find((l) => l.attributes.locale.startsWith('en'));
    if (en) await patch(`/betaBuildLocalizations/${en.id}`, { data: { type: 'betaBuildLocalizations', id: en.id, attributes: { whatsNew: process.env.NOTES } } });
    else await post('/betaBuildLocalizations', { data: { type: 'betaBuildLocalizations', attributes: { locale: 'en-US', whatsNew: process.env.NOTES }, relationships: { build: { data: { type: 'builds', id: build.id } } } } });
  } catch (e) {
    console.log(`::warning::Could not set "What to test": ${e.message}`);
  }
}

// Test information Apple needs before outside testers can join. An app that keeps it in testflight.json
// gets it filled in here; the reviewer's contact person is copied from the account's other app.
if (existsSync('testflight.json')) {
  const info = JSON.parse(readFileSync('testflight.json', 'utf8'));
  const attributes = { feedbackEmail: info.feedbackEmail, description: info.description };
  const loc = (await get(`/apps/${appId}/betaAppLocalizations`)).data.find((l) => l.attributes.locale === 'en-US');
  if (loc) await patch(`/betaAppLocalizations/${loc.id}`, { data: { type: 'betaAppLocalizations', id: loc.id, attributes } });
  else await post('/betaAppLocalizations', { data: { type: 'betaAppLocalizations', attributes: { locale: 'en-US', ...attributes }, relationships: { app: { data: { type: 'apps', id: appId } } } } });

  const review = (await get(`/apps/${appId}/betaAppReviewDetail`)).data;
  const change = { notes: info.reviewNotes, demoAccountRequired: false };
  if (!review.attributes.contactPhone) {
    const other = (await get(`/apps?filter[bundleId]=${info.copyReviewContactFrom}`)).data[0];
    const from = other && (await get(`/apps/${other.id}/betaAppReviewDetail`)).data.attributes;
    for (const k of ['contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail']) if (from?.[k]) change[k] = from[k];
  }
  await patch(`/betaAppReviewDetails/${review.id}`, { data: { type: 'betaAppReviewDetails', id: review.id, attributes: change } });
  console.log('Test information is filled in.');
}

const groups = await get(`/apps/${appId}/betaGroups?limit=50`);
let group = groups.data.find((g) => g.attributes.name === GROUP);
if (!group) {
  // An external group with a public link: anyone with the link can install, up to Apple's limit.
  group = (await post('/betaGroups', {
    data: {
      type: 'betaGroups',
      attributes: { name: GROUP, publicLinkEnabled: true, publicLinkLimitEnabled: false, feedbackEnabled: true },
      relationships: { app: { data: { type: 'apps', id: appId } } },
    },
  })).data;
  summary(`Created the external TestFlight group "${GROUP}" with a public link.`);
}

await post(`/betaGroups/${group.id}/relationships/builds`, { data: [{ type: 'builds', id: build.id }] });
summary(`Build ${buildNumber} added to the "${GROUP}" TestFlight group.`);

if (!group.attributes.isInternalGroup) {
  try {
    await post('/betaAppReviewSubmissions', { data: { type: 'betaAppReviewSubmissions', relationships: { build: { data: { type: 'builds', id: build.id } } } } });
    summary('Sent to Apple Beta App Review. The first build usually takes about a day; later builds are often approved within minutes.');
  } catch (e) {
    summary(`Beta App Review submission not sent: ${e.message}`);
  }
}
const link = group.attributes.publicLink || (await get(`/betaGroups/${group.id}`)).data.attributes.publicLink;
if (link) summary(`Public TestFlight link: ${link}`);
