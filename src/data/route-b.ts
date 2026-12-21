import panels from './premium.json';
import { prices, type Tier } from '../config/premium';

export const editions = [
  ...panels.map(({ id, name }) => ({ id, name, tier: 'single' as Tier })),
  { id: 'collection', name: 'Garden Collection', tier: 'collection' as Tier },
  { id: 'bundle', name: 'Complete Bundle', tier: 'bundle' as Tier },
].map((p) => ({ ...p, amount: prices[p.tier].inr * 100 }));
