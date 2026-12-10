import { categories, patterns, inCategory } from './patterns';
/** Existing categories are curated navigational collections, never new pattern counts. */
const seen = new Set<string>();
export const collections = categories.flatMap(([id, title, description]) => {
  const members = patterns.filter((p) => inCategory(p, id));
  const signature = members
    .map((p) => p.id)
    .sort()
    .join('|');
  if (members.length < 3 || members.length === patterns.length || seen.has(signature)) return [];
  seen.add(signature);
  return [{ id, title, description, members, url: `/patterns/${id}/` }];
});
