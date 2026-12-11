import type { Pattern, Point } from '../lib/types';
const sky = '#c8ddd7',
  sea = '#4d8b99',
  deep = '#31596c',
  cream = '#f2e5c2',
  red = '#bc684d',
  gold = '#dfb956';
const rect = (x: number, y: number, w: number, h: number): Point[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
type Shape = [string, Point[], string];
function design(
  id: string,
  title: string,
  description: string,
  notes: string,
  shapes: Shape[],
): Pattern {
  return {
    id,
    slug: id,
    title,
    description,
    category: 'coastal',
    tags: ['coastal', 'window-panels'],
    difficulty: 'Intermediate',
    widthMM: 300,
    heightMM: 300,
    minWidthMM: 300,
    boundary: rect(0, 0, 100, 100),
    pieces: shapes.map(([id, points, color]) => ({ id, points, color })),
    palette: [...new Set(shapes.map((shape) => shape[2]))],
    notes:
      'Digitally reviewed concept; not physically tested. Use the 300 mm screening size or larger and consult a maker about frame support. ' +
      notes +
      ' Leading width is a preview, not a foil or came allowance. Print at 100% and measure the calibration square.',
    license: 'Personal and small-scale handmade use; no redistribution of digital files.',
    provenance:
      'Original hand-authored polygon composition for Stainora, December 11, 2026. No third-party image or pattern used.',
    validation: 'Digitally validated',
    version: 1,
    created: '2026-12-11',
    modified: '2026-12-11',
    free: true,
  };
}
export const coastalPatterns: Pattern[] = [
  design(
    'harbor-lantern',
    'Harbor lantern',
    'A striped lighthouse with an amber lantern above blue water and a broad stone path. The roof, lantern and widening tower are separate editable pieces.',
    'The lantern panes are 36 mm wide at 300 mm. Review roof tips and reinforce the long horizontal joins; the design is a framed panel, not hanging-hardware guidance.',
    [
      [
        'sky-left',
        [
          [0, 0],
          [50, 0],
          [50, 12],
          [38, 24],
          [0, 24],
        ],
        sky,
      ],
      [
        'sky-right',
        [
          [50, 0],
          [100, 0],
          [100, 24],
          [62, 24],
          [50, 12],
        ],
        '#a5c4c6',
      ],
      [
        'roof',
        [
          [38, 24],
          [50, 12],
          [62, 24],
        ],
        red,
      ],
      ['sky-mid-left', rect(0, 24, 38, 16), sky],
      ['lantern-left', rect(38, 24, 12, 16), gold],
      ['lantern-right', rect(50, 24, 12, 16), '#eedb8d'],
      ['sky-mid-right', rect(62, 24, 38, 16), '#a5c4c6'],
      [
        'sky-low-left',
        [
          [0, 40],
          [40, 40],
          [37, 64],
          [0, 64],
        ],
        sky,
      ],
      [
        'sky-low-right',
        [
          [60, 40],
          [100, 40],
          [100, 64],
          [63, 64],
        ],
        '#a5c4c6',
      ],
      [
        'tower-top',
        [
          [40, 40],
          [60, 40],
          [61.5, 52],
          [38.5, 52],
        ],
        cream,
      ],
      [
        'tower-stripe',
        [
          [38.5, 52],
          [61.5, 52],
          [63, 64],
          [37, 64],
        ],
        red,
      ],
      [
        'tower-base',
        [
          [37, 64],
          [63, 64],
          [65, 80],
          [35, 80],
        ],
        cream,
      ],
      [
        'water-left',
        [
          [0, 64],
          [37, 64],
          [35, 80],
          [0, 80],
        ],
        sea,
      ],
      [
        'water-right',
        [
          [63, 64],
          [100, 64],
          [100, 80],
          [65, 80],
        ],
        deep,
      ],
      [
        'shore-left',
        [
          [0, 80],
          [35, 80],
          [28, 100],
          [0, 100],
        ],
        '#77916b',
      ],
      [
        'path',
        [
          [35, 80],
          [65, 80],
          [72, 100],
          [28, 100],
        ],
        '#c9b58c',
      ],
      [
        'shore-right',
        [
          [65, 80],
          [100, 80],
          [100, 100],
          [72, 100],
        ],
        '#5a775f',
      ],
    ],
  ),
  design(
    'quiet-sail',
    'Quiet sail',
    'Two pale sails rise over a copper hull in a quiet teal harbor. Unequal sails and angled water pieces give each part a clear cutting boundary.',
    'The mast is 12 mm wide at 300 mm and needs particular care. Review tapered sail tips and hull corners before cutting; do not scale below the stated screening size.',
    [
      ['high-sky', rect(0, 0, 100, 15), sky],
      [
        'sky-left',
        [
          [0, 15],
          [58, 15],
          [18, 65],
          [0, 65],
        ],
        '#b4d1ce',
      ],
      [
        'main-sail',
        [
          [58, 15],
          [58, 65],
          [18, 65],
        ],
        cream,
      ],
      ['mast', rect(58, 15, 4, 50), deep],
      [
        'sky-right',
        [
          [62, 15],
          [100, 15],
          [100, 65],
          [88, 65],
          [62, 27],
        ],
        sky,
      ],
      [
        'small-sail',
        [
          [62, 27],
          [88, 65],
          [62, 65],
        ],
        '#f5efdc',
      ],
      [
        'water-left',
        [
          [0, 65],
          [12, 65],
          [25, 80],
          [0, 80],
        ],
        sea,
      ],
      [
        'hull-left',
        [
          [12, 65],
          [58, 65],
          [52, 80],
          [25, 80],
        ],
        red,
      ],
      [
        'hull-right',
        [
          [58, 65],
          [92, 65],
          [78, 80],
          [52, 80],
        ],
        '#944d3f',
      ],
      [
        'water-right',
        [
          [92, 65],
          [100, 65],
          [100, 80],
          [78, 80],
        ],
        sea,
      ],
      [
        'foreground-left',
        [
          [0, 80],
          [25, 80],
          [36, 100],
          [0, 100],
        ],
        deep,
      ],
      [
        'reflection',
        [
          [25, 80],
          [78, 80],
          [66, 100],
          [36, 100],
        ],
        '#83b6b5',
      ],
      [
        'foreground-right',
        [
          [78, 80],
          [100, 80],
          [100, 100],
          [66, 100],
        ],
        '#467989',
      ],
    ],
  ),
  design(
    'sunlit-inlet',
    'Sunlit inlet',
    'A faceted amber sun meets the horizon above a pale inlet. Four sky pieces frame the sun, while offset shoreline seams separate water from sand.',
    'Inspect the sun-to-horizon junction and support the horizontal seam in a suitable frame. Broad pieces simplify handling but do not constitute physical testing or structural certification.',
    [
      [
        'sky-left',
        [
          [0, 0],
          [35, 0],
          [35, 40],
          [30, 60],
          [0, 60],
        ],
        sky,
      ],
      [
        'sky-inner-left',
        [
          [35, 0],
          [50, 0],
          [50, 32],
          [35, 40],
        ],
        '#e9dfc6',
      ],
      [
        'sky-inner-right',
        [
          [50, 0],
          [65, 0],
          [65, 40],
          [50, 32],
        ],
        '#ecd5ae',
      ],
      [
        'sky-right',
        [
          [65, 0],
          [100, 0],
          [100, 60],
          [70, 60],
          [65, 40],
        ],
        '#b4d1ce',
      ],
      [
        'sun-left',
        [
          [30, 60],
          [35, 40],
          [50, 32],
          [50, 60],
        ],
        gold,
      ],
      [
        'sun-right',
        [
          [50, 32],
          [65, 40],
          [70, 60],
          [50, 60],
        ],
        '#d38a46',
      ],
      [
        'water-left',
        [
          [0, 60],
          [40, 60],
          [40, 78],
          [0, 72],
        ],
        sea,
      ],
      [
        'water-middle',
        [
          [40, 60],
          [75, 60],
          [75, 70],
          [40, 78],
        ],
        '#8ab8b1',
      ],
      [
        'water-right',
        [
          [75, 60],
          [100, 60],
          [100, 75],
          [75, 70],
        ],
        deep,
      ],
      [
        'sand-left',
        [
          [0, 72],
          [40, 78],
          [24, 100],
          [0, 100],
        ],
        '#d7bb82',
      ],
      [
        'sand-middle',
        [
          [40, 78],
          [75, 70],
          [72, 100],
          [24, 100],
        ],
        cream,
      ],
      [
        'sand-right',
        [
          [75, 70],
          [100, 75],
          [100, 100],
          [72, 100],
        ],
        '#c8a46b',
      ],
    ],
  ),
];
