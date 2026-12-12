import { workshopGuides } from './workshop-guides';
export const guides = [
  {
    slug: 'choosing-your-first-pattern',
    published: '2026-12-08',
    modified: '2026-12-08',
    title: 'Small beginnings, beautiful results.',
    subtitle: 'How to choose your first stained glass pattern',
    description:
      'Choose a manageable first design by looking at piece shape, size and cutting complexity, not just piece count.',
    image: 'prairie-grid',
    minutes: 4,
    sections: [
      [
        'Look at shapes before you count them',
        'A nine-piece pattern with deep inside curves may be harder than a sixteen-piece design with broad, straight edges. Look for generous pieces, gentle curves and clear junctions. The beginner label in this library means twelve pieces or fewer; it is a browsing aid, not proof that a design is easy to fabricate.',
      ],
      [
        'Give your first project some room',
        'Choose a modest panel with pieces large enough to hold and grind comfortably. In this library, 250 mm is a conservative digital screening size. It has not been verified at a workbench. Shrinking a template makes every tip narrower and every small piece more difficult to handle.',
      ],
      [
        'Inspect the whole journey',
        'Trace each boundary with a finger. Notice sharp points, narrow necks and concave edges. Ask an experienced maker how they would break out and grind those shapes before buying glass. Review whether the design suits copper foil, came or another method.',
      ],
      [
        'A useful first experiment',
        'Open Prairie grid in the studio and try just three colors. Download the numbered black-and-white template. Cut a paper version first, then discuss the full-size shapes and construction sequence with an instructor. Keep the original pattern as a reference.',
      ],
    ],
  },
  {
    slug: 'print-actual-size',
    published: '2026-12-08',
    modified: '2026-12-08',
    title: 'Your pattern, at just the right size.',
    subtitle: 'How to print a stained glass pattern at 100%',
    description:
      'Use actual-size printing, check the calibration square, and assemble overlapping tiles without changing the scale.',
    image: 'daisy-day',
    minutes: 5,
    sections: [
      [
        'Set the finished outline size in the studio',
        'Choose inches, centimeters or millimeters in the Size tab. Width and height stay proportional. The selected width describes the outer pattern boundary, not the finished frame or the amount of glass to purchase. Pattern borders are thin centerlines; they do not calculate a cut allowance for your construction technique.',
      ],
      [
        'Choose the paper you actually have',
        'Select US Letter, A4 or A3, then choose portrait or landscape. The PDF divides a large pattern into tiles with a configurable overlap. Pages reserve space for headers, alignment marks and a calibration square; it is normal for a 250 mm design to need multiple sheets.',
      ],
      [
        'Turn off automatic scaling',
        'In your PDF viewer, select Actual size or 100%. Disable Fit to page and Shrink oversized pages. Check that the printer uses the same paper size as the exported PDF. Browser print dialogs vary, so use the resulting physical measurement as the final check.',
      ],
      [
        'Measure the square before you cut',
        'Each pattern page includes a 25.4 mm (one inch) square. Measure both directions with a reliable ruler. If either side is wrong, resolve printer scaling before using the template. A correctly sized PDF can still print incorrectly.',
      ],
      [
        'Join the pages patiently',
        'Lay out tiles by their row and column labels. Align repeated pattern lines inside the overlap, then trim one sheet and tape it to its neighbor. Use corner marks as a guide. Recheck the assembled outer dimensions. The final page is a color reference, not another pattern tile.',
      ],
    ],
  },
  {
    slug: 'choosing-a-palette',
    published: '2026-12-08',
    modified: '2026-12-08',
    title: 'Colors that feel like you.',
    subtitle: 'A practical stained glass color-planning guide',
    description:
      'Build a simple palette around light, contrast and the character of your actual glass.',
    image: 'golden-bloom',
    minutes: 4,
    sections: [
      [
        'Start with the light',
        'Hold real glass samples in the window where the piece may hang. A pale transparent glass can feel very different against a shaded garden, bright sky or an interior wall. Browser previews are useful comparisons, but they do not predict transmission or spectral color.',
      ],
      [
        'Choose a quiet supporting color',
        'Pick one main hue, one lighter supporting color and a neutral. Repeating colors gives the eye somewhere to rest. For Golden bloom, try amber petals with a pale cream border and a few sage sections.',
      ],
      [
        'Check value as well as hue',
        'Two different colors may have similar brightness. A darker central piece can make a pale surrounding shape easier to read. Try the dark and backlit previews, then return to your physical samples before making a final choice.',
      ],
      [
        'Save a reference, not a recipe',
        'Export a PNG and a PDF color legend to keep with your notes. Hex colors identify the digital palette; they are not supplier stock numbers. Record manufacturer, glass code, texture, thickness and sheet orientation separately.',
      ],
    ],
  },
  {
    slug: 'reading-a-pattern',
    published: '2026-12-08',
    modified: '2026-12-08',
    title: 'Read the lines before you cut.',
    subtitle: 'Understanding a stained glass pattern',
    description:
      'Understand piece numbers, boundaries, construction notes and the limits of digital validation.',
    image: 'alpine-morning',
    minutes: 4,
    sections: [
      [
        'Each shape is a separate piece',
        'The studio stores closed polygons. Each polygon is selectable and receives its own number in a numbered export. A number identifies a shape, not a cutting order. Matching numbers between the template and color legend helps keep your plan organized.',
      ],
      [
        'A boundary is not a cut allowance',
        'The thin exported line is the shared geometric boundary. Foil thickness, came channels, solder joints and grinding change the required cut size. This application does not generate technique-specific offsets. Follow your instructor or material system’s method.',
      ],
      [
        'Read digital validation literally',
        'We check finite coordinates, polygon areas, duplicate vertices, crossings, overlapping areas, gaps and boundary coverage. Angle and narrow-span checks are screening heuristics. These checks do not prove that glass will break along a line, that a piece is strong, or that a completed panel is structurally suitable.',
      ],
      [
        'Physical testing is a different stage',
        'None of this initial library has been physically tested. Review deep curves, thin tips, junctions and support with a qualified maker. For architectural, load-bearing or outdoor installations, obtain appropriate professional guidance.',
      ],
    ],
  },
  {
    slug: 'resizing-patterns',
    published: '2026-12-08',
    modified: '2026-12-08',
    title: 'Give your idea the right proportions.',
    subtitle: 'Resize patterns without losing scale',
    description:
      'Convert units, preserve proportions and understand why shrinking affects fabrication difficulty.',
    image: 'clover-circle',
    minutes: 3,
    sections: [
      [
        'One inch is exactly 25.4 millimeters',
        'The studio stores sizes in millimeters and converts units for display. A 10-inch pattern is 254 mm wide. PDF coordinates use 72 points per inch. Changing the displayed unit does not change the underlying physical design.',
      ],
      [
        'Keep the proportions together',
        'The original designs are square or circular. Width and height stay equal when resized; rotating or mirroring keeps that ratio. Stretching one direction would change piece shapes and could introduce unfamiliar cutting challenges.',
      ],
      [
        'Small is not always easier',
        'Scaling to half the width reduces every linear feature by half and every piece area to one quarter. Narrow tips can become impractical even when the whole project seems comfortably sized. Recheck the smallest details at full size.',
      ],
      [
        'Separate pattern size from frame size',
        'The editor measures the pattern’s bounding outline. Borders, frames, came channels and hanging hardware may add to the finished dimensions. Plan these with the materials and construction method before cutting.',
      ],
    ],
  },
  {
    slug: 'numbering-and-materials',
    published: '2026-12-08',
    modified: '2026-12-08',
    title: 'A place for every little piece.',
    subtitle: 'Numbering patterns and estimating glass',
    description:
      'Use piece numbers and area estimates to organize a project without confusing area with purchase quantities.',
    image: 'fern-and-light',
    minutes: 3,
    sections: [
      [
        'Turn on numbers before printing',
        'Use the 123 control in the studio or Number every piece in Download. Numbers appear in the preview and PDF. Keep one uncut reference copy and label your paper templates so orientation remains clear.',
      ],
      [
        'Group by material',
        'The color legend groups piece numbers by their exact digital color. Replace digital hex labels with real supplier stock codes in your own notes. Similar-looking browser colors may represent quite different glass products.',
      ],
      [
        'Area is a starting point',
        'Selecting a piece shows its mathematical area in square centimeters at the current size. It does not include cutting waste, breakage, sheet borders, texture alignment or repeated motifs. Add an allowance based on your material and method; the app does not predict your purchase quantity.',
      ],
      [
        'Keep direction visible',
        'Some glass has a directional grain. Mark an arrow on paper templates before moving them to the sheet. Mirroring a design changes its orientation; ensure you use the intended face and keep your reference copy nearby.',
      ],
    ],
  },
  {
    slug: 'geometric-patterns',
    published: '2026-12-08',
    modified: '2026-12-08',
    title: 'The quiet beauty of a good line.',
    subtitle: 'Choosing geometric stained glass designs',
    description:
      'Explore broad facets, balanced grids and the practical tradeoffs of angular glass designs.',
    image: 'tidal-window',
    minutes: 3,
    sections: [
      [
        'Straight lines can still create sharp points',
        'Geometric designs are appealing because the structure is easy to see. But long triangles and very acute corners can be fragile. Compare the full-size shapes, not just the thumbnail.',
      ],
      [
        'Use repetition to your advantage',
        'In a simple grid, repeat a color along a diagonal or alternate light and dark cells. Try Prairie grid with three materials, then vary one cell to create a focal point. Save a project file so you can compare versions.',
      ],
      [
        'Let the seam become part of the design',
        'Dark leading changes how a geometric pattern reads. The seam slider approximates that visual effect. Exported cutting lines remain thin and do not account for the actual foil or came system.',
      ],
      [
        'Check junctions before fabrication',
        'Many edges meeting in one place can be difficult to assemble neatly. Review the plan with an instructor and choose a construction method appropriate to the panel size and use.',
      ],
    ],
  },
  {
    slug: 'tiled-printing',
    published: '2026-12-08',
    modified: '2026-12-08',
    title: 'A bigger idea, one sheet at a time.',
    subtitle: 'Assembling tiled stained glass PDFs',
    description:
      'Understand overlap, tile labels and alignment marks for large-format pattern printing.',
    image: 'winter-star',
    minutes: 3,
    sections: [
      [
        'Tiling preserves physical size',
        'The PDF exporter uses the requested millimeters, then clips that geometry into printable page regions. It never shrinks the whole pattern to fit one sheet. A large pattern therefore uses more paper.',
      ],
      [
        'Overlap is repeated geometry',
        'An overlap of 10 mm repeats a strip of the pattern on adjacent tiles. Align those identical shapes before taping. Larger overlaps offer more reference area but can add pages. Zero overlap uses fewer repeated areas and requires more careful alignment.',
      ],
      [
        'Read row and column labels',
        'Arrange tiles in a rectangle using the labels at the top of each page. The final color reference is separate. Empty-looking sections around a circular outline are intentional; the page grid covers its rectangular bounding box.',
      ],
      [
        'Make a test before a large print',
        'Print one page, measure its calibration square, and inspect line quality. When that check passes, print the rest using identical settings. Keep the template flat during assembly and measure the final outer dimensions.',
      ],
    ],
  },
  ...workshopGuides,
] as const;
