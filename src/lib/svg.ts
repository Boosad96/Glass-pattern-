import type { Pattern, Project } from './types';
import { labelPoint } from './geometry';
export function svgMarkup(
  p: Pattern,
  colors = p.pieces.map((x) => x.color),
  numbers = false,
  mono = false,
  seam = 0.65,
) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${p.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')} stained glass pattern"><g stroke="#273c35" stroke-width="${seam}" stroke-linejoin="round">${p.pieces.map((piece, i) => `<polygon points="${piece.points.map((v) => v.join(',')).join(' ')}" fill="${mono ? '#ffffff' : colors[i]}"/>`).join('')}</g>${
    numbers
      ? p.pieces
          .map((piece, i) => {
            const [x, y] = labelPoint(piece.points);
            return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" fill="#172e26" font-family="sans-serif" font-size="3" stroke="#fff" stroke-width="0.7" paint-order="stroke">${i + 1}</text>`;
          })
          .join('')
      : ''
  }</svg>`;
}
export function exportSVG(p: Pattern, project: Project, numbers: boolean, mono: boolean) {
  const transform = ([px, py]: [number, number]): [number, number] => {
    let x = (px - 50) * (project.mirror ? -1 : 1),
      y = py - 50;
    for (let i = 0; i < project.rotation / 90; i++) {
      const temp = x;
      x = -y;
      y = temp;
    }
    return [x + 50, y + 50];
  };
  const transformed = {
    ...p,
    pieces: p.pieces.map((piece) => ({ ...piece, points: piece.points.map(transform) })),
  };
  return svgMarkup(transformed, project.colors, numbers, mono, project.seam).replace(
    'viewBox=',
    `width="${project.widthMM}mm" height="${(project.widthMM * p.heightMM) / p.widthMM}mm" viewBox=`,
  );
}
