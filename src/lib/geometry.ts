import polygonClipping from 'polygon-clipping';
import type { Point, Pattern } from './types';
export const area = (p: Point[]) =>
  Math.abs(
    p.reduce((a, v, i) => {
      const n = p[(i + 1) % p.length];
      return a + v[0] * n[1] - n[0] * v[1];
    }, 0) / 2,
  );
export const signedArea = (p: Point[]) =>
  p.reduce((a, v, i) => {
    const n = p[(i + 1) % p.length];
    return a + v[0] * n[1] - n[0] * v[1];
  }, 0) / 2;
export const centroid = (p: Point[]): Point => {
  const a = signedArea(p) * 6;
  if (Math.abs(a) < 1e-9) return p[0];
  let x = 0,
    y = 0;
  for (let i = 0; i < p.length; i++) {
    const v = p[i],
      n = p[(i + 1) % p.length],
      c = v[0] * n[1] - n[0] * v[1];
    x += (v[0] + n[0]) * c;
    y += (v[1] + n[1]) * c;
  }
  return [x / a, y / a];
};
const cross = (a: Point, b: Point, c: Point) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
export function selfIntersects(p: Point[]) {
  const onSegment = (a: Point, b: Point, c: Point) =>
    Math.abs(cross(a, b, c)) < 1e-8 &&
    c[0] >= Math.min(a[0], b[0]) - 1e-8 &&
    c[0] <= Math.max(a[0], b[0]) + 1e-8 &&
    c[1] >= Math.min(a[1], b[1]) - 1e-8 &&
    c[1] <= Math.max(a[1], b[1]) + 1e-8;
  for (let i = 0; i < p.length; i++)
    for (let j = i + 1; j < p.length; j++) {
      if (j === i + 1 || (i === 0 && j === p.length - 1)) continue;
      const a = p[i],
        b = p[(i + 1) % p.length],
        c = p[j],
        d = p[(j + 1) % p.length];
      if (
        (cross(a, b, c) * cross(a, b, d) < -1e-12 && cross(c, d, a) * cross(c, d, b) < -1e-12) ||
        onSegment(a, b, c) ||
        onSegment(a, b, d) ||
        onSegment(c, d, a) ||
        onSegment(c, d, b)
      )
        return true;
    }
  return false;
}
const ring = (p: Point[]) => [...p, p[0]];
function multiArea(m: ReturnType<typeof polygonClipping.union>) {
  return m.reduce(
    (s, poly) =>
      s + area(poly[0] as Point[]) - poly.slice(1).reduce((t, h) => t + area(h as Point[]), 0),
    0,
  );
}
export function validatePattern(p: Pattern) {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!p.pieces.length) errors.push('No pieces');
  if (
    p.boundary.length < 3 ||
    p.boundary.some((v) => v.length !== 2 || v.some((n) => !Number.isFinite(n))) ||
    area(p.boundary) < 0.01 ||
    selfIntersects(p.boundary)
  )
    errors.push('Invalid outer boundary');

  for (const piece of p.pieces) {
    const v = piece.points;
    if (v.length < 3 || v.some((t) => t.length !== 2 || t.some((n) => !Number.isFinite(n)))) {
      errors.push(`${piece.id}: invalid coordinates`);
      continue;
    }
    if (new Set(v.map((t) => t.join(','))).size !== v.length)
      errors.push(`${piece.id}: duplicate vertices`);
    if (area(v) < 0.01) errors.push(`${piece.id}: zero area`);
    if (selfIntersects(v)) errors.push(`${piece.id}: self intersection`);
    const minSpan =
      (Math.min(
        Math.max(...v.map((t) => t[0])) - Math.min(...v.map((t) => t[0])),
        Math.max(...v.map((t) => t[1])) - Math.min(...v.map((t) => t[1])),
      ) *
        p.widthMM) /
      100;
    if (minSpan < 8) warnings.push(`${piece.id}: narrow bounding span below 8 mm`);
    for (let i = 0; i < v.length; i++) {
      const a = v[(i + v.length - 1) % v.length],
        b = v[i],
        c = v[(i + 1) % v.length];
      const u = [a[0] - b[0], a[1] - b[1]],
        z = [c[0] - b[0], c[1] - b[1]];
      const angle =
        (Math.acos(
          Math.max(
            -1,
            Math.min(1, (u[0] * z[0] + u[1] * z[1]) / (Math.hypot(...u) * Math.hypot(...z))),
          ),
        ) *
          180) /
        Math.PI;
      if (angle < 25) warnings.push(`${piece.id}: acute angle ${angle.toFixed(1)}°`);
    }
  }
  if (!errors.length) {
    try {
      const polys = p.pieces.map((x) => [ring(x.points)]);
      const union = polygonClipping.union(polys[0], ...polys.slice(1));
      const sum = p.pieces.reduce((s, x) => s + area(x.points), 0);
      if (Math.abs(sum - multiArea(union)) > 0.001) errors.push('Overlapping pieces');
      if (multiArea(polygonClipping.difference([ring(p.boundary)], union)) > 0.001)
        errors.push('Unintended gaps');
      if (multiArea(polygonClipping.difference(union, [ring(p.boundary)])) > 0.001)
        errors.push('Outside boundary');
    } catch {
      errors.push('Boolean geometry operation failed');
    }
  }
  return {
    id: p.id,
    valid: errors.length === 0,
    errors,
    warnings: [...new Set(warnings)],
    area: p.pieces.reduce((s, x) => s + area(x.points), 0),
    physicallyTested: false,
    method:
      'Closed polygon rings; boolean union/difference; area, intersections, coordinate and angle checks. Width checks are heuristic.',
  };
}
export function clipCell(poly: Point[], site: Point, other: Point): Point[] {
  const a = other[0] - site[0],
    b = other[1] - site[1],
    c = (other[0] ** 2 + other[1] ** 2 - site[0] ** 2 - site[1] ** 2) / 2;
  const out: Point[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i],
      q = poly[(i + 1) % poly.length],
      fp = a * p[0] + b * p[1] - c,
      fq = a * q[0] + b * q[1] - c;
    if (fp <= 1e-8) out.push(p);
    if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) {
      const t = fp / (fp - fq);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return out
    .filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-7)
    .filter(
      (p, i, arr) => i !== arr.length - 1 || Math.hypot(p[0] - arr[0][0], p[1] - arr[0][1]) > 1e-7,
    );
}

/** Ray crossing; used for label placement, not fabrication clearance. */
export function pointInside(point: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i],
      b = polygon[j];
    if (
      a[1] > point[1] !== b[1] > point[1] &&
      point[0] < ((b[0] - a[0]) * (point[1] - a[1])) / (b[1] - a[1]) + a[0]
    )
      inside = !inside;
  }
  return inside;
}
/** Keep numbers inside concave pieces whose area centroid may lie outside. */
export function labelPoint(polygon: Point[]): Point {
  const center = centroid(polygon);
  if (pointInside(center, polygon)) return center;
  const ys = [...new Set(polygon.map((p) => p[1]))].sort((a, b) => a - b);
  let best = polygon[0],
    span = -1;
  for (let k = 1; k < ys.length; k++) {
    const y = (ys[k - 1] + ys[k]) / 2;
    const xs: number[] = [];
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i],
        b = polygon[(i + 1) % polygon.length];
      if (a[1] > y !== b[1] > y) xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2)
      if (xs[i + 1] - xs[i] > span) {
        span = xs[i + 1] - xs[i];
        best = [(xs[i] + xs[i + 1]) / 2, y];
      }
  }
  return best;
}
/** Boolean intersection preserves disconnected components of concave pieces. */
export function clipPolygonRect(
  poly: Point[],
  left: number,
  top: number,
  right: number,
  bottom: number,
): Point[][] {
  return polygonClipping
    .intersection(
      [poly],
      [
        [
          [left, top],
          [right, top],
          [right, bottom],
          [left, bottom],
          [left, top],
        ],
      ],
    )
    .map((component) => component[0].slice(0, -1) as Point[]);
}
