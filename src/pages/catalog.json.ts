import type { APIRoute } from 'astro';
import { patterns } from '../data/patterns';
import { absolute } from '../config/site';
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      patterns.map(
        ({
          id,
          title,
          description,
          category,
          difficulty,
          pieces,
          widthMM,
          heightMM,
          validation,
          modified,
        }) => ({
          id,
          title,
          description,
          category,
          difficulty,
          pieceCount: pieces.length,
          widthMM,
          heightMM,
          validation,
          physicallyTested: false,
          modified,
          url: absolute(`/patterns/${id}/`),
          preview: absolute(`/patterns/${id}.svg`),
        }),
      ),
    ),
    { headers: { 'Content-Type': 'application/json' } },
  );
