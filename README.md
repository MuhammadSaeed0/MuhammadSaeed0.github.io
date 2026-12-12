# Mohamed Saeed — Portfolio

Personal portfolio of Mohamed Saeed, full-stack .NET & Angular developer.
English and Arabic, light and dark, static, fast, and ready for a custom domain.

**Live:** https://muhammadsaeed0.github.io/ · [English](https://muhammadsaeed0.github.io/en/) · [العربية](https://muhammadsaeed0.github.io/ar/)

| | |
|---|---|
| Framework | [Astro 7](https://astro.build), static output, about 5 KB of JavaScript |
| Languages | `/en/` (LTR, default) and `/ar/` (RTL), each with its own metadata and `hreflang` |
| Styling | Plain CSS with design tokens and logical properties, no CSS framework |
| Fonts | Self-hosted (Fraunces, IBM Plex Sans, IBM Plex Sans Arabic, IBM Plex Mono) |
| Images | Optimised to responsive WebP at build time, lazy-loaded |
| Hosting | GitHub Pages, deployed by GitHub Actions on every push to `main` |
| Analytics | Optional and off by default (Umami recommended), see [docs/ANALYTICS.md](docs/ANALYTICS.md) |

## Quick start

```bash
npm install
npm run dev            # http://localhost:4321
npm run build          # outputs dist/
npm run preview        # serves dist/ on http://127.0.0.1:4321
npm run check:content  # validates content, lists placeholders
npm test               # end-to-end checks against the preview server
```

Node 22 or newer. `npm test` needs Playwright's Chromium once: `npx playwright install chromium`.

## Updating content

All content lives in `src/content/` as JSON. Every text has an `en` and an `ar` value. Components never
contain portfolio text. Full guide: [docs/CONTENT.md](docs/CONTENT.md).

| To change | Edit |
|---|---|
| Name, title, about, email, social links, CV | `src/content/profile.json` |
| Skills | `src/content/skills.json` |
| Work experience | `src/content/experience.json` |
| Projects | `src/content/projects.json` + screenshots in `src/assets/projects/` |
| Education / certifications | `src/content/education.json`, `src/content/certifications.json` |
| Interface labels (buttons, headings) | `src/i18n/ui.ts` |

Run `npm run check:content` after editing. Commit and push: the site redeploys itself.

## Project structure

```text
src/
  content/        JSON content + types.ts (the data contract)
  lib/content.ts  content repository: the only place pages read data from
  lib/site.ts     build-time configuration (analytics)
  i18n/ui.ts      interface strings, URL helpers, RTL text isolation
  components/     Header, Footer, ProjectCard, ProjectCover, Icon, Analytics
  components/sections/  one component per page section
  layouts/BaseLayout.astro  <head>, SEO, Open Graph, theme bootstrap
  pages/          / (language redirect), /[lang]/, /[lang]/projects/[slug]/, 404, robots.txt
  scripts/site.ts all client behaviour (theme, menu, filters, tracking)
  styles/global.css  design tokens and base styles
public/           favicons, Open Graph images, (CV PDFs go in public/cv/)
scripts/          content checker, OG image and favicon generator
tests/            Playwright + axe end-to-end checks
docs/             custom domain, analytics, admin dashboard, content, test report
```

## Configuration

Everything that differs between deployments is an environment variable (see `.env.example`). In GitHub
Actions they are **repository variables**, not secrets, because they are all public.

| Variable | Default | Purpose |
|---|---|---|
| `SITE_URL` | `https://muhammadsaeed0.github.io` | Canonical origin, sitemap, Open Graph URLs |
| `BASE_PATH` | `/` | Sub-path if the site is not at the domain root |
| `PUBLIC_ANALYTICS_PROVIDER` | `none` | `umami`, `plausible`, `ga4` or `none` |
| `PUBLIC_UMAMI_WEBSITE_ID` etc. | empty | Provider ids, see docs/ANALYTICS.md |

## Documentation

- [docs/CONTENT.md](docs/CONTENT.md): how to add projects, replace the CV, update experience
- [docs/CUSTOM_DOMAIN.md](docs/CUSTOM_DOMAIN.md): connect a domain from any registrar, DNS records, HTTPS
- [docs/ANALYTICS.md](docs/ANALYTICS.md): options compared, recommendation, how to enable
- [docs/ADMIN_DASHBOARD.md](docs/ADMIN_DASHBOARD.md): architecture and roadmap for a future admin dashboard
- [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md): what was tested and the results

## Why Astro

Compared for a static, bilingual, GitHub Pages site:

| Option | Verdict |
|---|---|
| **Astro** | Chosen. Static HTML by default, built-in i18n routing, image optimisation and sitemap, almost no client JS. Components can later fetch from an API at build time. |
| Next.js (static export) | Works, but ships React to every page and its image optimiser needs a server. |
| Angular SSG | Matches the owner's stack, but heavier output and more setup for a content site. |
| Plain HTML | Fastest, but bilingual pages and content reuse become copy-paste. |

## Licence

Code: MIT. Content, screenshots and the name are © Mohamed Saeed and not covered by the licence.
