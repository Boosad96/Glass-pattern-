import { z } from 'zod';
import type { Pattern } from './types';
const preview = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{1,80}$/),
    version: z.number().int().min(1).max(1000),
    title: z.string().min(1).max(80),
    description: z.string().min(20).max(2000),
    difficulty: z.enum(['Beginner', 'Intermediate']),
    widthMM: z.number().min(80).max(1200),
    heightMM: z.number().min(80).max(1200),
    pieceCount: z.number().int().min(1).max(64),
    license: z.string().min(1).max(2000),
    validation: z.literal('Digitally validated'),
    physicallyTested: z.literal(false),
    modified: z.iso.date(),
  })
  .strict();
export type ReleasePreview = z.infer<typeof preview>;
export function parseReleasePreviews(input: unknown): ReleasePreview[] {
  const rows = z.array(preview).parse(input);
  if (new Set(rows.map((p) => `${p.id}-v${p.version}`)).size !== rows.length)
    throw Error('Duplicate public release preview');
  return rows;
}
export const previewSlug = (p: ReleasePreview) => `${p.id}-v${p.version}`;
export const previewImage = (p: ReleasePreview) => `/referral-previews/${previewSlug(p)}.png`;
export function releasePreview(pattern: Pattern): ReleasePreview {
  return preview.parse({
    id: pattern.id,
    version: pattern.version,
    title: pattern.title,
    description: pattern.description,
    difficulty: pattern.difficulty,
    widthMM: pattern.widthMM,
    heightMM: pattern.heightMM,
    pieceCount: pattern.pieces.length,
    license: pattern.license,
    validation: pattern.validation,
    physicallyTested: false,
    modified: pattern.modified,
  });
}
