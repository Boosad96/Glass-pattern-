import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
const base = 'http://127.0.0.1:3002';
const response = await fetch(base + '/api/products');
assert.equal(response.status, 503);
assert.equal(response.headers.get('cache-control'), 'private, no-store');
assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
for (const agent of ['Googlebot', 'Bingbot', 'OAI-SearchBot']) {
  const publicPage = await fetch(base + '/patterns/golden-bloom/', {
    headers: { 'User-Agent': agent },
  });
  assert.equal(publicPage.status, 200);
  assert.match(await publicPage.text(), /Golden bloom/);
}
const home = await fetch(base + '/');
assert.match(home.headers.get('content-security-policy') || '', /worker-src 'self'/);
assert.equal((await fetch(base + '/does-not-exist/')).status, 404);
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const context = await browser.newContext();
const page = await context.newPage();
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(base + '/editor/');
await page.getByRole('tab', { name: 'Download', exact: true }).click();
const download = page.waitForEvent('download');
await page.getByRole('button', { name: 'Download actual-size PDF' }).click();
assert.match((await download).suggestedFilename(), /\.pdf$/);
await page.goto(base + '/sandbox-checkout/');
await page.getByRole('button', { name: 'Load test products' }).click();
await page
  .getByRole('status')
  .filter({ hasText: /Payments are disabled|purchases are suspended/ })
  .waitFor();
assert.equal(await page.locator('script[src*="razorpay"]').count(), 0);
assert.deepEqual(errors, []);
await browser.close();
await writeFile(
  'artifacts/edge-validation.json',
  JSON.stringify(
    {
      runtime: 'Wrangler/workerd local Pages',
      disabledPayments: 503,
      privateCache: true,
      headers: true,
      missingPage: 404,
      pdfWorkerUnderCSP: true,
      sandboxDisabled: true,
      providerScriptsNotLoaded: true,
      errors,
    },
    null,
    2,
  ),
);
console.log(
  'Cloudflare runtime: disabled payment, headers, 404, PDF worker and sandbox checks passed.',
);
