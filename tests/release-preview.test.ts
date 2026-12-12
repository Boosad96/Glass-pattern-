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

it('keeps published referral previews distinct from free releases and explicitly untested', async () => {
  const { referralPreviews } = await import('../src/data/referral-previews');
  const { existsSync, readFileSync } = await import('node:fs');
  for (const p of referralPreviews) {
    expect(patterns.some((free) => free.id === p.id)).toBe(false);
    expect(p.physicallyTested).toBe(false);
    expect(p.description).toMatch(/physical testing unverified/i);
    const path = 'public' + previewImage(p);
    expect(existsSync(path)).toBe(true);
    expect(readFileSync(path).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    for (const ext of ['svg', 'json', 'pdf', 'sql']) {
      expect(existsSync(`public/referral-previews/${p.id}-v${p.version}.${ext}`)).toBe(false);
      expect(existsSync(`public/patterns/${p.id}.${ext}`)).toBe(false);
    }
  }
});
