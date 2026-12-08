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
        'Original procedural polygon layout authored for GlassPattern Studio. No third-party pattern or image used.',
      validation: 'Digitally validated',
      version: 1,
      created: '2026-12-08',
      modified: '2026-12-08',
      free: true,
    };
  },
);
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
  ['birds', 'A window into the garden', 'Angular interpretations of familiar garden birds.'],
  ['botanical', 'Bring the outside in', 'Leafy facets, quiet greens and organic rhythms.'],
  ['seasonal', 'Mark the moment', 'Small celebrations of the changing seasons.'],
] as const;
export const getPattern = (id: string) => patterns.find((p) => p.id === id);
export const inCategory = (p: Pattern, c: string) => c === 'free' || p.tags.includes(c);
