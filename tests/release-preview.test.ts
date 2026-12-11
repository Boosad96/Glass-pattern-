import { expect, it } from 'vitest';
import { releasePreview, parseReleasePreviews, previewImage } from '../src/lib/release-preview';
import { patterns } from '../src/data/patterns';
it('exports only explicit public specifications without private geometry', () => {
  const p = releasePreview({ ...patterns[0], free: false });
  expect(p.pieceCount).toBe(patterns[0].pieces.length);
  expect(p.physicallyTested).toBe(false);
  expect(p).not.toHaveProperty('pieces');
  expect(p).not.toHaveProperty('boundary');
  expect(p).not.toHaveProperty('palette');
  expect(previewImage(p)).toBe('/referral-previews/golden-bloom-v1.png');
});
it('rejects accidental geometry, arbitrary image paths and duplicate preview records', () => {
  const p = releasePreview(patterns[0]);
  expect(() => parseReleasePreviews([{ ...p, pieces: patterns[0].pieces }])).toThrow();
  expect(() => parseReleasePreviews([{ ...p, image: 'https://tracker.example/' }])).toThrow();
  expect(() => parseReleasePreviews([p, p])).toThrow();
});
