import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import type { Pattern, Project, Point } from './types';
import { centroid, clipCell } from './geometry';
import { mmToPt } from './project';
export type Paper = 'A4' | 'Letter' | 'A3';
export const papers = { A4: [210, 297], Letter: [215.9, 279.4], A3: [297, 420] } as const;
export function tilePlan(
  width: number,
  height: number,
  paper: Paper,
  overlap = 10,
  landscape = false,
) {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 1 ||
    height < 1 ||
    width > 1200 ||
    height > 1200 ||
    overlap < 0 ||
    overlap > 20
  )
    throw new Error('Invalid print dimensions');
  const [a, b] = papers[paper];
  const pageWidth = landscape ? b : a,
    pageHeight = landscape ? a : b;
  const usableWidth = pageWidth - 30,
    usableHeight = pageHeight - 65;
  const columns = Math.max(1, Math.ceil((width - overlap) / (usableWidth - overlap))),
    rows = Math.max(1, Math.ceil((height - overlap) / (usableHeight - overlap)));
  return {
    pageWidth,
    pageHeight,
    usableWidth,
    usableHeight,
    columns,
    rows,
    tiles: Array.from({ length: columns * rows }, (_, i) => ({
      col: i % columns,
      row: Math.floor(i / columns),
      x: (i % columns) * (usableWidth - overlap),
      y: Math.floor(i / columns) * (usableHeight - overlap),
    })),
  };
}
export function transformPoint(p: Point, project: Project): Point {
  let x = (p[0] - 50) * (project.mirror ? -1 : 1),
    y = p[1] - 50;
  for (let i = 0; i < project.rotation / 90; i++) {
    const temp = x;
    x = -y;
    y = temp;
  }
  return [x + 50, y + 50];
}
function clipRect(poly: Point[], left: number, top: number, right: number, bottom: number) {
  let result = poly;
  const cuts: [Point, Point][] = [
    [
      [left + 1, 0],
      [left - 1, 0],
    ],
    [
      [right - 1, 0],
      [right + 1, 0],
    ],
    [
      [0, top + 1],
      [0, top - 1],
    ],
    [
      [0, bottom - 1],
      [0, bottom + 1],
    ],
  ];
  for (const [a, b] of cuts) result = clipCell(result, a, b);
  return result;
}
const color = (hex: string) =>
  rgb(
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
  );
export async function createPDF(
  p: Pattern,
  project: Project,
  options: { paper: Paper; overlap: number; landscape: boolean; numbers: boolean; mono: boolean },
) {
  const doc = await PDFDocument.create();
  doc.setTitle(`${p.title} — actual-size glass pattern`);
  doc.setAuthor('GlassPattern Studio');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const height = (project.widthMM * p.heightMM) / p.widthMM;
  const plan = tilePlan(project.widthMM, height, options.paper, options.overlap, options.landscape);
  const pt = mmToPt;
  const ink = rgb(0.12, 0.2, 0.16);
  for (const [index, tile] of plan.tiles.entries()) {
    const page = doc.addPage([pt(plan.pageWidth), pt(plan.pageHeight)]);
    const text = (s: string, x: number, y: number, size = 9) =>
      page.drawText(s, { x: pt(x), y: pt(plan.pageHeight - y), font, size, color: ink });
    text(p.title, 15, 13, 14);
    text(
      `Tile ${index + 1}/${plan.tiles.length} | row ${tile.row + 1}, column ${tile.col + 1} | ${project.widthMM.toFixed(1)} x ${height.toFixed(1)} mm`,
      15,
      20,
    );
    const offsetX = 15,
      offsetY = 28;
    for (const [i, piece] of p.pieces.entries()) {
      const polygon = piece.points.map((v) => {
        const t = transformPoint(v, project);
        return [(t[0] * project.widthMM) / 100, (t[1] * height) / 100] as Point;
      });
      const clipped = clipRect(
        polygon,
        tile.x,
        tile.y,
        tile.x + plan.usableWidth,
        tile.y + plan.usableHeight,
      );
      if (clipped.length < 3) continue;
      const path =
        clipped
          .map((v, j) => `${j ? 'L' : 'M'} ${pt(v[0] - tile.x)} ${pt(v[1] - tile.y)}`)
          .join(' ') + ' Z';
      page.drawSvgPath(path, {
        x: pt(offsetX),
        y: pt(plan.pageHeight - offsetY),
        color: options.mono ? rgb(1, 1, 1) : color(project.colors[i]),
        borderColor: ink,
        borderWidth: pt(0.25),
      });
      const c = centroid(polygon);
      if (
        options.numbers &&
        c[0] >= tile.x &&
        c[0] < tile.x + plan.usableWidth &&
        c[1] >= tile.y &&
        c[1] < tile.y + plan.usableHeight
      ) {
        const label = String(i + 1),
          x = pt(offsetX + c[0] - tile.x) - font.widthOfTextAtSize(label, 9) / 2,
          y = pt(plan.pageHeight - offsetY - c[1] + tile.y);
        page.drawRectangle({
          x: x - 2,
          y: y - 2,
          width: font.widthOfTextAtSize(label, 9) + 4,
          height: 12,
          color: rgb(1, 1, 1),
        });
        page.drawText(label, { x, y, font, size: 9, color: ink });
      }
    }
    for (const x of [offsetX, offsetX + plan.usableWidth])
      for (const y of [offsetY, offsetY + plan.usableHeight]) {
        page.drawLine({
          start: { x: pt(x - 2), y: pt(plan.pageHeight - y) },
          end: { x: pt(x + 2), y: pt(plan.pageHeight - y) },
          thickness: 0.5,
          color: ink,
        });
        page.drawLine({
          start: { x: pt(x), y: pt(plan.pageHeight - y - 2) },
          end: { x: pt(x), y: pt(plan.pageHeight - y + 2) },
          thickness: 0.5,
          color: ink,
        });
      }
    // Calibration stays inside printable margins. Pattern itself is never fit-to-page.
    page.drawRectangle({
      x: pt(15),
      y: pt(8),
      width: pt(25.4),
      height: pt(25.4),
      borderWidth: 0.5,
      borderColor: ink,
    });
    text('25.4 mm / 1 inch', 44, plan.pageHeight - 24, 8);
    text('Print at 100% / Actual size. Disable Fit to page.', 44, plan.pageHeight - 18, 8);
    text(
      `Overlap ${options.overlap} mm. Match repeated lines, then trim and tape.`,
      44,
      plan.pageHeight - 12,
      7,
    );
    text('Thin lines = boundaries, not foil/came cutting allowances.', 44, plan.pageHeight - 7, 7);
  }
  const unique = [...new Set(project.colors)];
  let legend = doc.addPage([pt(210), pt(297)]);
  unique.forEach((hex, i) => {
    if (i > 0 && i % 14 === 0) legend = doc.addPage([pt(210), pt(297)]);
    if (i % 14 === 0)
      legend.drawText(`${p.title} - color & construction reference`, {
        x: pt(15),
        y: pt(280),
        font,
        size: 13,
        color: ink,
      });
    const yy = 263 - (i % 14) * 11;
    legend.drawRectangle({
      x: pt(15),
      y: pt(yy - 4),
      width: pt(10),
      height: pt(7),
      color: color(hex),
      borderWidth: 0.3,
      borderColor: ink,
    });
    legend.drawText(
      `${hex.toUpperCase()}   Pieces: ${project.colors
        .map((c, j) => (c === hex ? j + 1 : null))
        .filter(Boolean)
        .join(', ')}`,
      { x: pt(30), y: pt(yy - 2), font, size: 9, color: ink },
    );
  });
  const lines = [
    'Digital validation is not physical testing. Review cutting feasibility before use.',
    'Screen colors approximate glass. Translucency, texture and light change the result.',
    'Allow for waste, glass direction, foil/came, solder and your chosen technique.',
    'Use eye protection; handle sharp glass and solder with suitable training/ventilation.',
    'Personal and small-scale handmade use. Do not redistribute the digital files.',
    'GlassPattern Studio | Pattern version ' + p.version + ' | ' + p.modified,
  ];
  lines.forEach((line, i) =>
    legend.drawText(line, { x: pt(15), y: pt(88 - i * 7), font, size: 8, color: ink }),
  );
  return doc.save();
}
