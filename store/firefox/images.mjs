// Replace the icon and screenshots on the Firefox Add-ons page with the ones in this repo.
// Usage: node store/firefox/images.mjs. Needs WEB_EXT_API_KEY and WEB_EXT_API_SECRET.
// New screenshots go up before the old ones are removed, so the page is never without any.
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

const { WEB_EXT_API_KEY: iss, WEB_EXT_API_SECRET: secret, AMO_API = 'https://addons.mozilla.org/api/v5/' } = process.env;
if (!iss || !secret) throw new Error('Set WEB_EXT_API_KEY and WEB_EXT_API_SECRET.');
const root = new URL('../../', import.meta.url);
const addon = 'addons/addon/@librefeed/';

function token() {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const iat = Math.floor(Date.now() / 1000);
  const body = `${part({ alg: 'HS256', typ: 'JWT' })}.${part({ iss, jti: randomUUID(), iat, exp: iat + 120 })}`;
  return `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`;
}

async function call(method, path, fields) {
  let body;
  if (fields) {
    body = new FormData();
    for (const [name, value] of Object.entries(fields)) body.append(name, ...[value].flat());
  }
  const response = await fetch(AMO_API + path, { method, body, headers: { Authorization: `JWT ${token()}` } });
  const text = await response.text();
  if (!response.ok) throw new Error(`Firefox: ${method} ${path} failed with ${response.status}. ${text}`);
  return text ? JSON.parse(text) : null;
}
const png = (path) => [new Blob([readFileSync(new URL(path, root))], { type: 'image/png' }), path.split('/').pop()];

const old = (await call('GET', addon)).previews;
await call('PATCH', addon, { icon: png('extension/icons/128.png') });
for (const n of [1, 2, 3, 4]) {
  await call('POST', `${addon}previews/`, { image: png(`store/images/screenshot-${n}.png`), position: String(n - 1) });
}
for (const { id } of old) await call('DELETE', `${addon}previews/${id}/`);
console.log(`Firefox: icon and 4 screenshots uploaded, ${old.length} old screenshots removed.`);
