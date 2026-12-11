/** Isolated synthetic preview build; restores public source and never activates a release. */
import { readFile, writeFile, mkdir, rm, access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { patterns } from '../src/data/patterns';
import { releasePreview } from '../src/lib/release-preview';
import { svgMarkup } from '../src/lib/svg';
const source = 'src/data/referral-previews.json',
  target = 'public/referral-previews/test-preview-fixture-v1.png';
const previous = await readFile(source);
try {
  await access(target);
  throw Error('Fixture target already exists; refusing to overwrite');
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
}
try {
  const fixture = {
    ...patterns[0],
    id: 'test-preview-fixture',
    title: 'Synthetic preview test only',
  };
  await mkdir('public/referral-previews', { recursive: true });
  await sharp(Buffer.from(svgMarkup(fixture)))
    .resize(800, 800)
    .png()
    .toFile(target);
  await writeFile(source, JSON.stringify([releasePreview(fixture)]));
  const build = spawnSync('npm', ['run', 'build'], {
    encoding: 'utf8',
    env: {
      ...process.env,
      BUILD_OUT_DIR: '.preview-fixture',
      PUBLIC_INDEXING_ENABLED: 'false',
      PUBLIC_GROWTH_EVENTS_ENABLED: 'false',
      XDG_CACHE_HOME: '/tmp/stainora-cache',
    },
  });
  if (build.status !== 0)
    throw Error('Synthetic preview build failed: ' + build.stderr.slice(-1000));
  const html = await readFile(
    '.preview-fixture/referral-patterns/test-preview-fixture-v1/index.html',
    'utf8',
  );
  for (const content of [
    'Synthetic preview test only',
    'referral-previews/test-preview-fixture-v1.png',
    'not physically tested',
    'referrals/?pattern=test-preview-fixture',
    'Personal and small-scale handmade use',
  ])
    assert.ok(html.includes(content), content);
  assert.ok(
    !html.includes(JSON.stringify(fixture.pieces)),
    'No private geometry JSON in public HTML',
  );
  assert.ok(!html.includes('priceCurrency'), 'No paid Offer markup');
  await writeFile(
    'artifacts/public-preview-check.json',
    JSON.stringify(
      {
        passed: true,
        scope: 'Synthetic static preview only; no real private release or approval',
        checks: [
          'specifications and license visible in static HTML',
          'raster preview',
          'referral CTA',
          'no serialized cutting geometry',
          'no paid Offer markup',
        ],
        sourceRestored: true,
      },
      null,
      2,
    ),
  );
  console.log('Synthetic preview build passed; original manifest and public assets restored.');
} finally {
  await writeFile(source, previous);
  await rm(target, { force: true });
}
