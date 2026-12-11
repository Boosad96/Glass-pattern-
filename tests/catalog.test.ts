import { designFamily, isIndependentPattern } from '../src/data/design-families';
import { indexableCategory } from '../src/data/patterns';
import { expect, it } from 'vitest';
import { geometryFingerprint } from '../src/lib/geometry-fingerprint';
import { patterns } from '../src/data/patterns';
import type { Point } from '../src/lib/types';
it('does not count mirrored, rotated, resized, recolored or reordered geometry as original', () => {
  const p = patterns[0],
    original = geometryFingerprint(p);
  for (const reflect of [false, true])
    for (let turns = 0; turns < 4; turns++) {
      const transform = ([x, y]: Point): Point => {
        if (reflect) x = 100 - x;
        for (let n = 0; n < turns; n++) [x, y] = [100 - y, x];
        return [x * 2 + 13, y * 3 - 8];
      };
      expect(
        geometryFingerprint({
          ...p,
          boundary: p.boundary.map(transform),
          pieces: [...p.pieces].reverse().map((piece) => ({
            ...piece,
            color: '#000000',
            points: [...piece.points].reverse().map(transform),
          })),
        }),
      ).toBe(original);
    }
});
it('distinguishes a changed cut layout', () => {
  const p = patterns[0];
  const changed = structuredClone(p);
  changed.pieces[0].points[0][0] += 0.5;
  expect(geometryFingerprint(changed)).not.toBe(geometryFingerprint(p));
});

it('does not inflate originality or index collections made from minor legacy variants', () => {
  expect(designFamily('alpine-morning')).toBe(designFamily('blue-hour'));
  expect(designFamily('little-wren')).toBe(designFamily('swallow-sky'));
  expect(isIndependentPattern('blue-hour')).toBe(false);
  expect(isIndependentPattern('alpine-morning')).toBe(true);
  expect(indexableCategory('mountains')).toBe(false);
  expect(indexableCategory('birds')).toBe(false);
  expect(indexableCategory('coastal')).toBe(true);
  expect(patterns.some((p) => p.id === 'blue-hour' && p.free)).toBe(true);
});
