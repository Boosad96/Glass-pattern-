import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
test('deletion requires review, on-site code and typed confirmation; clears sensitive fields', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let submitted: any;
  await page.route('**/api/referrals/delete', (route) => {
    if (route.request().method() === 'POST') submitted = route.request().postDataJSON();
    return route.fulfill({
      json:
        route.request().method() === 'POST'
          ? { deleted: true, message: 'Referral data deleted. Your recovery code no longer works.' }
          : {
              counts: { sessions: 2, credits: 1, entitlements: 1, invitations: 3 },
              warning: 'This cannot be undone.',
            },
    });
  });
  await page.goto('/referrals/');
  await expect(page.locator('#deletion-form')).toBeHidden();
  await page.getByRole('button', { name: 'Review data to delete' }).click();
  await expect(page.locator('#deletion-summary')).toContainText(
    '2 session(s), 1 credit(s), 1 entitlement(s) and 3 invitation(s)',
  );
  expect((await new AxeBuilder({ page }).include('#deletion-form').analyze()).violations).toEqual(
    [],
  );
  await page.locator('#deletion-form').screenshot({ path: 'artifacts/deletion-mobile.png' });
  await page.getByLabel('Current recovery code').fill('a'.repeat(64));
  await page.getByLabel('Type DELETE to confirm').fill('no');
  await page.getByRole('button', { name: 'Permanently delete referral data' }).click();
  expect(submitted).toBeUndefined();
  await page.getByLabel('Type DELETE to confirm').fill('DELETE');
  await page.getByRole('button', { name: 'Permanently delete referral data' }).click();
  await expect(page.locator('#deletion-status')).toContainText('no longer works');
  expect(submitted.confirmation).toBe('DELETE');
  await expect(page.locator('#delete-recovery')).toHaveValue('');
  await expect(page.locator('#deletion-form')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
