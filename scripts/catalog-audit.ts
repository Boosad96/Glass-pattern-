import { patterns } from '../src/data/patterns';
import { collections } from '../src/data/collections';
import { validatePattern } from '../src/lib/geometry';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const plan = JSON.parse(await readFile('catalog/collection-plan.json', 'utf8'));
// Ignore colors, IDs, ordering and ring start/direction when detecting identical geometry.
function ring(points: number[][]) {
  const strings = [points, [...points].reverse()].flatMap((ps) =>
    ps.map((_, i) =>
      [...ps.slice(i), ...ps.slice(0, i)]
        .map((p) => p.map((n) => Math.round(n * 1e6) / 1e6).join(','))
        .join(';'),
    ),
  );
  return strings.sort()[0];
}
const hashes = new Map<string, string>();
const duplicateGeometry: string[][] = [];
for (const p of patterns) {
  const key = createHash('sha256')
    .update(
      p.pieces
        .map((x) => ring(x.points))
        .sort()
        .join('|'),
    )
    .digest('hex');
  if (hashes.has(key)) duplicateGeometry.push([hashes.get(key)!, p.id]);
  else hashes.set(key, p.id);
}
const result = {
  publishedPatterns: patterns.length,
  publishedFree: patterns.filter((p) => p.free).length,
  publishedReferralOnly: 0,
  privateReleaseDeployment: 'Not available in this workspace',
  validated: patterns.filter((p) => validatePattern(p).valid).length,
  physicallyTested: 0,
  publishedDistinctCollections: collections.length,
  draftCollectionThemes: Object.values(plan.themes).flat().length,
  newGeneratedCandidates: 12,
  newlyApprovedCandidates: 0,
  candidateVisualReview:
    '12 geometric studies inspected; held as repetitive drafts, not distinct published designs',
  duplicateGeometry,
  remainingPatternTarget: Math.max(0, 330 - patterns.length),
  remainingCollectionTarget: Math.max(0, 110 - collections.length),
  limitations:
    'Exact topology deduplication does not establish visual distinctness or craft feasibility. Draft themes are not published collections or approved designs.',
};
await mkdir('artifacts', { recursive: true });
await writeFile('artifacts/collection-catalog.json', JSON.stringify(result, null, 2));
console.log(result);
if (result.validated !== patterns.length || duplicateGeometry.length) process.exitCode = 1;
