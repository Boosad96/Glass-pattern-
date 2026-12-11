import { coastalPatterns } from '../src/data/coastal-patterns';
import { validatePattern } from '../src/lib/geometry';
import { svgMarkup } from '../src/lib/svg';
import sharp from 'sharp';
import { writeFile, mkdir } from 'node:fs/promises';
await mkdir('artifacts', { recursive: true });
const thumbs = [];
for (const [i, p] of coastalPatterns.entries()) {
  const report = validatePattern(p);
  if (!report.valid) throw Error(p.id);
  thumbs.push({
    input: await sharp(Buffer.from(svgMarkup(p)))
      .resize(350, 350)
      .png()
      .toBuffer(),
    left: i * 370 + 10,
    top: 10,
  });
}
await sharp({ create: { width: 1110, height: 370, channels: 4, background: '#faf8f2' } })
  .composite(thumbs)
  .png()
  .toFile('artifacts/coastal-review.png');
await writeFile(
  'artifacts/coastal-review.json',
  JSON.stringify(
    {
      reviewDate: '2026-12-11',
      reviewScope:
        'Codex digital geometry and visual composition review for free publication; not physical fabrication or professional craft signoff',
      decision:
        'Three distinct hand-authored free coastal compositions. Removed the narrow upper-sail division after identifying a 21.4-degree tip. Long panel joints and the 12 mm mast require maker review as disclosed in construction notes.',
      patterns: coastalPatterns.map((p) => ({
        ...validatePattern(p),
        pieces: p.pieces.length,
        widthMM: p.widthMM,
        minWidthMM: p.minWidthMM,
        free: p.free,
      })),
    },
    null,
    2,
  ),
);
