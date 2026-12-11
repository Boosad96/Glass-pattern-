/** Deterministic curated composition studies. Outputs are quarantined FREE design drafts, never automatically published. */
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { clipCell, validatePattern } from '../src/lib/geometry';
import { svgMarkup } from '../src/lib/svg';
import type { Pattern, Point } from '../src/lib/types';
const destination = resolve(process.argv[2] || '.private-candidates');
if (
  destination.includes('/public') ||
  destination.includes('/src') ||
  destination.includes('/dist')
)
  throw Error('Use a private candidate directory, never a public build path');
await mkdir(destination, { recursive: true });
const studies: { id: string; title: string; intent: string; sites: Point[] }[] = [
  {
    id: 'rising-stair',
    title: 'Rising stair',
    intent: 'An ascending diagonal of warm focal panes against quieter lower corners.',
    sites: [
      [10, 82],
      [26, 68],
      [42, 54],
      [58, 40],
      [74, 26],
      [90, 12],
      [12, 16],
      [18, 40],
      [80, 80],
    ],
  },
  {
    id: 'harbor-lights',
    title: 'Harbor lights',
    intent: 'A low horizontal band anchors three tall upper lights.',
    sites: [
      [16, 20],
      [50, 12],
      [84, 20],
      [12, 68],
      [38, 72],
      [64, 68],
      [88, 72],
      [50, 94],
    ],
  },
  {
    id: 'offset-courtyard',
    title: 'Offset courtyard',
    intent: 'An off-center core surrounded by deliberately unequal courtyard panels.',
    sites: [
      [36, 42],
      [12, 12],
      [50, 9],
      [85, 15],
      [90, 47],
      [82, 82],
      [50, 90],
      [14, 84],
      [10, 48],
    ],
  },
  {
    id: 'ridge-crossing',
    title: 'Ridge crossing',
    intent: 'Two angular ridges cross between broad open corner panes.',
    sites: [
      [12, 10],
      [90, 10],
      [12, 90],
      [90, 90],
      [28, 32],
      [48, 48],
      [70, 66],
      [28, 68],
      [68, 28],
    ],
  },
  {
    id: 'three-beacons',
    title: 'Three beacons',
    intent: 'Three separated focal panes create a triangular rhythm in a rectangular border.',
    sites: [
      [26, 25],
      [76, 30],
      [50, 76],
      [5, 5],
      [50, 4],
      [96, 4],
      [6, 51],
      [96, 56],
      [8, 95],
      [94, 94],
    ],
  },
  {
    id: 'quiet-horizon',
    title: 'Quiet horizon',
    intent: 'Wide low pieces contrast with a cluster of upright sky panes.',
    sites: [
      [12, 14],
      [35, 18],
      [62, 12],
      [87, 20],
      [18, 46],
      [52, 42],
      [84, 49],
      [25, 80],
      [75, 85],
    ],
  },
  {
    id: 'river-turn',
    title: 'River turn',
    intent: 'A bending chain of focal panes traverses broad contrasting banks.',
    sites: [
      [10, 7],
      [32, 24],
      [54, 30],
      [65, 52],
      [56, 73],
      [78, 92],
      [9, 51],
      [15, 91],
      [94, 14],
      [94, 62],
    ],
  },
  {
    id: 'split-compass',
    title: 'Split compass',
    intent: 'An off-axis central seam separates four directional groups.',
    sites: [
      [23, 18],
      [50, 9],
      [78, 19],
      [90, 50],
      [75, 77],
      [50, 92],
      [20, 78],
      [8, 50],
      [37, 43],
      [62, 57],
    ],
  },
  {
    id: 'corner-orbit',
    title: 'Corner orbit',
    intent: 'A small upper corner focal pane opens into increasingly broad lower planes.',
    sites: [
      [18, 18],
      [8, 38],
      [38, 8],
      [43, 30],
      [30, 48],
      [68, 20],
      [62, 56],
      [20, 80],
      [82, 86],
      [90, 45],
    ],
  },
  {
    id: 'folded-banner',
    title: 'Folded banner',
    intent: 'A central folded strip contrasts with staggered side panels.',
    sites: [
      [45, 9],
      [57, 29],
      [43, 49],
      [56, 69],
      [44, 91],
      [10, 18],
      [16, 53],
      [10, 87],
      [90, 15],
      [84, 50],
      [91, 86],
    ],
  },
  {
    id: 'sunlit-steps',
    title: 'Sunlit steps',
    intent: 'Broad stepped panes climb from lower left to upper right.',
    sites: [
      [15, 85],
      [37, 72],
      [57, 56],
      [73, 35],
      [88, 12],
      [13, 15],
      [17, 47],
      [48, 14],
      [87, 83],
      [58, 92],
    ],
  },
  {
    id: 'open-gallery',
    title: 'Open gallery',
    intent: 'Four differently sized room-like panes sit inside a staggered perimeter.',
    sites: [
      [32, 30],
      [65, 27],
      [28, 64],
      [67, 67],
      [8, 8],
      [51, 5],
      [93, 10],
      [6, 47],
      [94, 47],
      [10, 93],
      [47, 95],
      [93, 92],
    ],
  },
];
const colors = ['#e5b746', '#9cb4a1', '#317a82', '#efddaa', '#315f4e', '#c77942'];
const reports = [];
const thumbs = [];
for (const study of studies) {
  const boundary: Point[] = [
    [0, 0],
    [100, 0],
    [100, 100],
    [0, 100],
  ];
  const pieces = study.sites.map((site, i) => {
    let points = boundary;
    for (let j = 0; j < study.sites.length; j++)
      if (i !== j) points = clipCell(points, site, study.sites[j]);
    return {
      id: 'pane-' + (i + 1),
      points: points.map((p) => p.map((n) => Math.round(n * 1e6) / 1e6) as Point),
      color: colors[i % colors.length],
    };
  });
  const pattern: Pattern = {
    id: study.id,
    slug: study.id,
    title: study.title,
    description: study.intent,
    category: 'geometric',
    tags: ['geometric', 'window-panels'],
    difficulty: 'Intermediate',
    widthMM: 300,
    heightMM: 300,
    minWidthMM: 300,
    pieces,
    boundary,
    palette: colors,
    notes:
      'DRAFT: not released. Review all joints, angles and narrow pieces at full printed size. No physical fabrication has been performed. No cutting allowance is included.',
    license: 'Draft; not approved for distribution.',
    provenance:
      'Original deterministic composition study authored for Stainora from explicitly curated sites; no external pattern traced.',
    validation: 'Digitally validated',
    version: 1,
    created: '2026-12-10',
    modified: '2026-12-10',
    free: true,
  };
  const report = validatePattern(pattern);
  reports.push({
    id: pattern.id,
    valid: report.valid,
    warnings: report.warnings,
    status: 'draft-unapproved',
  });
  if (!report.valid) throw Error(study.id + ': ' + report.errors.join(','));
  await writeFile(resolve(destination, study.id + '.json'), JSON.stringify(pattern, null, 2));
  await writeFile(resolve(destination, study.id + '.svg'), svgMarkup(pattern));
  thumbs.push({
    input: await sharp(Buffer.from(svgMarkup(pattern)))
      .resize(260, 260)
      .png()
      .toBuffer(),
    left: (thumbs.length % 4) * 300 + 20,
    top: Math.floor(thumbs.length / 4) * 300 + 20,
  });
}
await sharp({ create: { width: 1200, height: 900, channels: 4, background: '#faf8f2' } })
  .composite(thumbs)
  .png()
  .toFile(resolve(destination, 'draft-contact-sheet.png'));
await writeFile(
  resolve(destination, 'manifest.json'),
  JSON.stringify(
    {
      generated: studies.length,
      approved: 0,
      published: 0,
      referralEligible: 0,
      geometryIsPrivate: false,
      reports,
    },
    null,
    2,
  ),
);
console.log(
  `Generated ${studies.length} unpublished FREE draft studies and a contact sheet in ${destination}. None are approved, published or counted toward the unique-design release target.`,
);
