import { test, expect } from '@playwright/test';
import { seasonalPatterns } from '../../src/data/seasonal-patterns';
import { readFileSync } from 'node:fs';
const workshopGuides = JSON.parse(readFileSync('src/data/workshop-guides.json', 'utf8'));
test('new pattern and guide pages are readable without JavaScript and preserve SEO contracts', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const p of seasonalPatterns) {
    await page.goto('http://127.0.0.1:3000/patterns/' + p.slug + '/');
    await expect(page.locator('h1')).toHaveText(p.title);
    await expect(page.locator('main')).toContainText('physical testing unverified');
    const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(schemas.join('').match(/acquireLicensePage/g)).toHaveLength(1);
    expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(
      'https://stainora.com/patterns/' + p.slug + '/',
    );
  }
  for (const g of workshopGuides) {
    await page.goto('http://127.0.0.1:3000/guides/' + g.slug + '/');
    await expect(page.locator('h1')).toHaveText(g.title);
    await expect(page.locator('time')).toHaveAttribute('datetime', g.modified);
    await expect(page.locator('a[href="/tools/"]').first()).toBeVisible();
  }
  await context.close();
});
