import { designFamily } from './design-families';
import { categories, patterns, inCategory } from './patterns';
/** Existing categories are curated navigational collections, never new pattern counts. */
const seen = new Set<string>();
export const collections = categories.flatMap(([id, title, description]) => {
  const members = patterns.filter((p) => inCategory(p, id));
  const signature = members
    .map((p) => p.id)
    .sort()
    .join('|');
  const independentCompositions = new Set(members.map((p) => designFamily(p.id))).size;
  if (independentCompositions < 3 || members.length === patterns.length || seen.has(signature))
    return [];
  seen.add(signature);
  return [{ id, title, description, members, independentCompositions, url: `/patterns/${id}/` }];
});
