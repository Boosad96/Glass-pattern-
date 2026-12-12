import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
test('newsletter stays hidden when unconfigured; accessible signup works at 390px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/subscribe', (route) => route.fulfill({ json: { configured: false } }));
  await page.goto('/');
  await expect(page.locator('[data-newsletter]')).toBeHidden();
  await page.unroute('**/api/subscribe');
  await page.route('**/api/subscribe', (route) =>
    route.fulfill({
      status: route.request().method() === 'POST' ? 202 : 200,
      json:
        route.request().method() === 'POST'
          ? { message: 'Check your inbox for a confirmation email.' }
          : { configured: true },
    }),
  );
  for (const path of ['/', '/patterns/prairie-grid/', '/guides/print-actual-size/']) {
    await page.goto(path);
    await expect(
      page.getByRole('heading', { name: '5 free beginner patterns by email' }),
    ).toBeVisible();
    await page.getByLabel('Email address').fill('maker@example.com');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Send my free patterns' }).click();
    await expect(page.locator('[data-newsletter-status]')).toContainText('Check your inbox');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});
test('newsletter announces provider failures and can retry without losing the email', async ({
  page,
}) => {
  await page.route('**/api/subscribe', (route) =>
    route.fulfill({
      status: route.request().method() === 'POST' ? 502 : 200,
      json:
        route.request().method() === 'POST'
          ? { error: 'Signup is temporarily unavailable. Please try later.' }
          : { configured: true },
    }),
  );
  await page.goto('/');
  await page.getByLabel('Email address').fill('maker@example.com');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Send my free patterns' }).click();
  await expect(page.locator('[data-newsletter-status]')).toContainText('temporarily unavailable');
  await expect(page.getByLabel('Email address')).toHaveValue('maker@example.com');
  await expect(page.getByRole('button', { name: 'Send my free patterns' })).toBeEnabled();
});

test('configured newsletter is accessible and captured at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/subscribe', (route) => route.fulfill({ json: { configured: true } }));
  await page.goto('/');
  await expect(page.locator('[data-newsletter]')).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).include('[data-newsletter]').analyze()).violations,
  ).toEqual([]);
  await page.locator('[data-newsletter]').screenshot({ path: 'artifacts/newsletter-mobile.png' });
  await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
  expect(
    (await new AxeBuilder({ page }).include('[data-newsletter]').analyze()).violations,
  ).toEqual([]);
});
