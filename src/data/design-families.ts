/** Conservative originality accounting after source-template review. Existing
 * variants stay available, but minor deformations/recolors are not new originals. */
export const legacyVariantFamilies: readonly (readonly string[])[] = [
  ['alpine-morning', 'blue-hour', 'desert-ridge'],
  ['painted-wings', 'monarch-study'],
  ['golden-bloom', 'winter-star'],
  ['daisy-day', 'solstice'],
  ['fern-and-light', 'amber-leaf', 'garden-orbit'],
  ['little-wren', 'swallow-sky', 'dove-at-dawn'],
  ['copper-wings', 'spring-wings'],
];
export const designFamily = (id: string) =>
  legacyVariantFamilies.find((group) => group.includes(id))?.[0] || id;

export const isIndependentPattern = (id: string) => designFamily(id) === id;
