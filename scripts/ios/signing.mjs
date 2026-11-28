// Temporary signing for one CI run, created through the App Store Connect API so nothing
// secret beyond the API key has to be stored:
//   node signing.mjs create <dir>   makes a distribution certificate + App Store profile in <dir>
//   node signing.mjs cleanup <dir>  revokes that certificate and deletes the profile
// Revoking a distribution certificate does not affect builds already uploaded to Apple;
// it only keeps the team under Apple's limit of a few distribution certificates.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { del, get, post } from './asc.mjs';

const [cmd, dir] = process.argv.slice(2);
const state = join(dir, 'signing.json');
const ossl = (...args) => execFileSync('/usr/bin/openssl', args, { stdio: ['ignore', 'pipe', 'inherit'] });

if (cmd === 'create') {
  const { appId } = JSON.parse(readFileSync('capacitor.config.json', 'utf8'));
  const keyPem = join(dir, 'dist.key');
  const csr = join(dir, 'dist.csr');
  ossl('genrsa', '-out', keyPem, '2048');
  ossl('req', '-new', '-key', keyPem, '-out', csr, '-subj', '/CN=ICU POC Decision CI/C=US');

  let cert;
  try {
    cert = (await post('/certificates', { data: { type: 'certificates', attributes: { certificateType: 'DISTRIBUTION', csrContent: readFileSync(csr, 'utf8') } } })).data;
  } catch (e) {
    console.log('::error::Apple would not create a distribution certificate. The API key needs the Admin role, and the team can hold only a few distribution certificates; revoke unused ones at developer.apple.com > Certificates.');
    throw e;
  }
  writeFileSync(state, JSON.stringify({ certId: cert.id }));
  writeFileSync(join(dir, 'dist.cer'), Buffer.from(cert.attributes.certificateContent, 'base64'));
  ossl('x509', '-inform', 'DER', '-in', join(dir, 'dist.cer'), '-out', join(dir, 'dist.pem'));
  ossl('pkcs12', '-export', '-inkey', keyPem, '-in', join(dir, 'dist.pem'), '-out', join(dir, 'dist.p12'), '-passout', 'pass:ci');

  const bundle = (await get(`/bundleIds?filter[identifier]=${appId}&limit=5`)).data.find((b) => b.attributes.identifier === appId);
  const name = `ICU POC Decision CI ${process.env.GITHUB_RUN_ID || Date.now()}`;
  const profile = (await post('/profiles', {
    data: {
      type: 'profiles',
      attributes: { name, profileType: 'IOS_APP_STORE' },
      relationships: {
        bundleId: { data: { type: 'bundleIds', id: bundle.id } },
        certificates: { data: [{ type: 'certificates', id: cert.id }] },
      },
    },
  })).data;
  writeFileSync(state, JSON.stringify({ certId: cert.id, profileId: profile.id }));
  writeFileSync(join(dir, 'app.mobileprovision'), Buffer.from(profile.attributes.profileContent, 'base64'));
  writeFileSync(join(dir, 'profile-name.txt'), name);
  writeFileSync(join(dir, 'profile-uuid.txt'), profile.attributes.uuid);
  console.log(`Created certificate ${cert.id} and profile "${name}"`);
} else if (cmd === 'cleanup') {
  if (!existsSync(state)) process.exit(0);
  const { certId, profileId } = JSON.parse(readFileSync(state, 'utf8'));
  for (const [what, path] of [['profile', profileId && `/profiles/${profileId}`], ['certificate', certId && `/certificates/${certId}`]]) {
    if (!path) continue;
    try { await del(path); console.log(`Removed ${what}`); } catch (e) { console.log(`::warning::Could not remove ${what}: ${e.message}`); }
  }
} else {
  throw new Error('usage: signing.mjs create|cleanup <dir>');
}
