# Testing report

Date: 12 December 2026 · Build: Astro 7.5, Node 24 · Target: https://muhammadsaeed0.github.io/

## How to re-run

```bash
npm run build && npm run preview          # terminal 1
npm test                                  # terminal 2, against the local preview
npm run test:live                         # against the deployed site
npm run check:content                     # content validation (also runs in CI)
```

`tests/site.test.mjs` uses Playwright (Chromium) and axe-core.

## Automated results: 36 / 36 passed (local preview and live site)

| Area | Checks | Result |
|---|---|---|
| Language | `/` redirects to `/en/`; switcher opens `/ar/` with `lang="ar" dir="rtl"`; preference remembered on next visit (localStorage) | Pass |
| Theme | Follows the OS setting; toggle switches; choice persists after reload. No flash of the wrong theme by construction (inline script in `<head>` sets it before first paint; not measured) | Pass |
| Responsive | No horizontal overflow at 360 px, 768 px, 1366 px on 9 pages (both languages, every project page, 404) | Pass |
| Navigation | Mobile menu opens, navigates to the section and closes; Escape closes it and returns focus to the button | Pass |
| Projects | All 5 shown; text search; empty state and reset; category filter; featured filter; Arabic search ignores diacritics | Pass |
| Links | Every internal link, image, stylesheet and script resolves; every in-page anchor exists; 8 external links (GitHub repos, live demo, profile) return < 400 | Pass |
| SEO | Title, description, canonical, Open Graph image, 3 `hreflang` links and exactly one `h1` per page; `robots.txt`, sitemap, OG images, favicon, manifest served | Pass |
| Accessibility | axe-core WCAG 2.1 A/AA: 0 violations on EN and AR home and project pages, in light and dark | Pass |

## CV download

No CV PDF is configured yet, so no download button is rendered. The CV section shows a working
"Request my CV by email" link (`mailto:` with a prefilled subject), tested in the link check. When a PDF is
added (docs/CONTENT.md), `check:content` fails the build if the file is missing.

## Manual / visual review

Screenshots reviewed at 1440 px (EN light, AR dark), 1280 px (project pages) and 390 px (AR light, EN dark):

- Arabic text with English terms (".NET", "ASP.NET Core", "SQL Server") keeps the correct order; the dot
  of ".NET" was measured in the browser to render left of "N".
- Arrows point in the reading direction in both languages; logos, code and tags are never mirrored.
- The SQL card in the hero stays left-to-right in Arabic (it is code); its result rows use Arabic labels.
- Project pages: cover, facts, actions, highlights, gallery and "next project" render in both languages.

## Performance (Lighthouse, local machine)

| Page | Desktop | Mobile (simulated slow 4G, 4× CPU) |
|---|---|---|
| `/en/` | 99 (LCP 0.8 s, CLS 0) | 81 (FCP 1.4 s, LCP 1.4 s, CLS 0) |
| `/ar/` | 88 (LCP 0.9 s, CLS 0) | 73 (FCP 1.4 s, LCP 1.4 s, CLS 0) |

Accessibility, Best Practices and SEO scored 100 on the live site.

The mobile score is held back by Total Blocking Time, and that number is inflated by the test machine:
the same setup reports 380 ms of layout time for `example.com` (22 elements). Re-check on
https://pagespeed.web.dev (Google's servers); its daily API quota was exhausted during this session.

Optimisations applied: static HTML, 4.6 KB of JavaScript in total, self-hosted fonts with `unicode-range`
subsets and preloading of the two above-the-fold fonts per language, responsive WebP images
(e.g. 231 KB PNG → 12–48 KB WebP), lazy loading below the fold, hero text visible without waiting for
JavaScript (LCP went from 3.3 s to 1.4 s on mobile), no layout shift.

## Known limitations

- `npm audit` reports 4 moderate advisories in `svgo` / `css-what`, used only at build time by Astro for
  SVG optimisation of trusted local files. They do not reach visitors. The suggested fix is a downgrade of
  Astro, so it was not applied; update Astro when a patched release is available.
- Education, certifications, LinkedIn and the CV PDF are not filled in yet (see `npm run check:content`).
