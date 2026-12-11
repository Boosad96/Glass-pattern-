import { request } from '@playwright/test';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const origin = 'https://localhost:3003';
const options = {
  baseURL: origin,
  ignoreHTTPSErrors: true,
  extraHTTPHeaders: { Origin: origin, 'Content-Type': 'application/json' },
};
const owner = await request.newContext(options),
  friend = await request.newContext(options);
const post = async (ctx: typeof owner, path: string, data: unknown) =>
  ctx.post('/api/referrals/' + path, { data });
const a = await post(owner, 'session', {});
assert.equal(a.status(), 201);
const recovery = await a.json();
const cookies = (await owner.storageState()).cookies;
assert.equal(cookies[0].httpOnly, true);
assert.equal(cookies[0].secure, true);
const invite = await (await post(owner, 'invites', {})).json();
assert.equal((await post(friend, 'session', {})).status(), 201);
const action = await (
  await post(friend, 'action', { inviteId: invite.inviteId, patternId: 'golden-bloom' })
).json();
assert.equal((await post(friend, 'qualify', { actionToken: action.actionToken })).status(), 200);
assert.equal((await post(friend, 'qualify', { actionToken: action.actionToken })).status(), 409);
let state = await (await owner.get('/api/referrals/status')).json();
assert.equal(state.credits, 1);
const redemption = { patternId: 'local-fixture', version: 1, requestKey: crypto.randomUUID() };
const redeem = await post(owner, 'redeem', redemption);
assert.equal(redeem.status(), 201, await redeem.text());
assert.equal((await post(owner, 'redeem', redemption)).status(), 200);
assert.equal(
  (await post(friend, 'download', { patternId: 'local-fixture', version: 1 })).status(),
  403,
);
const definition = await post(owner, 'download', { patternId: 'local-fixture', version: 1 });
assert.equal(definition.status(), 200);
assert.equal(definition.headers()['cache-control'], 'private, no-store');
assert.deepEqual(await definition.json(), { fixture: true });
const candidates = [await request.newContext(options), await request.newContext(options)];
const replacement =
  crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '');
const recovered = await Promise.all(
  candidates.map((context) =>
    post(context, 'recover', { recoveryCode: recovery.recoveryCode, newRecoveryCode: replacement }),
  ),
);
assert.equal(
  recovered.filter((r) => r.status() === 200).length,
  1,
  'A recovery secret can win only once, including identical concurrent replacements',
);
const fresh = candidates[recovered.findIndex((r) => r.status() === 200)];
assert.ok(
  recovered.filter((r) => r.status() !== 200).every((r) => [401, 409].includes(r.status())),
);
assert.equal((await owner.get('/api/referrals/status')).status(), 401);
state = await (await fresh.get('/api/referrals/status')).json();
assert.equal(state.credits, 0);
assert.equal(state.entitlements.length, 1);
assert.equal((await fresh.post('/api/orders', { data: {} })).status(), 503);
await Promise.all([owner.dispose(), friend.dispose(), ...candidates.map((c) => c.dispose())]);
const report = {
  passed: true,
  runtime: 'Local Cloudflare workerd + persisted local D1; synthetic private release fixture',
  checks: [
    'secure HttpOnly session cookie',
    'signed action qualification',
    'replay rejection',
    'atomic credit and redemption',
    'unauthorized download denial',
    'private cache controls',
    'recovery rotation and revocation',
    'concurrent identical recovery retry admits one winner',
    'paid acquisition suspension',
  ],
  productionVerified: false,
};
await writeFile('artifacts/referral-edge.json', JSON.stringify(report, null, 2));
console.log(report);
