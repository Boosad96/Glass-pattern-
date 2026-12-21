import { expect, test } from '@playwright/test';

test('guest checkout starts a download only after server verification', async ({ page }) => {
  const calls: string[] = [];
  await page.route('https://checkout.razorpay.com/v1/checkout.js', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.Razorpay = class {
 constructor(opts){this.opts=opts}
 open(){this.opts.handler({razorpay_order_id:this.opts.order_id,razorpay_payment_id:'pay_A',razorpay_signature:'fixture'})}
 }`,
    }),
  );
  await page.route('**/api/route-b/*', async (route) => {
    const action = route.request().url().split('/').at(-1)!;
    calls.push(action);
    const data = route.request().postDataJSON();
    if (action === 'create') {
      expect(data).toEqual({ email: 'buyer@example.org', sku: 'bundle' });
      return route.fulfill({
        json: {
          orderId: 'order_A',
          amount: 169900,
          keyId: 'rzp_test_fixture',
          name: 'Complete Bundle',
        },
      });
    }
    if (action === 'verify') {
      if (calls.length === 2) return route.fulfill({ status: 202, json: { pending: true } });
      expect(data.paymentId).toBe('pay_A');
      return route.fulfill({ json: { token: 'opaque' } });
    }
    expect(data).toEqual({ token: 'opaque' });
    return route.fulfill({
      contentType: 'application/zip',
      body: 'sample',
      headers: { 'Content-Disposition': 'attachment; filename="stainora-bundle.zip"' },
    });
  });
  await page.goto('/checkout/route-b/');
  await page.locator('#pay select').selectOption('bundle');
  await page.locator('#pay input').fill('buyer@example.org');
  const download = page.waitForEvent('download');
  await page.locator('#pay button').click();
  expect((await download).suggestedFilename()).toBe('stainora-bundle.zip');
  expect(calls).toEqual(['create', 'verify', 'verify', 'download']);
});
test('email recovery strips the fragment and waits for a deliberate click', async ({ page }) => {
  await page.goto('/checkout/route-b/#dummy');
  await expect(page.locator('#download')).toBeVisible();
  await expect(page).toHaveURL(/\/checkout\/route-b\/$/);
  await expect(page.locator('#pay')).toBeHidden();
});
