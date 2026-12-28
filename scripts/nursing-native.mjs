#!/usr/bin/env node
// Makes the Android and iPhone projects of the nursing app: copies android/ and ios/ into nursing/, then
// gives the copies their own app ID, name, version, icon and launch screen. Nothing it writes is
// committed, so a change to the shared projects reaches both apps.
// Usage: node scripts/nursing-native.mjs android|ios, then `npx cap sync android|ios` inside nursing/.
import { cp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ICON_LABEL, VERSION, VERSION_CODE } from '../nursing/app.config.mjs';

const platform = process.argv[2];
if (!['android', 'ios'].includes(platform)) throw new Error('usage: nursing-native.mjs android|ios');
const { appId: OLD_ID, appName: OLD_NAME } = JSON.parse(await readFile('capacitor.config.json', 'utf8'));
const { appId, appName } = JSON.parse(await readFile('nursing/capacitor.config.json', 'utf8'));

const dest = path.join('nursing', platform);
await rm(dest, { recursive: true, force: true });
const generated = /[\\/](build|\.gradle|Pods|DerivedData|public|capacitor-cordova-android-plugins|capacitor-cordova-ios-plugins)$/;
await cp(platform, dest, { recursive: true, filter: src => !generated.test(src) });
await cp(path.join('nursing/native', platform), dest, { recursive: true });

// Capacitor finds its plugins through package.json and node_modules next to the config file.
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
await writeFile('nursing/package.json', JSON.stringify({ name: 'icu-rn-poc-decision', version: VERSION, private: true, type: 'module', dependencies: pkg.dependencies, devDependencies: pkg.devDependencies }, null, 2) + '\n');
await rm('nursing/node_modules', { force: true });
await symlink('../node_modules', 'nursing/node_modules');

const literal = s => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const all = s => new RegExp(literal(s).source, 'g');
async function edit(file, changes) {
  let s = await readFile(path.join(dest, file), 'utf8');
  for (const [from, to] of changes) {
    if (s.search(from instanceof RegExp ? from : literal(from)) < 0) throw new Error(`${file}: ${from} was not found`);
    s = s.replace(from, to);
  }
  await writeFile(path.join(dest, file), s);
}

if (platform === 'android') {
  // The Java package (namespace) stays the shared one; only applicationId decides which app this is.
  await edit('app/build.gradle', [
    [`applicationId "${OLD_ID}"`, `applicationId "${appId}"`],
    [/versionCode \d+/, `versionCode ${VERSION_CODE}`],
    [/versionName "[^"]*"/, `versionName "${VERSION}"`],
  ]);
  await edit('app/src/main/res/values/strings.xml', [[all(OLD_NAME), ICON_LABEL], [all(OLD_ID), appId]]);
  await edit('app/src/main/res/values/ic_launcher_background.xml', [[/#[0-9A-Fa-f]{6}/, '#0D7A84']]);
} else {
  await edit('App/App.xcodeproj/project.pbxproj', [[all(OLD_ID), appId]]);
  await edit('App/App/Info.plist', [
    [`<string>${OLD_NAME}</string>`, `<string>${ICON_LABEL}</string>`],
    ['<key>CFBundleDisplayName</key>', '<key>CFBundleLocalizations</key>\n\t<array>\n\t\t<string>en</string>\n\t\t<string>fa</string>\n\t</array>\n\t<key>CFBundleDisplayName</key>'],
  ]);
}
console.log(`${dest}: ${appName} ${VERSION} (${appId})`);
