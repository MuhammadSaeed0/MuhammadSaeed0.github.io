// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Every deployment-specific value comes from the environment (see .env.example),
// so moving to a custom domain never requires a code change.
const SITE_URL = (process.env.SITE_URL || 'https://muhammadsaeed0.github.io').replace(/\/$/, '');
const BASE_PATH = process.env.BASE_PATH || '/';

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  output: 'static',
  i18n: {
    locales: ['en', 'ar'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', ar: 'ar' } },
      filter: (page) => !page.endsWith('/404/'),
    }),
  ],
  build: { format: 'directory' },
  image: { responsiveStyles: false },
});
