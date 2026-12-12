import { describe, it, expect } from 'vitest';
import { patterns } from '../src/data/patterns';
import {
  area,
  validatePattern,
  selfIntersects,
  centroid,
  labelPoint,
  pointInside,
  clipPolygonRect,
} from '../src/lib/geometry';
import {
  parseProject,
  initialProject,
  toMM,
  fromMM,
  mmToPt,
  suggestColors,
} from '../src/lib/project';
import { exportSVG } from '../src/lib/svg';
import { createPDF, tilePlan, transformPoint, papers } from '../src/lib/pdf';
import { PDFDocument, PDFName, PDFRawStream, decodePDFRawStream } from 'pdf-lib';
import { writeFile } from 'node:fs/promises';
describe('original catalog', () => {
  it('contains 54 stable, digitally validated free pattern files', () => {
    expect(patterns).toHaveLength(54);
    expect(new Set(patterns.map((p) => p.slug)).size).toBe(54);
    for (const p of patterns) {
      expect(validatePattern(p).errors, p.slug).toEqual([]);
      expect(p.pieces.length).toBeGreaterThan(3);
      const xs = p.boundary.map((v) => v[0]);
      expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(100, 5);
    }
  });
  it('rejects overlaps and gaps', () => {
    const p = structuredClone(patterns[22]);
    p.pieces.push(structuredClone(p.pieces[0]));
    expect(validatePattern(p).errors).toContain('Overlapping pieces');
    p.pieces.splice(0, 2);
    expect(validatePattern(p).errors).toContain('Unintended gaps');
  });
  it('rejects crossings, duplicate vertices and nonfinite coordinates', () => {
    expect(
      selfIntersects([
        [0, 0],
        [10, 10],
        [0, 10],
        [10, 0],
      ]),
    ).toBe(true);
    const p = structuredClone(patterns[22]);
    p.pieces[0].points[0] = [NaN, 0];
    expect(validatePattern(p).valid).toBe(false);
    p.pieces[0].points = [
      [0, 0],
      [2, 2],
      [2, 2],
      [0, 5],
    ];
    expect(validatePattern(p).errors.some((e) => e.includes('duplicate'))).toBe(true);
  });
  it('computes centroid and scaled area correctly', () => {
    expect(
      area([
        [0, 0],
        [10, 0],
        [10, 20],
        [0, 20],
      ]),
    ).toBe(200);
    expect(
      centroid([
        [0, 0],
        [10, 0],
        [10, 20],
        [0, 20],
      ]),
    ).toEqual([5, 10]);
  });
});
describe('projects and physical units', () => {
  it('uses exact millimeter/inch/PDF conversions', () => {
    expect(toMM(10, 'in')).toBe(254);
    expect(fromMM(254, 'in')).toBe(10);
    expect(mmToPt(25.4)).toBe(72);
    expect(toMM(25.4, 'cm')).toBe(254);
  });
  it('rejects unsafe and mismatched imports', () => {
    const p = patterns[0],
      project = initialProject(p);
    expect(parseProject(project, p)).toEqual(project);
    for (const change of [
      { colors: ['url(javascript:alert(1))'] },
      { widthMM: NaN },
      { widthMM: 99999 },
      { rotation: 45 },
      { patternId: 'other' },
      { script: 'alert(1)' },
    ])
      expect(() => parseProject({ ...project, ...change }, p)).toThrow();
  });
  it('suggests deterministic valid colors', () => {
    expect(suggestColors(patterns[0], 4)).toEqual(suggestColors(patterns[0], 4));
    expect(suggestColors(patterns[0], 4)).not.toEqual(suggestColors(patterns[0], 5));
    expect(suggestColors(patterns[0], 4).every((c) => /^#[a-f0-9]{6}$/.test(c))).toBe(true);
  });
  it('exports actual physical SVG dimensions and shared transform for numbers', () => {
    const p = patterns[0],
      project = { ...initialProject(p), widthMM: 254, rotation: 90, mirror: true };
    const svg = exportSVG(p, project, true, false);
    expect(svg).toContain('width="254mm"');
    expect(svg).not.toContain('transform=');
    expect(svg).toContain('<text');
    expect(transformPoint([0, 0], project)).toEqual([100, 100]);
  });
});
describe('real PDF generation', () => {
  it('covers every physical dimension across all paper sizes without a gap', () => {
    for (const paper of Object.keys(papers) as (keyof typeof papers)[])
      for (const width of [80, 254, 600, 1200])
        for (const landscape of [false, true]) {
          const plan = tilePlan(width, width, paper, 10, landscape);
          const last = plan.tiles.at(-1)!;
          expect(last.x + plan.usableWidth).toBeGreaterThanOrEqual(width);
          expect(last.y + plan.usableHeight).toBeGreaterThanOrEqual(width);
          expect(plan.tiles[1]?.x || 0).toBeLessThanOrEqual(plan.usableWidth);
        }
  });
  it('creates Letter and A4 PDFs with exact media dimensions, calibration and geometry', async () => {
    for (const paper of ['Letter', 'A4'] as const) {
      const p = patterns[22],
        project = { ...initialProject(p), widthMM: 100 };
      const bytes = await createPDF(p, project, {
        paper,
        overlap: 10,
        landscape: false,
        numbers: true,
        mono: true,
      });
      const doc = await PDFDocument.load(bytes);
      expect(doc.getPageCount()).toBe(3);
      expect(doc.getPage(0).getWidth()).toBeCloseTo(mmToPt(papers[paper][0]), 6);
      expect(doc.getPage(0).getHeight()).toBeCloseTo(mmToPt(papers[paper][1]), 6);
      const contents = doc.getPage(0).node.Contents();
      let strings = '';
      if (contents && 'asArray' in contents) {
        for (const ref of contents.asArray()) {
          const stream = doc.context.lookup(ref);
          if (stream instanceof PDFRawStream)
            strings += new TextDecoder().decode(decodePDFRawStream(stream).decode());
        }
      }
      expect(strings).toContain('72 0 l');
      expect(strings).toContain(String(mmToPt(100)));
      await writeFile(`artifacts/actual-size-${paper}.pdf`, bytes);
    }
  });
  it('limits unsupported tiling dimensions', () => {
    expect(() => tilePlan(0, 250, 'A4')).toThrow();
    expect(() => tilePlan(1300, 250, 'Letter')).toThrow();
  });
});

import { parseDefinition } from '../src/lib/definition';
it('validates purchased polygon definitions and refuses script fields or invalid coordinates', () => {
  expect(parseDefinition({ ...patterns[0], free: false }).pieces.length).toBe(16);
  expect(() => parseDefinition({ ...patterns[0], script: '<script>alert(1)</script>' })).toThrow();
  const broken = structuredClone(patterns[0]);
  broken.pieces[0].points[0] = [Infinity, 0];
  expect(() => parseDefinition(broken)).toThrow();
});
it('paginates a fully customized material legend', async () => {
  const p = patterns[14],
    project = {
      ...initialProject(p),
      widthMM: 100,
      colors: p.pieces.map((_, i) => '#' + (0x100000 + i * 1000).toString(16)),
    };
  const bytes = await createPDF(p, project, {
    paper: 'A4',
    overlap: 10,
    landscape: false,
    numbers: true,
    mono: false,
  });
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(4);
});
it('rejects collinear self-touching boundaries', () => {
  const touching: [number, number][] = [
    [0, 0],
    [4, 0],
    [4, 4],
    [2, 0],
    [0, 4],
  ];
  expect(selfIntersects(touching)).toBe(true);
  const p = structuredClone(patterns[22]);
  p.boundary = touching;
  expect(validatePattern(p).errors).toContain('Invalid outer boundary');
});

describe('concave piece regression checks', () => {
  const u: [number, number][] = [
    [0, 0],
    [10, 0],
    [10, 10],
    [7, 10],
    [7, 3],
    [3, 3],
    [3, 10],
    [0, 10],
  ];
  it('places labels inside all catalog pieces and concave imported pieces', () => {
    expect(pointInside(centroid(u), u)).toBe(false);
    for (const polygon of [u, ...patterns.flatMap((p) => p.pieces.map((piece) => piece.points))])
      expect(pointInside(labelPoint(polygon), polygon)).toBe(true);
  });
  it('keeps separated tile intersections separate instead of adding a bridge', () => {
    const pieces = clipPolygonRect(u, 0, 5, 10, 10);
    expect(pieces).toHaveLength(2);
    expect(pieces.reduce((total, p) => total + area(p), 0)).toBeCloseTo(30);
    for (const p of pieces) expect(selfIntersects(p)).toBe(false);
  });
});
