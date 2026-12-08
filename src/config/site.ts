export const site = {
  name: 'GlassPattern',
  fullName: 'GlassPattern Studio',
  tagline: 'A little color. A little light. Something you made.',
  owner: 'Abhishek Debsharma',
  url: (import.meta.env.PUBLIC_SITE_URL || 'https://glasspattern.pages.dev').replace(/\/$/, ''),
  contact: import.meta.env.PUBLIC_CONTACT_EMAIL || '',
  currency: 'USD',
  logo: '/favicon.svg',
  verification: {
    google: import.meta.env.PUBLIC_GOOGLE_VERIFICATION || '',
    bing: import.meta.env.PUBLIC_BING_VERIFICATION || '',
  },
  publisherId: '',
  analyticsId: '',
  pricing: { individual: 299, collection: 999, bundle: 1999 },
  indexing: import.meta.env.PUBLIC_INDEXING_ENABLED === 'true',
  payments: false,
  ads: false,
  analytics: false,
  social: { pinterest: '', instagram: '' },
  updated: '2026-12-08',
} as const;
export const absolute = (path: string) => new URL(path, site.url).href;
