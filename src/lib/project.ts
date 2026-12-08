import { z } from 'zod';
import type { Pattern, Project } from './types';
export const colorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const projectSchema = z
  .object({
    version: z.literal(1),
    patternId: z.string().max(80),
    colors: z.array(colorSchema).max(100),
    widthMM: z.number().min(80).max(1200),
    rotation: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]),
    mirror: z.boolean(),
    seam: z.number().min(0.1).max(2),
  })
  .strict();
export function parseProject(input: unknown, p: Pattern): Project {
  const project = projectSchema.parse(input);
  if (project.patternId !== p.id || project.colors.length !== p.pieces.length)
    throw new Error('This project does not match the selected pattern.');
  return project;
}
export const initialProject = (p: Pattern): Project => ({
  version: 1,
  patternId: p.id,
  colors: p.pieces.map((x) => x.color),
  widthMM: p.widthMM,
  rotation: 0,
  mirror: false,
  seam: 0.65,
});
export const toMM = (value: number, unit: string) =>
  value * (unit === 'in' ? 25.4 : unit === 'cm' ? 10 : 1);
export const fromMM = (value: number, unit: string) =>
  value / (unit === 'in' ? 25.4 : unit === 'cm' ? 10 : 1);
export const mmToPt = (mm: number) => (mm * 72) / 25.4;
export function suggestColors(p: Pattern, seed: number) {
  const hue = (seed * 137.508) % 360;
  return p.pieces.map((_, i) =>
    hslHex((hue + (i % 3) * 28) % 360, 30 + (i % 4) * 8, 38 + (i % 5) * 10),
  );
}
function hslHex(h: number, s: number, l: number) {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l),
    f = (n: number) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
        .toString(16)
        .padStart(2, '0');
    };
  return '#' + f(0) + f(8) + f(4);
}
export const fileDownload = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
