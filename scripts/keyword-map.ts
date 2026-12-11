import { isIndependentPattern } from '../src/data/design-families';
import { writeFile } from 'node:fs/promises';
import { patterns, categories, indexableCategory } from '../src/data/patterns';
import { guides } from '../src/data/guides';
const rows = [
  [
    '/',
    'Discover & begin',
    'Stainora – Free Stained Glass Patterns & Pattern Maker',
    'stained glass patterns',
    'free patterns, color planning',
    'Original art, collections, editor, FAQs',
    'Library, editor, guides',
    'Free; future editions',
  ],
  [
    '/patterns/',
    'Browse',
    'Original stained glass patterns',
    'stained glass patterns',
    'printable stained glass patterns',
    `${patterns.length} distinct designs and search`,
    'Categories, detail pages',
    'Free',
  ],
  [
    '/editor/',
    'Create',
    'Free stained glass color planner & pattern studio',
    'stained glass pattern maker',
    'color planner, printable PDF',
    'Local editing & export; noindex variant route',
    'Details, help',
    'Free',
  ],
  ...categories.map((c) => [
    `/patterns/${c[0]}/`,
    indexableCategory(c[0])
      ? 'Browse specific collection'
      : 'Browse only — noindex, not a separate keyword target',
    c[1],
    `${c[0]} stained glass patterns`,
    'original patterns, printable templates',
    c[2],
    'Relevant details, all collections',
    'Free',
  ]),
  ...patterns.map((p) => [
    `/patterns/${p.slug}/`,
    isIndependentPattern(p.id)
      ? 'Choose & customize'
      : 'Legacy variation — noindex, not a separate keyword target',
    `${p.title} — free stained glass pattern`,
    `${p.category} stained glass pattern`,
    `${p.title.toLowerCase()}, printable stained glass pattern`,
    p.description,
    'Editor, related designs, license, printing guide',
    'Free',
  ]),
  ...guides.map((g) => [
    `/guides/${g.slug}/`,
    'Learn',
    g.subtitle,
    g.subtitle.toLowerCase(),
    'stained glass patterns, printing, color planning',
    g.description,
    'Studio, relevant pattern, related guides',
    'Free; potential future compliant ads',
  ]),
  [
    '/pricing/',
    'Understand cost',
    'Free patterns & future premium collections',
    'stained glass pattern pricing',
    'free downloads, premium patterns',
    'Truthful current/free and planned pricing',
    'Library, license, refund terms',
    'Premium disabled',
  ],
];
await writeFile(
  'KEYWORD_MAP.md',
  '# Keyword map\n\nIntent-led map, updated December 11, 2026. No search volume, keyword difficulty or ranking data has been obtained. Every row has volume/source “Not verified”; wording is a content plan, not a ranking claim. Staging is noindex, and editor variants stay noindex.\n\n| URL | Intent | Title | Primary term | Secondary terms | Useful content | Internal links | Monetization | Volume / source |\n|---|---|---|---|---|---|---|---|---|\n' +
    rows
      .map(
        (row) =>
          '| ' + [...row, 'Not verified'].map((s) => s.replaceAll('|', '/')).join(' | ') + ' |',
      )
      .join('\n') +
    '\n',
);
