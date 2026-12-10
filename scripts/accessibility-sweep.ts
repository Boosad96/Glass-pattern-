import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
const page = await context.newPage();
const results = [];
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
  await page.goto('http://127.0.0.1:3000' + path);
  await page.evaluate((theme) => {
    document.documentElement.dataset.theme = theme ? 'dark' : 'light';
  }, dark);
  if (path === '/editor/') await page.locator('#piece-select').waitFor();
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  results.push({
    path,
    dark,
    violations: result.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
    })),
  });
}
await browser.close();
await writeFile('artifacts/accessibility-sweep.json', JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
if (results.some((r) => r.violations.length)) process.exitCode = 1;
