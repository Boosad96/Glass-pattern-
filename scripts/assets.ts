import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { logoSVG } from '../src/lib/brand';
import { patterns, palettes } from '../src/data/patterns';
import { svgMarkup } from '../src/lib/svg';
import { validatePattern } from '../src/lib/geometry';
// Public geometry is bundled in the editor. Never place premium definitions here.
if (patterns.some((p) => !p.free))
  throw Error('Premium geometry must remain in private D1 storage, never the public catalog.');
for (const dir of ['patterns', 'images', 'reports', 'fonts'])
  await mkdir(`public/${dir}`, { recursive: true });
for (const p of patterns) {
  const report = validatePattern(p);
  if (!report.valid) throw Error(p.id + ': ' + report.errors.join('; '));
  const svg = svgMarkup(p);
  await writeFile(`public/patterns/${p.slug}.svg`, svg);
  await writeFile(`public/reports/${p.slug}.json`, JSON.stringify(report, null, 2));
  await sharp(Buffer.from(svg), { density: 180 })
    .resize(800, 800)
    .png()
    .toFile(`public/images/${p.slug}.png`);
  const base = Buffer.from(
    `<svg width="600" height="900" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="900" fill="#f6f2e7"/><text x="300" y="90" font-family="Georgia" font-size="36" fill="#28594e" text-anchor="middle">${p.title.replace(/&/g, '&amp;')}</text><text x="300" y="760" font-family="sans-serif" font-size="20" fill="#526851" text-anchor="middle">Original stained glass pattern</text><text x="300" y="855" font-family="sans-serif" font-size="18" fill="#28594e" text-anchor="middle">stainora.com</text><text x="300" y="810" font-family="sans-serif" font-size="25" fill="#28594e" text-anchor="middle">Stainora</text></svg>`,
  );
  await sharp(base)
    .composite([
      {
        input: await sharp(Buffer.from(svg), { density: 180 }).resize(500, 500).png().toBuffer(),
        top: 180,
        left: 50,
      },
    ])
    .png()
    .toFile(`public/images/${p.slug}-pin.png`);
}
const p = patterns[0];
for (const [name, pal] of [
  ['coastal', palettes['Coastal calm']],
  ['rose', palettes['Rose garden']],
] as const)
  await writeFile(
    `public/images/golden-bloom-${name}.svg`,
    svgMarkup(
      p,
      p.pieces.map((_, i) => pal[(i * 3 + Math.floor(i / 2)) % pal.length]),
    ),
  );
await writeFile('public/images/print-study.svg', svgMarkup(patterns[4], undefined, true, true));
await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#faf8f2"/><text x="70" y="180" font-family="Georgia" font-size="58" fill="#28594e">Beautiful glass.</text><text x="70" y="255" font-family="Georgia" font-size="58" fill="#28594e">Made yours.</text><text x="70" y="380" font-family="sans-serif" font-size="26" fill="#28594e">Design. Color. Create.</text><text x="70" y="550" font-family="sans-serif" font-size="40" fill="#28594e">Stainora</text></svg>`,
  ),
)
  .composite([
    {
      input: await sharp(Buffer.from(logoSVG)).resize(65, 76).png().toBuffer(),
      left: 70,
      top: 425,
    },
    {
      input: await sharp(Buffer.from(svgMarkup(p)))
        .resize(480, 480)
        .png()
        .toBuffer(),
      left: 670,
      top: 75,
    },
  ])
  .png()
  .toFile('public/images/social-preview.png');
await writeFile('public/favicon.svg', logoSVG);
await writeFile('public/images/stainora-mark.svg', logoSVG);
await sharp(Buffer.from(logoSVG))
  .resize(180, 180, { fit: 'contain', background: '#faf8f2' })
  .png()
  .toFile('public/apple-touch-icon.png');
console.log(
  `Generated previews, PNGs, share cards and validation reports for ${patterns.length} original patterns.`,
);
