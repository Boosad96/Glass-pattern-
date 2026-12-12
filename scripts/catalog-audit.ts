import { seasonalPatterns } from '../src/data/seasonal-patterns';
import { designFamily, legacyVariantFamilies } from '../src/data/design-families';
import { patterns } from '../src/data/patterns';
import { collections } from '../src/data/collections';
import { validatePattern } from '../src/lib/geometry';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const plan = JSON.parse(await readFile('catalog/collection-plan.json', 'utf8'));
import { geometryFingerprint } from '../src/lib/geometry-fingerprint';
const hashes = new Map<string, string>();
const duplicateGeometry: string[][] = [];
for (const p of patterns) {
  const key = createHash('sha256').update(geometryFingerprint(p)).digest('hex');
  if (hashes.has(key)) duplicateGeometry.push([hashes.get(key)!, p.id]);
  else hashes.set(key, p.id);
}
const result = {
  publishedPatterns: patterns.length,
  independentCompositionFamilies: new Set(patterns.map((p) => designFamily(p.id))).size,
  legacyVariantFamilies,
  publishedFree: patterns.filter((p) => p.free).length,
  publishedReferralOnly: 0,
  privateReleaseDeployment: 'Not available in this workspace',
  validated: patterns.filter((p) => validatePattern(p).valid).length,
  physicallyTested: 0,
  publishedDistinctCollections: collections.length,
  draftCollectionThemes: Object.values(plan.themes).flat().length,
  newGeneratedCandidates: 12,
  newlyApprovedCandidates: 0,
  coastalFreeReleases: 3,
  newSeasonalFreeReleases: seasonalPatterns.length,
  candidateVisualReview:
    '12 geometric studies inspected; held as repetitive drafts, not distinct published designs',
  duplicateGeometry,
  remainingPatternTarget: Math.max(0, 330 - new Set(patterns.map((p) => designFamily(p.id))).size),
  remainingCollectionTarget: Math.max(0, 110 - collections.length),
  limitations:
    'Normalized topology deduplication includes quarter turns, reflections and resizing; it does not establish near-duplicate visual distinctness or craft feasibility. Draft themes are not published collections or approved designs.',
};
await mkdir('artifacts', { recursive: true });
await writeFile('artifacts/collection-catalog.json', JSON.stringify(result, null, 2));
console.log(result);
if (result.validated !== patterns.length || duplicateGeometry.length) process.exitCode = 1;
