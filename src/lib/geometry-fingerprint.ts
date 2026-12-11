import type { Pattern, Point } from './types';
/** Exact normalized topology, invariant to recoloring, ring order, translations,
 * axis resizing, quarter turns and reflections. Not a near-duplicate classifier. */
export function geometryFingerprint(pattern: Pick<Pattern, 'pieces' | 'boundary'>): string {
  const xs = pattern.boundary.map((p) => p[0]),
    ys = pattern.boundary.map((p) => p[1]);
  const minX = Math.min(...xs),
    minY = Math.min(...ys);
  const width = Math.max(...xs) - minX,
    height = Math.max(...ys) - minY;
  if (!(width > 0 && height > 0)) throw Error('Degenerate boundary');
  const ring = (points: Point[]) =>
    [points, [...points].reverse()]
      .flatMap((ps) =>
        ps.map((_, i) =>
          [...ps.slice(i), ...ps.slice(0, i)]
            .map((p) => p.map((n) => Math.round(n * 1e6) / 1e6).join(','))
            .join(';'),
        ),
      )
      .sort()[0];
  const representations: string[] = [];
  for (const reflect of [false, true])
    for (let turns = 0; turns < 4; turns++) {
      const transform = (point: Point): Point => {
        let x = (point[0] - minX) / width,
          y = (point[1] - minY) / height;
        if (reflect) x = 1 - x;
        for (let n = 0; n < turns; n++) [x, y] = [1 - y, x];
        return [x, y];
      };
      representations.push(
        ring(pattern.boundary.map(transform)) +
          '|' +
          pattern.pieces
            .map((p) => ring(p.points.map(transform)))
            .sort()
            .join('|'),
      );
    }
  return representations.sort()[0];
}
