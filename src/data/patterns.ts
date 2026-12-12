import { seasonalPatterns } from './seasonal-patterns';
import { designFamily } from './design-families';
import { coastalPatterns } from './coastal-patterns';
import type { Pattern, Point, Piece } from '../lib/types';
import { clipCell } from '../lib/geometry';
export const palettes = {
  'Meadow light': ['#e3b64b', '#f3dc91', '#85986b', '#426b58', '#eee7cc', '#d78340'],
  'Coastal calm': ['#347d86', '#78afb0', '#c6d8c5', '#eee7cc', '#315d70', '#d6ad68'],
  'Rose garden': ['#c27373', '#e7b4a2', '#e8d9bd', '#70856c', '#435c52', '#bb864e'],
  'Autumn glow': ['#be603a', '#db9342', '#f0ce6d', '#667345', '#ded5ae', '#8a4535'],
};
const circle = (n: number): Point[] =>
  Array.from({ length: n }, (_, i) => [
    50 + 47 * Math.cos((i * 2 * Math.PI) / n),
    50 + 47 * Math.sin((i * 2 * Math.PI) / n),
  ]);
const square: Point[] = [
  [3, 3],
  [97, 3],
  [97, 97],
  [3, 97],
];
function bloom(n: number, phase: number): { pieces: Piece[]; boundary: Point[] } {
  const count = n * 4,
    boundary = circle(count),
    inner = Array.from({ length: count }, (_, i): Point => {
      const a = (i * 2 * Math.PI) / count;
      const radius = 25 + 8 * Math.sin((i * Math.PI) / 4 + phase) ** 2;
      return [50 + radius * Math.cos(a), 50 + radius * Math.sin(a)];
    });
  let pieces: Piece[] = [];
  for (let j = 0; j < n; j++) {
    const k = j * 4;
    const arc = Array.from({ length: 5 }, (_, i) => inner[(k + i) % count]);
    pieces.push({ id: `p${pieces.length + 1}`, points: [[50, 50], ...arc], color: '' });
    pieces.push({
      id: `p${pieces.length + 1}`,
      points: [...arc, ...Array.from({ length: 5 }, (_, i) => boundary[(k + 4 - i) % count])],
      color: '',
    });
  }
  return { pieces, boundary };
}
function mosaic(sites: Point[], round = false) {
  const boundary = round ? circle(40) : square;
  return {
    boundary,
    pieces: sites
      .map((site, i) => ({
        id: `p${i + 1}`,
        points: sites.reduce(
          (poly, other, j) => (j === i ? poly : clipCell(poly, site, other)),
          boundary,
        ),
        color: '',
      }))
      .filter((piece) => piece.points.length >= 3)
      .map((piece, i) => ({ ...piece, id: `p${i + 1}` })),
  };
}
function mountainPanel(shift: number) {
  const boundary: Point[] = [
    [0, 0],
    [100, 0],
    [100, 100],
    [0, 100],
  ];
  const ridge: Point[] = [
    [0, 64],
    [28, 25 + shift],
    [50, 58],
    [70, 35 - shift],
    [100, 64],
  ];
  const pieces: Piece[] = [];
  for (let i = 0; i < 4; i++) {
    const a = ridge[i],
      b = ridge[i + 1];
    pieces.push({ id: `sky${i}`, points: [[a[0], 0], [b[0], 0], b, a], color: '' });
  }
  for (let i = 0; i < 4; i++) {
    const a = ridge[i],
      b = ridge[i + 1],
      c: Point = [b[0], 100],
      d: Point = [a[0], 100];
    pieces.push(
      { id: `peak${i}`, points: [a, b, d], color: '' },
      { id: `base${i}`, points: [b, c, d], color: '' },
    );
  }
  return { boundary, pieces };
}
function wingStudy(shift = 0) {
  const left: Point[] = [
    [47, 29],
    [27, 6 + shift],
    [8, 4],
    [1, 20],
    [5, 39],
    [24, 53],
    [5, 64],
    [5, 83],
    [20, 96 - shift],
    [38, 88],
    [45, 58],
  ];
  const hub: Point = [39, 48];
  const pieces: Piece[] = [];
  for (const [a, b] of [
    [0, 2],
    [2, 4],
    [4, 6],
    [6, 8],
    [8, 10],
    [10, 11],
  ]) {
    const arc = Array.from({ length: b - a + 1 }, (_, i) => left[(a + i) % left.length]);
    pieces.push({ id: `left${a}`, points: [hub, ...arc], color: '' });
  }
  const right = pieces.map((piece, i) => ({
    id: `right${i}`,
    points: piece.points.map(([x, y]): Point => [100 - x, y]).reverse(),
    color: '',
  }));
  const body: Point[] = [
    [47, 19],
    [53, 19],
    [53, 29],
    [55, 58],
    [50, 84],
    [45, 58],
    [47, 29],
  ];
  const boundary: Point[] = [
    [47, 19],
    [53, 19],
    ...left.map(([x, y]): Point => [100 - x, y]),
    [50, 84],
    ...left.slice().reverse(),
  ];
  return { boundary, pieces: [...pieces, ...right, { id: 'body', points: body, color: '' }] };
}
const butterfly = (s: number): Point[] => [
  [50, 15],
  [50, 36],
  [50, 60],
  [50, 85],
  [24 - s, 25],
  [14, 45],
  [27, 62],
  [33, 84],
  [76 + s, 25],
  [86, 45],
  [73, 62],
  [67, 84],
  [6, 8],
  [94, 8],
  [7, 92],
  [93, 92],
];
const leaf = (s: number): Point[] => [
  [50, 12],
  [39, 27],
  [62, 29],
  [28, 46],
  [51 + s, 47],
  [73, 49],
  [33, 68],
  [61, 68],
  [50, 88],
  [9, 19],
  [89, 19],
  [10, 83],
  [89, 82],
];
const bird = (s: number): Point[] => [
  [45, 18],
  [60, 29],
  [46, 42],
  [31, 48],
  [16, 58],
  [49 + s, 62],
  [72, 51],
  [85, 36],
  [71, 75],
  [38, 83],
  [12, 18],
  [88, 12],
  [12, 90],
  [90, 90],
];
function heartStudy() {
  const boundary: Point[] = [
    [50, 24],
    [25, 5],
    [7, 15],
    [0, 35],
    [10, 60],
    [50, 98],
    [90, 60],
    [100, 35],
    [93, 15],
    [75, 5],
  ];
  return {
    boundary,
    pieces: boundary.map((p, i) => ({
      id: `heart${i}`,
      points: [[50, 45] as Point, p, boundary[(i + 1) % boundary.length]],
      color: '',
    })),
  };
}
function firStudy() {
  const boundary: Point[] = [
    [50, 0],
    [100, 80],
    [60, 80],
    [60, 100],
    [40, 100],
    [40, 80],
    [0, 80],
  ];
  const shapes: Point[][] = [
    [
      [50, 0],
      [70, 32],
      [30, 32],
    ],
    [
      [30, 32],
      [70, 32],
      [15, 56],
    ],
    [
      [70, 32],
      [85, 56],
      [15, 56],
    ],
    [
      [15, 56],
      [85, 56],
      [50, 80],
    ],
    [
      [15, 56],
      [50, 80],
      [0, 80],
    ],
    [
      [85, 56],
      [100, 80],
      [50, 80],
    ],
    [
      [40, 80],
      [60, 80],
      [60, 100],
      [40, 100],
    ],
  ];
  return { boundary, pieces: shapes.map((points, i) => ({ id: `fir${i}`, points, color: '' })) };
}
function archStudy() {
  const arc: Point[] = Array.from({ length: 9 }, (_, i) => [
    50 + 50 * Math.cos(Math.PI + (i * Math.PI) / 8),
    50 + 50 * Math.sin(Math.PI + (i * Math.PI) / 8),
  ]);
  const boundary: Point[] = [[0, 100], ...arc, [100, 100]];
  const hub: Point = [50, 100];
  return {
    boundary,
    pieces: Array.from({ length: boundary.length - 1 }, (_, i) => ({
      id: `arch${i}`,
      points: [hub, boundary[i], boundary[i + 1]],
      color: '',
    })),
  };
}
const seeds: [string, string, string, string, ReturnType<typeof bloom>, number][] = [
  [
    'golden-bloom',
    'Golden bloom',
    'flowers',
    'A sunlit rosette with honey-colored petals and a soft sage border. Its repeating rhythm makes a thoughtful color study.',
    bloom(8, 0),
    0,
  ],
  [
    'alpine-morning',
    'Alpine morning',
    'geometric',
    'Amber peaks meet an open blue sky in this angular mountain mosaic. Broad cells make color planning easy.',
    mountainPanel(0),
    1,
  ],
  [
    'painted-wings',
    'Painted wings',
    'butterflies',
    'A symmetrical mosaic inspired by butterfly wings, with a narrow central body and jewel-like side panels.',
    wingStudy(0),
    2,
  ],
  [
    'fern-and-light',
    'Fern & light',
    'botanical',
    'A vertical rhythm of leafy green facets, designed as an abstract botanical window panel.',
    mosaic(leaf(0)),
    0,
  ],
  [
    'daisy-day',
    'Daisy day',
    'flowers',
    'Six broad petals turn around a quiet center in this simple circular flower study.',
    bloom(6, 0.6),
    0,
  ],
  [
    'blue-hour',
    'Blue hour',
    'geometric',
    'Cool blue facets descend into warm earth tones in a compact landscape-inspired panel.',
    mountainPanel(5),
    1,
  ],
  [
    'rose-window',
    'Rose window',
    'flowers',
    'Ten slender radial petals create an intricate rose-inspired wheel for careful cutters.',
    bloom(10, 0.2),
    2,
  ],
  [
    'little-wren',
    'Little wren',
    'birds',
    'An angular study of a perched garden bird. Read the bird as a suggestion built from colored facets.',
    mosaic(bird(0)),
    3,
  ],
  [
    'amber-leaf',
    'Amber leaf',
    'botanical',
    'Warm leaf-like shapes build a small autumn window with a central golden vein.',
    mosaic(leaf(5)),
    3,
  ],
  [
    'monarch-study',
    'Monarch study',
    'butterflies',
    'Orange and cream wing-like cells form a mirrored butterfly study with a bold dark center.',
    wingStudy(4),
    3,
  ],
  [
    'winter-star',
    'Winter star',
    'seasonal',
    'An eight-point color rhythm for a winter window. Alternate pale and deep blues to bring out the star.',
    bloom(8, 1.1),
    1,
  ],
  [
    'petal-pink',
    'Petal pink',
    'flowers',
    'A soft pink five-petal rosette with a generous outer rim and an inviting, simple rhythm.',
    bloom(5, 0),
    2,
  ],
  [
    'tidal-window',
    'Tidal window',
    'geometric',
    'A flowing offset grid inspired by the meeting of shallow water and sand.',
    mosaic([
      [15, 15],
      [48, 15],
      [82, 15],
      [23, 48],
      [60, 43],
      [87, 58],
      [12, 80],
      [43, 84],
      [76, 88],
    ]),
    1,
  ],
  [
    'garden-orbit',
    'Garden orbit',
    'botanical',
    'A circular arrangement of leafy facets with space to experiment with alternating greens.',
    mosaic(leaf(-4), true),
    0,
  ],
  [
    'sunflower-hour',
    'Sunflower hour',
    'flowers',
    'Twelve golden petals radiate into a warm border. A detailed design for patient color exploration.',
    bloom(12, 0.4),
    3,
  ],
  [
    'swallow-sky',
    'Swallow sky',
    'birds',
    'A blue and amber flight-inspired mosaic with long diagonal shapes and an open sky.',
    mosaic(bird(6)),
    1,
  ],
  [
    'solstice',
    'Solstice',
    'seasonal',
    'A warm sixfold sun wheel to brighten a short winter day or celebrate midsummer.',
    bloom(6, 1.1),
    3,
  ],
  [
    'copper-wings',
    'Copper wings',
    'butterflies',
    'Copper and green cells create a compact wing study within a circular boundary.',
    mosaic(butterfly(-3), true),
    0,
  ],
  [
    'desert-ridge',
    'Desert ridge',
    'geometric',
    'A broad angular ridge in terracotta, sand and muted olive, framed by a square border.',
    mountainPanel(-5),
    3,
  ],
  [
    'clover-circle',
    'Clover circle',
    'botanical',
    'A four-part botanical rosette with generous petal shapes and a calm circular frame.',
    bloom(4, 0.6),
    0,
  ],
  [
    'festival-light',
    'Festival light',
    'seasonal',
    'Nine repeating wedges create a festive lantern-like circle in warm pink and amber.',
    bloom(9, 0.9),
    2,
  ],
  [
    'dove-at-dawn',
    'Dove at dawn',
    'birds',
    'A pale abstract bird study arranged around a soft central wing and a warm morning sky.',
    mosaic(bird(-5), true),
    2,
  ],
  [
    'prairie-grid',
    'Prairie grid',
    'geometric',
    'A spare nine-cell grid with gently offset junctions, inspired by fields seen from above.',
    mosaic([
      [18, 18],
      [50, 18],
      [82, 18],
      [18, 50],
      [50, 50],
      [82, 50],
      [18, 82],
      [50, 82],
      [82, 82],
    ]),
    0,
  ],
  [
    'spring-wings',
    'Spring wings',
    'butterflies',
    'A cool blue circular wing study with pale highlights and balanced mirrored shapes.',
    mosaic(butterfly(2), true),
    1,
  ],
];
seeds.push(
  [
    'heart-of-light',
    'Heart of light',
    'valentines-day',
    'A faceted heart with two broad lobes and a pointed base. The central notch and tip require careful fabrication review.',
    heartStudy(),
    2,
  ],
  [
    'winter-fir',
    'Winter fir',
    'christmas',
    'A seven-piece evergreen silhouette built from triangular tiers and a small trunk. Try alternating textured greens for a winter window.',
    firStudy(),
    0,
  ],
  [
    'deco-fanfare',
    'Deco fanfare',
    'art-deco',
    'A radiating arch inspired by the geometry of Art Deco fanlights. Ten tapered facets form a structured panel; narrow meeting points need review.',
    archStudy(),
    3,
  ],
);
export const patterns: Pattern[] = seeds.map(
  ([id, title, category, description, geometry, pal], i) => {
    const palette = Object.values(palettes)[pal];
    return {
      id,
      slug: id,
      title,
      category,
      description,
      tags: [category, ...(geometry.pieces.length <= 12 ? ['beginner'] : []), 'suncatchers'],
      difficulty: geometry.pieces.length <= 12 ? 'Beginner' : 'Intermediate',
      widthMM: 250,
      heightMM: 250,
      minWidthMM: 250,
      pieces: geometry.pieces.map((p, j) => ({
        ...p,
        color: palette[(j * 3 + Math.floor(j / 2) + i) % palette.length],
      })),
      boundary: geometry.boundary,
      palette,
      notes:
        'Digital concept; fabrication review required. Inspect acute tips and concave cuts before choosing glass. The 250 mm minimum is a conservative digital screening size, not a physically verified minimum. Leading width is a preview, not a foil or came allowance.',
      license: 'Personal and small-scale handmade use; no redistribution of digital files.',
      provenance:
        'Original procedural polygon layout authored for Stainora. No third-party pattern or image used.',
      validation: 'Digitally validated',
      version: 1,
      created: '2026-12-08',
      modified: '2026-12-08',
      free: true,
    };
  },
);
patterns.push(...coastalPatterns, ...seasonalPatterns);
// Normalize the outline bounding box to precisely 100 x 100 design units.
for (const p of patterns) {
  const xs = p.boundary.map((v) => v[0]),
    ys = p.boundary.map((v) => v[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  const normalize = (v: Point): Point => [
    Math.round((((v[0] - x) * 100) / w) * 1e6) / 1e6,
    Math.round((((v[1] - y) * 100) / h) * 1e6) / 1e6,
  ];
  if (['alpine-morning', 'blue-hour', 'desert-ridge'].includes(p.id)) p.tags.push('mountains');
  if (['solstice', 'winter-star'].includes(p.id)) p.tags.push('sun-moon');
  if (['prairie-grid', 'tidal-window', 'fern-and-light', 'deco-fanfare'].includes(p.id))
    p.tags.push('window-panels');
  if (['garden-orbit', 'tidal-window', 'copper-wings'].includes(p.id)) p.tags.push('abstract');
  if (['winter-fir', 'heart-of-light'].includes(p.id)) p.tags.push('seasonal');
  p.boundary = p.boundary.map(normalize);
  p.pieces = p.pieces.map((piece) => ({ ...piece, points: piece.points.map(normalize) }));
  if (['alpine-morning', 'blue-hour', 'desert-ridge'].includes(p.id))
    p.pieces = p.pieces.map((piece, i) => ({
      ...piece,
      color: i < 4 ? p.palette[3] : p.palette[[0, 4, 5, 2][i % 4]],
    }));
  if (['painted-wings', 'monarch-study'].includes(p.id)) {
    const glass = ['#d7943f', '#eec765', '#516e89', '#779ea2', '#bb7049', '#e8d8a5'];
    p.pieces = p.pieces.map((piece, i) => ({
      ...piece,
      color: i === 12 ? '#466252' : glass[i % 6],
    }));
  }
}
export const categories = [
  [
    'halloween',
    'Halloween stained glass patterns',
    'Original pumpkin, ghost and bat panels with broad faceted pieces. Digitally validated; physical testing unverified.',
  ],
  [
    'easter',
    'Easter stained glass patterns',
    'A ribbon egg and meadow bunny for spring color experiments. Review all cut shapes at full size.',
  ],
  [
    'animals',
    'Animal stained glass patterns',
    'Original woodland and companion-animal panels with simplified polygon details.',
  ],
  [
    'insects',
    'Insect stained glass patterns',
    'Broad-winged insect studies for transparent and textured glass.',
  ],
  ['free', 'All free patterns', 'Original designs, ready for your colors.'],
  [
    'beginner',
    'A gentle place to start',
    'Simpler layouts with twelve pieces or fewer. Digital difficulty is a guide, not a fabrication guarantee.',
  ],
  ['geometric', 'Beautiful by design', 'Clean lines, mountain mosaics and balanced window panels.'],
  [
    'flowers',
    'Flowers in a new light',
    'Rosettes and radiant petals for a little everyday sunshine.',
  ],
  [
    'butterflies',
    'Let your colors take flight',
    'Symmetrical, wing-inspired mosaics and jewel tones.',
  ],
  [
    'coastal',
    'Coastal stained glass patterns',
    'Original coastal panels including a striped lighthouse, a quiet sailboat and a faceted sunlit inlet. Each uses a distinct cut layout at a 300 mm digital screening size. Review framing, long seams and the sailboat mast before fabrication.',
  ],
  ['birds', 'A window into the garden', 'Angular interpretations of familiar garden birds.'],
  ['botanical', 'Bring the outside in', 'Leafy facets, quiet greens and organic rhythms.'],
  ['seasonal', 'Mark the moment', 'Small celebrations of the changing seasons.'],
  [
    'mountains',
    'A landscape in the light',
    'Angular peaks and quiet valleys. Contrast pale sky glass with deeper mountain facets, and inspect tapered tips before cutting.',
  ],
  [
    'sun-moon',
    'A little celestial light',
    'Sun wheels and cool night-sky rosettes for changing light. These geometric celestial studies explore radial symmetry rather than realistic astronomy.',
  ],
  [
    'suncatchers',
    'Small windows of color',
    'Freestanding digital outlines to explore in a sunny window. Hanging hardware and structural suitability require a maker’s review.',
  ],
  [
    'window-panels',
    'Frame a different view',
    'Grids, leafy mosaics and a radiating arch for decorative window projects. Account for framing and came beyond the pattern dimensions.',
  ],
  [
    'abstract',
    'Let color lead the way',
    'Shape and rhythm take the lead in these abstract layouts. Experiment with repeated colors and quiet neutral pieces.',
  ],
  [
    'christmas',
    'A little winter tradition',
    'An original evergreen silhouette in layered facets. Plan hanging, foil or came, and small tips with an experienced glass maker.',
  ],
  [
    'valentines-day',
    'Made with a little heart',
    'An original faceted heart to personalize with rose, amber or a favorite color. Inspect the central notch before fabrication.',
  ],
  [
    'art-deco',
    'A fanfare of light',
    'An original radiating arch inspired by Art Deco geometry. No historic or commercial pattern has been copied.',
  ],
] as const;
export const getPattern = (id: string) => patterns.find((p) => p.id === id);
export const inCategory = (p: Pattern, c: string) => c === 'free' || p.tags.includes(c);

// Small or identical collections remain useful navigation, but are not separate search targets.
export const indexableCategory = (category: string) => {
  const count = new Set(
    patterns.filter((p) => inCategory(p, category)).map((p) => designFamily(p.id)),
  ).size;
  return count >= 3 && count < new Set(patterns.map((p) => designFamily(p.id))).size;
};
