import { expect, it } from 'vitest';
import { seasonalPatterns } from '../src/data/seasonal-patterns';
import { patterns } from '../src/data/patterns';
import { workshopGuides } from '../src/data/workshop-guides';
import { guides } from '../src/data/guides';
import { validatePattern, labelPoint, pointInside } from '../src/lib/geometry';
import { geometryFingerprint } from '../src/lib/geometry-fingerprint';
import { createPDF } from '../src/lib/pdf';
import { initialProject } from '../src/lib/project';
import { PDFDocument } from 'pdf-lib';
it('adds 24 distinct public free layouts with complete construction metadata and interior numbering', () => {
  expect(seasonalPatterns).toHaveLength(24);
  expect(new Set(patterns.map(geometryFingerprint)).size).toBe(patterns.length);
  for (const p of seasonalPatterns) {
    expect(validatePattern(p).errors, p.id).toEqual([]);
    expect(validatePattern(p).warnings, p.id).toEqual([]);
    expect(p.free).toBe(true);
    expect(p.notes).toContain('physical testing unverified');
    expect(p.description.length).toBeGreaterThan(100);
    expect(p.widthMM).toBe(300);
    expect(p.heightMM).toBe(300);
    for (const piece of p.pieces)
      expect(pointInside(labelPoint(piece.points), piece.points), `${p.id}/${piece.id}`).toBe(true);
  }
});
it('exports all new layouts to printable A4 and Letter PDFs', async () => {
  for (const p of seasonalPatterns)
    for (const paper of ['A4', 'Letter'] as const) {
      const bytes = await createPDF(p, initialProject(p), {
        paper,
        landscape: false,
        overlap: 10,
        numbers: true,
        mono: true,
      });
      const pdf = await PDFDocument.load(bytes);
      expect(pdf.getPageCount()).toBeGreaterThan(1);
      expect(pdf.getPage(0).getWidth()).toBeCloseTo(paper === 'A4' ? 595.2756 : 612, 0);
    }
});
it('publishes six substantial guides with explicit dates and existing illustration patterns', () => {
  expect(guides).toHaveLength(14);
  expect(workshopGuides).toHaveLength(6);
  for (const g of workshopGuides) {
    const words = g.sections.flat().join(' ').split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(800);
    expect(words).toBeLessThanOrEqual(1200);
    expect(g.published).toBe('2026-12-12');
    expect(['2026-12-12','2026-12-22']).toContain(g.modified);
    expect(patterns.some((p) => p.id === g.image)).toBe(true);
  }
  for (const g of guides.slice(0, 8)) expect(g.modified).toBe('2026-12-08');
});
