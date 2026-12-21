import { isIndependentPattern } from '../data/design-families';
import type { APIRoute } from 'astro';
import { site, absolute } from '../config/site';
import { patterns, categories, indexableCategory, inCategory } from '../data/patterns';
import { referralPreviews } from '../data/referral-previews';
import { previewSlug, previewImage } from '../lib/release-preview';
import { guides } from '../data/guides';
import { info } from '../data/info';
export const GET: APIRoute = () => {
  const paths = [
    '/',
    '/patterns/',
    '/collections/',
    '/guides/',
    '/tools/',
    '/pricing/',
    '/premium/',
    ...info.map((p) => `/${p.slug}/`),
    ...categories.filter((c) => indexableCategory(c[0])).map((c) => `/patterns/${c[0]}/`),
    ...patterns.filter((p) => isIndependentPattern(p.id)).map((p) => `/patterns/${p.slug}/`),
    ...referralPreviews.map((p) => `/referral-patterns/${previewSlug(p)}/`),
    ...guides.map((g) => `/guides/${g.slug}/`),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${(site.indexing
      ? paths
      : []
    )
      .map((path) => {
        const p = patterns.find((p) => path === `/patterns/${p.slug}/`);
        const release = referralPreviews.find(
          (p) => path === `/referral-patterns/${previewSlug(p)}/`,
        );
        const category = categories.find((c) => path === `/patterns/${c[0]}/`);
        const guide = guides.find((g) => path === `/guides/${g.slug}/`);
        const information = info.find((i) => path === `/${i.slug}/`);
        const members = category
          ? patterns.filter((p) => inCategory(p, category[0]))
          : ['/patterns/', '/collections/', '/pricing/'].includes(path)
            ? patterns
            : [];
        const modified =
          p?.modified ||
          release?.modified ||
          guide?.modified ||
          information?.modified ||
          (['/', '/pricing/', '/collections/', '/patterns/'].includes(path)
            ? '2026-12-12'
            : null) ||
          (members.length
            ? members
                .map((p) => p.modified)
                .sort()
                .at(-1)!
            : site.updated);
        const artwork = p ? `/patterns/${p.slug}.svg` : release ? previewImage(release) : null;
        return `<url><loc>${absolute(path)}</loc><lastmod>${modified}</lastmod>${artwork ? `<image:image><image:loc>${absolute(artwork)}</image:loc></image:image>` : ''}</url>`;
      })
      .join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
