// Before an iOS build: make sure the app's bundle ID is registered with Apple, check the
// App Store Connect app record exists, and report the developer team ID for signing.
import { appendFileSync, readFileSync } from 'node:fs';
import { get, post } from './asc.mjs';

const { appId, appName } = JSON.parse(readFileSync('capacitor.config.json', 'utf8'));

let found = await get(`/bundleIds?filter[identifier]=${appId}&limit=5`);
let bundle = found.data.find((b) => b.attributes.identifier === appId);
if (!bundle) {
  console.log(`Registering bundle ID ${appId}`);
  bundle = (await post('/bundleIds', {
    data: { type: 'bundleIds', attributes: { identifier: appId, name: appName.replace(/[^A-Za-z0-9 ]/g, ''), platform: 'IOS' } },
  })).data;
}
const teamId = bundle.attributes.seedId;
console.log(`Bundle ID ${appId} is registered to team ${teamId}`);

const apps = await get(`/apps?filter[bundleId]=${appId}`);
if (!apps.data.length) {
  console.log(`::error::No App Store Connect app uses ${appId} yet. Create it in App Store Connect > Apps > + > New App, choosing this bundle ID, then run this workflow again.`);
  process.exit(1);
}
console.log(`App Store Connect app: ${apps.data[0].attributes.name} (${apps.data[0].id})`);

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `team_id=${teamId}\napp_id=${apps.data[0].id}\n`);
}
