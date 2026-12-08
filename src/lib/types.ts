export type Point = [number, number];
export interface Piece {
  id: string;
  points: Point[];
  color: string;
}
export interface Pattern {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  difficulty: 'Beginner' | 'Intermediate';
  widthMM: number;
  heightMM: number;
  minWidthMM: number;
  pieces: Piece[];
  boundary: Point[];
  palette: string[];
  notes: string;
  license: string;
  provenance: string;
  validation: 'Digitally validated';
  version: number;
  created: string;
  modified: string;
  free: boolean;
}
export interface Project {
  version: 1;
  patternId: string;
  colors: string[];
  widthMM: number;
  rotation: number;
  mirror: boolean;
  seam: number;
}
