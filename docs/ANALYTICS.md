# Analytics

Analytics is **off** by default. The site loads no tracking script and sets no cookies until you choose a
provider and add its id as a repository variable. If the variables are missing or wrong, the page renders
exactly as without analytics.

## Recommendation: Umami Cloud (free tier)

| | Umami Cloud | Plausible | Google Analytics 4 |
|---|---|---|---|
| Cost | Free hobby tier | Paid (trial only) or self-host | Free |
| Cookies / consent banner | No cookies, no banner needed | No cookies, no banner needed | Cookies; consent banner required for EU/UK visitors |
| Personal data | No IP stored, anonymous | No IP stored, anonymous | Pseudonymous ids, data used by Google |
| Script size | ~2 KB | ~1 KB | ~90 KB |
| Static hosting | Yes | Yes | Yes |
| Custom events | Yes | Yes | Yes |
| Self-host later | Yes (open source) | Yes (open source) | No |

Umami gives everything a portfolio needs (visits, page views, referrers, countries, devices, popular
sections, clicks) for free, without cookies and without a consent banner. Plausible is equivalent but paid.
GA4 is free but heavier and needs a consent banner to be used lawfully with EU/UK visitors. Check Umami's
current free-tier limits on their pricing page before you sign up; they may change.

## What is measured

| Event | When | Data sent |
|---|---|---|
| Page view | Every page (automatic) | URL path, referrer, browser, country (from the provider) |
| `section-view` | A home-page section is shown for the first time | `section`: about, skills, experience, projects, cv, contact |
| `outbound` | Click on GitHub, repo, demo, email links | `label`, e.g. `repo-devpath` |
| `cv-download` / `cv-request` | CV button clicked | `label` |
| `project-filter` | Category filter used | `filter` |
| `project-search` | Search typed (text is **not** sent) | none |
| `language-change`, `theme-change` | Switches | `lang` / `theme` |
| `email-copy` | Copy-address button | none |

No names, email addresses, search text or other personal information are ever sent. Umami is loaded with
`data-do-not-track="true"` (honours the browser's Do Not Track) and `data-exclude-search="true"` (drops
query strings).

## Enable Umami

1. Create an account at https://cloud.umami.is and **Add website** with your site's domain.
2. Copy the **Website ID** (a UUID) from the website's settings.
3. GitHub repository → **Settings → Secrets and variables → Actions → Variables**, add:

   | Name | Value |
   |---|---|
   | `PUBLIC_ANALYTICS_PROVIDER` | `umami` |
   | `PUBLIC_UMAMI_WEBSITE_ID` | the Website ID |

4. **Actions → Deploy to GitHub Pages → Run workflow.** Visit the site; the visit appears in Umami within a
   minute. Popular sections are under **Events → section-view**.

For a self-hosted Umami, also set `PUBLIC_UMAMI_SRC` to `https://your-umami-host/script.js`.

## Other providers

- **Plausible:** `PUBLIC_ANALYTICS_PROVIDER=plausible`, `PUBLIC_PLAUSIBLE_DOMAIN=your-domain`.
- **GA4:** `PUBLIC_ANALYTICS_PROVIDER=ga4`, `PUBLIC_GA4_ID=G-XXXXXXX`. Consent mode is set to *denied* by
  default, so GA4 sends only cookieless pings until you add a consent banner that grants
  `analytics_storage`.

## Disable

Set `PUBLIC_ANALYTICS_PROVIDER` to `none` (or delete it) and redeploy.

## Local builds

Copy `.env.example` to `.env` to test a provider locally. `.env` is git-ignored.
