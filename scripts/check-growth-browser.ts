/** Run against a temporary PUBLIC_GROWTH_EVENTS_ENABLED=true build only. Never calls GA. */
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const origin = process.env.GROWTH_TEST_URL || 'http://127.0.0.1:3005';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
try {
  const page = await browser.newPage();
  await page.addInitScript(() => {
    const w = window as any;
    w.testEvents = [];
    w.stainoraAnalyticsConsent = false;
    w.gtag = (...args: unknown[]) => w.testEvents.push(args);
  });
  await page.route('**/api/referrals/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const data = path.endsWith('/status')
      ? {
          credits: 0,
          entitlements: [],
          invites: [],
          policy: { referralsPerCredit: 1, dailyInvites: 5, dailyQualifications: 10 },
          progress: { towardNextCredit: 0 },
        }
      : path.endsWith('/catalog')
        ? { releases: [], cost: 1 }
        : { url: 'https://stainora.com/invite/#' + 'c'.repeat(64) };
    await route.fulfill({ json: data });
  });
  await page.goto(origin + '/referrals/?recovery=synthetic-secret#synthetic-fragment');
  await page.getByRole('button', { name: 'Create invitation', exact: true }).click();
  await page.waitForFunction(
    () => !(document.getElementById('invite') as HTMLButtonElement).disabled,
  );
  await page.getByText('Invitation pending.', { exact: false }).waitFor();
  assert.equal(await page.evaluate(() => (window as any).testEvents.length), 0);
  await page.evaluate(() => {
    window.stainoraAnalyticsConsent = true;
  });
  await page.getByRole('button', { name: 'Create invitation', exact: true }).click();
  await page.waitForFunction(
    () => !(document.getElementById('invite') as HTMLButtonElement).disabled,
  );
  await page.waitForFunction(() => (window as any).testEvents.length === 1);
  const events = await page.evaluate(() => (window as any).testEvents);
  assert.deepEqual(events, [
    [
      'event',
      'referral_link_created',
      { event_category: 'stainora', page_location: origin + '/referrals/', page_referrer: '' },
    ],
  ]);
  await page.evaluate(() => {
    window.stainoraAnalyticsConsent = false;
  });
  await page.getByRole('button', { name: 'Create invitation', exact: true }).click();
  await page.waitForFunction(
    () => !(document.getElementById('invite') as HTMLButtonElement).disabled,
  );
  await page.getByText('Invitation pending.', { exact: false }).waitFor();
  assert.equal(await page.evaluate(() => (window as any).testEvents.length), 1);
  await writeFile(
    'artifacts/growth-consent-browser.json',
    JSON.stringify(
      {
        passed: true,
        realOptInBuild: true,
        provider: 'stub only; no GA data sent',
        checks: [
          'no event before consent',
          'allowlisted event after consent',
          'no query/fragment/referral token in event',
          'withdrawal stops events',
        ],
      },
      null,
      2,
    ),
  );
  console.log('Opt-in browser consent and event privacy checks passed. No GA calls made.');
} finally {
  await browser.close();
}
