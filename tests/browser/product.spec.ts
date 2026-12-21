import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
test('home, responsive layouts, real screenshots and accessibility', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 800 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Free Stained Glass');
    await expect(page.locator('img').first()).toBeVisible();
    await page
      .locator('img[loading=lazy]')
      .evaluateAll((images) => images.forEach((img) => img.setAttribute('loading', 'eager')));
    await page.evaluate(() =>
      Promise.all(Array.from(document.images).map((i) => i.decode().catch(() => {}))),
    );
    await page.screenshot({ path: `artifacts/home-${width}.png`, fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations.map((x) => ({ id: x.id, nodes: x.nodes.map((n) => n.target) }))).toEqual(
    [],
  );
  expect(errors).toEqual([]);
  const bird = page.locator('#hero-pattern');
  await expect(bird).toHaveAttribute('src', '/images/landing-3d/hero-hummingbird.webp');
  await expect(bird).toHaveJSProperty('naturalWidth', 470);
  await expect(page.locator('.hero3d-suncatcher a')).toHaveAttribute(
    'href',
    '/patterns/hovering-jewel/',
  );
  await expect(page.locator('.hero3d-scene .float-card')).toHaveCount(3);
});
test('discovery, favorites and detail sharing', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/patterns/');
  await page.getByRole('searchbox', { name: 'Search patterns' }).fill('daisy');
  await expect(page.locator('#pattern-results>div:visible')).toHaveCount(1);
  await page.getByRole('button', { name: 'Save Daisy day to favorites' }).click();
  await page.getByRole('searchbox').fill('');
  await page.getByLabel('My favorites').check();
  await expect(page.locator('#pattern-results>div:visible')).toHaveCount(1);
  await page.getByRole('link', { name: 'View Daisy day free pattern', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Daisy day');
  await page.getByRole('button', { name: 'Copy link', exact: true }).click();
  await expect(page.locator('#share-status')).toContainText('copied');
  await page.getByRole('link', { name: 'Make this pattern yours' }).click();
  await expect(page.locator('#pattern-select')).toHaveValue('daisy-day');
});
test('mobile editor color, undo, redo, palettes, resizing, project save/import and real exports', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/editor/?pattern=golden-bloom');
  await expect(page.locator('.editable-pattern polygon')).toHaveCount(16);
  const color = page.locator('input[type=color]');
  const original = await color.inputValue();
  await color.fill('#aa3311');
  await expect(page.locator('.editable-pattern polygon').first()).toHaveAttribute(
    'fill',
    '#aa3311',
  );
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(color).toHaveValue(original);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(color).toHaveValue('#aa3311');
  await page.getByRole('button', { name: 'Coastal calm', exact: true }).click();
  await page.getByRole('button', { name: 'Toggle piece numbers' }).click();
  await expect(page.locator('.editable-pattern text')).toHaveCount(16);
  await page.getByRole('tab', { name: 'Size', exact: true }).click();
  await page.getByLabel('UNITS', { exact: true }).selectOption('mm');
  await page.getByLabel('PATTERN WIDTH', { exact: true }).fill('300');
  await page.getByRole('button', { name: 'Rotate 90°' }).click();
  await page.getByRole('button', { name: 'Mirror', exact: true }).click();
  const projectDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export project', exact: true }).click();
  const projectFile = await projectDownload;
  const data = JSON.parse(await readFile((await projectFile.path())!, 'utf8'));
  expect(data.widthMM).toBe(300);
  expect(data.rotation).toBe(90);
  expect(data.mirror).toBe(true);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page
    .locator('input[type=file]')
    .last()
    .setInputFiles({
      name: 'project.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    });
  await expect(page.getByLabel('PATTERN WIDTH', { exact: true })).toHaveValue('300');
  await page.getByRole('tab', { name: 'Download', exact: true }).click();
  await page.getByLabel('PAPER SIZE', { exact: true }).selectOption('A4');
  const pdfDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download actual-size PDF' }).click();
  const pdf = await pdfDownload;
  expect(pdf.suggestedFilename()).toBe('golden-bloom-A4.pdf');
  const doc = await PDFDocument.load(await readFile((await pdf.path())!));
  expect(doc.getPageCount()).toBe(6);
  const svgDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'SVG ↓', exact: true }).click();
  const svg = await readFile((await (await svgDownload).path())!, 'utf8');
  expect(svg).toContain('width="300mm"');
  const pngDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PNG ↓', exact: true }).click();
  const png = await readFile((await (await pngDownload).path())!);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  const shareDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Pinterest image ↓', exact: true }).click();
  const shareFile = await shareDownload;
  expect(shareFile.suggestedFilename()).toBe('golden-bloom-my-colors-pin.png');
  const card = await readFile((await shareFile.path())!);
  expect(card.readUInt32BE(16)).toBe(2000);
  expect(card.readUInt32BE(20)).toBe(3000);
  await page.screenshot({ path: 'artifacts/editor-360.png', fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations.map((x) => ({ id: x.id, nodes: x.nodes.map((n) => n.target) }))).toEqual(
    [],
  );
  expect(errors).toEqual([]);
});
test('desktop save, restore, share, malformed import and dark theme', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/editor/');
  await page.getByRole('button', { name: 'Rose garden', exact: true }).click();
  const chosen = await page.locator('input[type=color]').inputValue();
  await page.getByRole('button', { name: 'Save project', exact: true }).click();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.getByRole('tab', { name: 'Size', exact: true }).click();
  await page.getByRole('button', { name: 'Restore saved project' }).click();
  await page.getByRole('tab', { name: 'Color', exact: true }).click();
  await expect(page.locator('input[type=color]')).toHaveValue(chosen);
  await page.getByRole('button', { name: 'Share →', exact: true }).click();
  const share = await page.evaluate(() => navigator.clipboard.readText());
  expect(share).toContain('colors=');
  await page.goto(share);
  await expect(page.locator('input[type=color]')).toHaveValue(chosen);
  await page.getByRole('tab', { name: 'Size', exact: true }).click();
  await page
    .locator('input[type=file]')
    .last()
    .setInputFiles({
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"script":"<script>"}'),
    });
  await expect(page.locator('.editor-status')).toContainText('Invalid project file');
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('tab', { name: 'Color', exact: true }).click();
  await page.screenshot({ path: 'artifacts/editor-desktop-dark.png', fullPage: true });
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await page.screenshot({ path: 'artifacts/editor-desktop.png', fullPage: true });
});
test('static HTML works without JavaScript; canonical, schema and 404', async ({
  browser,
  request,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/patterns/golden-bloom/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Golden bloom');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    new URL('/patterns/golden-bloom/', process.env.PUBLIC_SITE_URL || 'https://stainora.com').href,
  );
  await expect(page.locator('meta[name=robots]')).toHaveAttribute(
    'content',
    process.env.PUBLIC_INDEXING_ENABLED === 'true'
      ? 'index, follow, max-image-preview:large'
      : 'noindex, follow',
  );
  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(schemas.map((s) => JSON.parse(s)['@type'])).toContain('ImageObject');
  await expect(page.getByRole('link', { name: 'Make this pattern yours' })).toHaveAttribute(
    'href',
    '/editor/?pattern=golden-bloom',
  );
  const response = await request.get('/missing-page/');
  expect(response.status()).toBe(404);
  await context.close();
});

test('private definitions open locally and cannot leak geometry through sharing', async ({
  page,
}) => {
  const { patterns } = await import('../../src/data/patterns');
  await page.goto('/editor/');
  await page.getByRole('tab', { name: 'Size', exact: true }).click();
  const definition = {
    ...patterns[0],
    id: 'private-test-definition',
    slug: 'private-test-definition',
    title: 'Private test definition',
    free: false,
  };
  await page
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'purchased-pattern.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(definition)),
    });
  await expect(page.locator('#pattern-select')).toHaveValue('private-test-definition');
  await expect(page.locator('.editable-pattern polygon')).toHaveCount(16);
  await page.getByRole('button', { name: 'Share →', exact: true }).click();
  await expect(page.locator('.editor-status')).toContainText('only for the public free library');
});

test('guest checkout verifies before automatic download and recovers without an account', async ({
  page,
}) => {
  const id = '12345678-1234-1234-1234-123456789abc';
  let verified = false;
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    let data: any = {};
    if (path === '/api/products')
      data = {
        mode: 'test',
        products: [{ id: 'sample', title: 'Test edition', amount: 29900, currency: 'INR' }],
      };
    else if (path === '/api/orders')
      data = {
        orderId: id,
        providerOrderId: 'order_fixture',
        keyId: 'rzp_test_fixture',
        amount: 29900,
        currency: 'INR',
      };
    else if (path.endsWith('/verify')) {
      verified = true;
      data = { verified: true };
    }
    if (path.endsWith('/reconcile')) data = { status: verified ? 'captured' : 'pending' };
    if (path.endsWith('/download-token')) {
      expect(verified).toBe(true);
      data = { token: 'a'.repeat(64) };
    }
    if (path === '/api/download') {
      expect(verified).toBe(true);
      data = { testOnly: true };
    }
    await route.fulfill({ json: data });
  });
  await page.route('https://checkout.razorpay.com/v1/checkout.js', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: 'window.Razorpay=class{constructor(o){this.o=o}on(){}open(){this.o.handler({razorpay_payment_id:"pay_fixture",razorpay_signature:"test-signature"})}}',
    }),
  );
  await page.goto('/checkout/');
  if (process.env.PUBLIC_ACCESS_MODE !== 'PAID') {
    await expect(page.getByRole('button', { name: 'Check available editions' })).toBeHidden();
    await expect(
      page.getByText('New purchases are temporarily suspended.', { exact: false }),
    ).toBeVisible();
    await expect(page.getByText('Load recovery file', { exact: true })).toBeVisible();
    return;
  }
  await expect(page.locator('#access')).toHaveCount(0);
  await page.getByRole('button', { name: 'Check available editions' }).click();
  await expect(page.locator('#sandbox-status')).toContainText('TEST MODE');
  const downloads: any[] = [];
  page.on('download', (d) => downloads.push(d));
  await page.getByRole('button', { name: 'Continue to secure checkout' }).click();
  await expect(page.locator('#sandbox-status')).toContainText('purchased pattern was downloaded');
  expect(downloads.map((d) => d.suggestedFilename())).toEqual([
    'stainora-order-recovery.json',
    'purchased-pattern.json',
  ]);
  const recovery = await readFile((await downloads[0].path())!);
  await page.reload();
  await page
    .locator('#load-recovery')
    .setInputFiles({ name: 'recovery.json', mimeType: 'application/json', buffer: recovery });
  await page.getByRole('button', { name: 'Check payment status' }).click();
  await expect(page.getByRole('button', { name: 'Download purchased pattern' })).toBeEnabled();
});

test('accessibility sweep across public pages, editor and checkout states', async ({ page }) => {
  test.setTimeout(90000);
  const results = [];
  await page.setViewportSize({ width: 360, height: 800 });
  for (const [path, dark] of [
    ['/', true],
    ['/patterns/', false],
    ['/patterns/golden-bloom/', false],
    ['/guides/print-actual-size/', false],
    ['/editor/', false],
    ['/editor/', true],
    ['/sandbox-checkout/', false],
    ['/checkout/', false],
    ['/patterns/christmas/', false],
  ] as const) {
    await page.goto(path);
    await page.evaluate((dark) => {
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    }, dark);
    if (path === '/editor/')
      await expect(page.locator('.editable-pattern polygon').first()).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    results.push({ path, dark, violations: result.violations });
    expect(result.violations, path + ' dark=' + dark).toEqual([]);
  }
  await (
    await import('node:fs/promises')
  ).writeFile('artifacts/accessibility-sweep.json', JSON.stringify(results, null, 2));
});

test('Stainora branding, exact home title and canonical origin', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Stainora – Free Stained Glass Patterns & Pattern Maker');
  await expect(page.getByRole('link', { name: 'Stainora home' })).toBeVisible();
  await expect(page.locator('footer')).toContainText('Design. Color. Create.');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    new URL('/', process.env.PUBLIC_SITE_URL || 'https://stainora.com').href,
  );
  expect(await page.locator('body').innerText()).not.toContain('GlassPattern');
});

test('referral invitation generates a real PDF without leaking its fragment to API requests', async ({
  page,
}) => {
  const calls: string[] = [];
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new Error('Storage blocked');
      },
    });
  });
  await page.route('**/api/referrals/**', async (route) => {
    calls.push(new URL(route.request().url()).pathname);
    expect(route.request().url()).not.toContain('#');
    const path = new URL(route.request().url()).pathname;
    const data = path.endsWith('/session')
      ? { existing: true }
      : path.endsWith('/action')
        ? { actionToken: 'fixture-action' }
        : { qualified: true };
    await route.fulfill({ json: data });
  });
  await page.goto('/invite/#' + 'a'.repeat(64));
  await expect(page).toHaveURL(/\/invite\/$/);
  await page.getByRole('checkbox').check();
  const download = page.waitForEvent('download');
  await page
    .getByRole('button', { name: 'Generate free PDF and submit qualifying request' })
    .click();
  const file = await download;
  const pdf = await PDFDocument.load(await readFile((await file.path())!));
  expect(pdf.getPageCount()).toBeGreaterThan(1);
  await expect(page.getByRole('status')).toContainText('qualifying request accepted');
  expect(calls).toEqual([
    '/api/referrals/session',
    '/api/referrals/action',
    '/api/referrals/qualify',
  ]);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.screenshot({ path: 'artifacts/invite-mobile.png', fullPage: true });
});
test('reward dashboard shows verified credit, recovery and unlock states with fallback sharing', async ({
  page,
}) => {
  let credit = 1,
    unlocked = false;
  await page.route('**/api/referrals/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    let data: unknown = {};
    if (path.endsWith('/session')) data = { existing: true };
    if (path.endsWith('/status'))
      data = {
        credits: credit,
        policy: { referralsPerCredit: 2, dailyInvites: 5, dailyQualifications: 10 },
        progress: { towardNextCredit: 1 },
        entitlements: unlocked ? [{ pattern_id: 'fixture', pattern_version: 1 }] : [],
        invites: [],
      };
    if (path.endsWith('/catalog'))
      data = {
        releases: [{ pattern_id: 'fixture', version: 1, title: 'Reviewed test fixture' }],
        cost: 1,
      };
    if (path.endsWith('/invites')) data = { url: 'https://stainora.com/invite/#' + 'b'.repeat(64) };
    if (path.endsWith('/redeem')) {
      credit = 0;
      unlocked = true;
      data = { unlocked: true };
    }
    await route.fulfill({ json: data });
  });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/referrals/');
  await page.getByRole('button', { name: 'Create or resume guest session' }).click();
  await expect(page.locator('#credits')).toContainText('1 credit');
  await expect(page.locator('#policy')).toContainText('2 accepted referral(s) earn one credit');
  await page.getByRole('button', { name: 'Create invitation', exact: true }).click();
  await expect(page.getByLabel('Invitation link')).toHaveValue(/https:\/\/stainora.com\/invite\/#/);
  await page.getByRole('button', { name: 'Unlock selected pattern' }).click();
  await expect(page.locator('#credits')).toContainText('0 credit');
  await expect(page.locator('#reward-status')).toContainText('unlocked');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.screenshot({ path: 'artifacts/referrals-mobile.png', fullPage: true });
});

test('catalog filters, real-data sorting and pagination preserve free discovery', async ({
  page,
}) => {
  await page.goto('/patterns/');
  await expect(page.locator('#catalog-page')).toHaveText('Page 1 of 5');
  await expect(page.locator('#pattern-results > div:visible')).toHaveCount(12);
  for (let n = 2; n <= 5; n++) {
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.locator('#catalog-page')).toHaveText('Page ' + n + ' of 5');
    await expect(page.locator('#pattern-results > div:visible')).toHaveCount(n === 5 ? 6 : 12);
  }
  await page.locator('#pattern-difficulty').selectOption('Beginner');
  await page.locator('#pattern-pieces').selectOption('12');
  await page.locator('#pattern-sort').selectOption('pieces');
  const values = await page.locator('#pattern-results > div:visible').evaluateAll((els) =>
    els.map((el) => ({
      pieces: Number((el as HTMLElement).dataset.pieces),
      difficulty: (el as HTMLElement).dataset.difficulty,
    })),
  );
  expect(values.length).toBeGreaterThan(0);
  expect(values.every((x) => x.pieces <= 12 && x.difficulty === 'Beginner')).toBe(true);
  expect(values.map((x) => x.pieces)).toEqual(values.map((x) => x.pieces).sort((a, b) => a - b));
  await page.locator('#pattern-search').fill('no-matching-stainora-design');
  await expect(page.locator('#no-results')).toBeVisible();
  await expect(page.locator('#catalog-pagination')).toBeHidden();
  await page.locator('#pattern-search').fill('');
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: `artifacts/catalog-${width}.png`, fullPage: true });
  }
});

test('new coastal collection exposes distinct free designs and generates real PDFs', async ({
  page,
}) => {
  await page.goto('/patterns/coastal/');
  await expect(page.locator('#pattern-results > div:visible')).toHaveCount(4);
  for (const id of ['harbor-lantern', 'quiet-sail', 'sunlit-inlet', 'cliff-beacon']) {
    await page.goto('/editor/?pattern=' + id);
    await page.getByRole('tab', { name: 'Download', exact: true }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download actual-size PDF' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toContain(id);
    const pdf = await PDFDocument.load(await readFile((await file.path())!));
    expect(pdf.getPageCount()).toBeGreaterThan(1);
  }
  await page.goto('/patterns/coastal/');
  await page.setViewportSize({ width: 360, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'artifacts/coastal-mobile.png', fullPage: true });
});
