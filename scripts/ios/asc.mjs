// Minimal App Store Connect API client (no dependencies).
// Reads the API key from the environment:
//   ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH (path to the AuthKey_XXXX.p8 file)
import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';

const API = 'https://api.appstoreconnect.apple.com/v1';
const b64url = (buf) => Buffer.from(buf).toString('base64url');

function token() {
  const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH } = process.env;
  if (!ASC_KEY_ID || !ASC_ISSUER_ID || !ASC_KEY_PATH) throw new Error('App Store Connect key is not configured');
  const header = b64url(JSON.stringify({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const payload = b64url(JSON.stringify({ iss: ASC_ISSUER_ID, iat: now, exp: now + 15 * 60, aud: 'appstoreconnect-v1' }));
  const key = createPrivateKey(readFileSync(ASC_KEY_PATH));
  const sig = sign('sha256', Buffer.from(`${header}.${payload}`), { key, dsaEncoding: 'ieee-p1363' });
  return `${header}.${payload}.${b64url(sig)}`;
}

export async function asc(method, path, body) {
  const res = await fetch(path.startsWith('http') ? path : API + path, {
    method,
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const detail = (json.errors || []).map((e) => `${e.title}: ${e.detail}`).join('; ');
    const err = new Error(`${method} ${path} -> ${res.status} ${detail}`);
    err.status = res.status;
    err.body = json;
    throw err;
  }
  return json;
}

export const get = (p) => asc('GET', p);
export const post = (p, b) => asc('POST', p, b);
export const patch = (p, b) => asc('PATCH', p, b);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const del = (p) => asc('DELETE', p);
