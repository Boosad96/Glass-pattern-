import type { APIRoute } from 'astro';
import { absolute } from '../config/site';
export const GET: APIRoute = () =>
  new Response(
    `User-agent: *\nAllow: /\nDisallow: /api/\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: Google-Extended\nDisallow: /\n\nSitemap: ${absolute('/sitemap.xml')}\n`,
    { headers: { 'Content-Type': 'text/plain' } },
  );
