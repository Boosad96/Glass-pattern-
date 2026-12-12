import { test, expect } from '@playwright/test';

test('published specifications, recovery guidance and referral discovery stay consistent', async ({
  page,
}) => {
  await page.goto('/about/');
  await expect(page.locator('main')).toContainText(
    '30 pattern files representing 20 independent compositions',
  );
  await expect(page.locator('main')).toContainText('3 exclusive pattern previews');
  await expect(page.locator('main')).not.toContainText('GLASSPATTERN');
  await page.goto('/contact/');
  await expect(page.locator('main')).toContainText(
    'Support will never ask for your private recovery code',
  );
  await page.goto('/privacy-policy/');
  await expect(page.locator('main')).toContainText('Google Analytics 4');
  await expect(page.locator('main')).not.toContainText(
    'tracking requires consent in this build because it is not enabled',
  );
  await page.goto('/pricing/');
  await expect(page.locator('#referral-previews a')).toHaveCount(3);
  await page.getByRole('link', { name: /Vesper rose.*17 pieces/ }).click();
  await expect(page).toHaveURL(/referral-patterns\/vesper-rose-v1\//);
});

test('guide dates and breadcrumbs match the visible page and sitemap', async ({
  page,
  request,
}) => {
  await page.goto('/guides/print-actual-size/');
  const date = await page.locator('time[datetime]').getAttribute('datetime');
  const article = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) =>
      nodes.map((n) => JSON.parse(n.textContent!)).find((n) => n['@type'] === 'Article'),
    );
  expect(article.dateModified).toBe(date);
  expect(article.datePublished).toBe('2026-12-08');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  if (sitemap.includes('<url>'))
    expect(sitemap).toContain(
      `<loc>https://stainora.com/guides/print-actual-size/</loc><lastmod>${date}</lastmod>`,
    );
  await page.goto('/patterns/golden-bloom/');
  const schemas = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent!)));
  const crumbs = schemas.find((s) => s['@type'] === 'BreadcrumbList').itemListElement;
  expect(crumbs.map((x: { name: string }) => x.name)).toEqual([
    'Home',
    'Patterns',
    'flowers',
    'Golden bloom',
  ]);
  const visible = await page.locator('.breadcrumb a, .breadcrumb span').allTextContents();
  expect(crumbs.map((x: { name: string }) => x.name)).toEqual(
    visible.map((s) => s.trim()).filter((s) => s && s !== '/'),
  );
  expect(schemas.find((s) => s['@type'] === 'ImageObject').acquireLicensePage).toBe(
    'https://stainora.com/license/',
  );
});
