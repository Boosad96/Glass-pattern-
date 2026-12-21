import { accessMode } from './access';
export const site = {
  name: 'Stainora',
  fullName: 'Stainora',
  tagline: 'Design. Color. Create.',
  owner: 'Abhishek Debsharma',
  url: (import.meta.env.PUBLIC_SITE_URL || 'https://stainora.com').replace(/\/$/, ''),
  contact: import.meta.env.PUBLIC_CONTACT_EMAIL || '',
  currency: 'USD',
  logo: '/favicon.svg',
  verification: {
    google: import.meta.env.PUBLIC_GOOGLE_VERIFICATION || '',
    bing: import.meta.env.PUBLIC_BING_VERIFICATION || '',
  },
  publisherId: '',
  analyticsId: 'G-LJP8S932VV',
  pricing: { individual: 299, collection: 999, bundle: 1999 },
  indexing: import.meta.env.PUBLIC_INDEXING_ENABLED === 'true',
  accessMode: accessMode(import.meta.env.PUBLIC_ACCESS_MODE),
  payments: false,
  ads: false,
  analytics: import.meta.env.PROD && import.meta.env.PUBLIC_INDEXING_ENABLED === 'true',
  social: { pinterest: '', instagram: '' },
  updated: '2026-12-10',
} as const;
export const absolute = (path: string) => new URL(path, site.url).href;
