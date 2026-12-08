import { z } from 'zod';
import { colorSchema } from './project';
import { validatePattern } from './geometry';
import type { Pattern } from './types';
const point = z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]);
const definition = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{1,80}$/),
    slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
    title: z.string().min(1).max(80),
    description: z.string().max(2000),
    category: z.string().max(50),
    tags: z.array(z.string().max(50)).max(10),
    difficulty: z.enum(['Beginner', 'Intermediate']),
    widthMM: z.number().min(80).max(1200),
    heightMM: z.number().min(80).max(1200),
    minWidthMM: z.number().min(80).max(1200),
    pieces: z
      .array(
        z
          .object({
            id: z.string().regex(/^[a-zA-Z0-9-]{1,80}$/),
            points: z.array(point).min(3).max(100),
            color: colorSchema,
          })
          .strict(),
      )
      .min(1)
      .max(64),
    boundary: z.array(point).min(3).max(200),
    palette: z.array(colorSchema).min(1).max(64),
    notes: z.string().max(4000),
    license: z.string().max(2000),
    provenance: z.string().max(2000),
    validation: z.literal('Digitally validated'),
    version: z.number().int().min(1).max(1000),
    created: z.iso.date(),
    modified: z.iso.date(),
    free: z.boolean(),
  })
  .strict();
export function parseDefinition(input: unknown): Pattern {
  const p = definition.parse(input);
  if (p.widthMM !== p.heightMM)
    throw Error('This studio currently supports square-proportioned definitions only.');
  if (p.pieces.reduce((sum, p) => sum + p.points.length, 0) > 1500)
    throw Error('Definition exceeds complexity limit');
  if (new Set(p.pieces.map((x) => x.id)).size !== p.pieces.length)
    throw Error('Duplicate piece IDs');
  const report = validatePattern(p);
  if (!report.valid) throw Error('Invalid pattern geometry: ' + report.errors.join('; '));
  return p;
}
