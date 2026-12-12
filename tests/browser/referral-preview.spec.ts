import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import type { ReleasePreview } from '../../src/lib/release-preview';
const referralPreviews: ReleasePreview[] = JSON.parse(
  readFileSync('src/data/referral-previews.json', 'utf8'),
);

test('exclusive previews work without JavaScript and disclose physical-test limits', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 360, height: 800 },
  });
  const page = await context.newPage();
  for (const p of referralPreviews) {
    await page.goto(`/referral-patterns/${p.id}-v${p.version}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.title);
    await expect(
      page.getByText('Digitally validated; not physically tested.', { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'View access conditions and unlock' }),
    ).toHaveAttribute('href', `/referrals/?pattern=${p.id}&version=${p.version}`);
    expect(await page.locator('body').evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(360);
    await page.screenshot({ path: `artifacts/${p.id}-preview-mobile.png`, fullPage: true });
  }
  await context.close();
});

test('referral preview cards remain accessible at mobile and desktop sizes', async ({ page }) => {
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/referrals/');
    await expect(
      page.getByRole('region', { name: 'Reviewed pattern previews' }).locator('a'),
    ).toHaveCount(referralPreviews.length);
    expect(await page.locator('body').evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(width);
    const result = await new AxeBuilder({ page }).analyze();
    expect(result.violations).toEqual([]);
    await page.screenshot({ path: `artifacts/referral-catalog-${width}.png`, fullPage: true });
  }
});
