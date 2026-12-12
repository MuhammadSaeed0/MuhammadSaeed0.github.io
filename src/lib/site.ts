/**
 * Build-time site configuration. Values come from environment variables
 * (see .env.example) so the same code deploys to the GitHub Pages URL today
 * and to a custom domain later.
 */
export type AnalyticsProvider = 'none' | 'umami' | 'plausible' | 'ga4';

const env = import.meta.env;
const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

const provider = clean(env.PUBLIC_ANALYTICS_PROVIDER).toLowerCase() as AnalyticsProvider;

export const analytics = {
  provider: (['umami', 'plausible', 'ga4'] as const).includes(provider as never) ? provider : 'none',
  umami: {
    websiteId: clean(env.PUBLIC_UMAMI_WEBSITE_ID),
    src: clean(env.PUBLIC_UMAMI_SRC) || 'https://cloud.umami.is/script.js',
  },
  plausible: {
    domain: clean(env.PUBLIC_PLAUSIBLE_DOMAIN),
    src: clean(env.PUBLIC_PLAUSIBLE_SRC) || 'https://plausible.io/js/script.js',
  },
  ga4: { id: clean(env.PUBLIC_GA4_ID) },
} as const;

/** True only when a provider is chosen AND its id is present. */
export const analyticsEnabled =
  (analytics.provider === 'umami' && !!analytics.umami.websiteId) ||
  (analytics.provider === 'plausible' && !!analytics.plausible.domain) ||
  (analytics.provider === 'ga4' && /^G-[A-Z0-9]+$/.test(analytics.ga4.id));

export const repoUrl = 'https://github.com/MuhammadSaeed0/MuhammadSaeed0.github.io';
