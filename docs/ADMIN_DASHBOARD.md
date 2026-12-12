# Future admin dashboard: architecture and roadmap

Version 1 is a static site with content in JSON files, edited through git. That is deliberate: no server,
no database, no login to secure, nothing to pay for. This document describes how to add a dashboard later
**without rebuilding the public site**.

## What is already in place

| Requirement | Where |
|---|---|
| Content separate from UI | All text and data in `src/content/*.json`; components only render |
| Reusable data models | `src/content/types.ts`: `Profile`, `SkillGroup`, `Experience`, `Project`, `Education`, `Certification`, `Localized<T>` |
| One access point for data | `src/lib/content.ts` (`getProfile()`, `getProjects()`…). Pages `await` these functions |
| Bilingual by design | Every text field is `{ en, ar }`, so a dashboard edits both languages in one form |
| Publish / unpublish | `published` flag on projects, experience, education, certifications |
| Ordering & featuring | `order`, `featured` on projects |
| Content validation | `scripts/check-content.mjs` runs in CI before every deploy |

## Options evaluated

| Option | Effort | Cost | Fit |
|---|---|---|---|
| **A. Git-based CMS** (Decap CMS / Sveltia CMS / TinaCMS) editing the JSON files | Low: one config file + `/admin` page | Free | Dashboard UI that commits to the repo; GitHub login. Uploads land in the repo. No backend to run. |
| **B. Supabase** (Postgres + Auth + Storage + Row Level Security) | Medium | Free tier | Real database and file storage; RLS gives public read-only, admin write. |
| **C. ASP.NET Core Web API + SQL Server** (your own stack) | High | Hosting needed (e.g. MonsterASP.NET, Azure) | Full control, showcases your skills; you own auth, backups and security updates. |
| Firebase | Medium | Free tier | Works, but Firestore's document model fits the relational data (projects ↔ tags) less well than Postgres. |

**Recommendation**

1. **Short term: option A (git-based CMS).** It turns the existing JSON into a dashboard in an afternoon,
   keeps the site 100% static and adds no attack surface: authentication is GitHub's, and every change is
   a reviewed git commit that triggers the existing deploy.
2. **If you want a real backend (or a showcase project): option C,** an ASP.NET Core API. It matches your
   stack and makes the admin dashboard itself a portfolio piece. Choose B instead if you want managed
   auth and storage with less code.

Both B and C keep the public site static: the build fetches content from the API, and a webhook triggers a
rebuild when content is published. Visitors never talk to the backend, so they can never write to it.

## How the switch works (options B and C)

Only `src/lib/content.ts` changes. For example:

```ts
const API = import.meta.env.CONTENT_API_URL; // build-time only, never exposed to the browser

export async function getProjects(): Promise<Project[]> {
  const res = await fetch(`${API}/projects?published=true`);
  if (!res.ok) throw new Error(`Content API ${res.status}`);
  return res.json(); // same Project[] shape as projects.json
}
```

Images: the API returns URLs (Supabase Storage / Azure Blob). Use Astro's `<Image>` with remote images
(`image.domains` in `astro.config.mjs`) so they are still optimised at build time.

Rebuild trigger: the dashboard calls GitHub's `repository_dispatch` API after "Publish". Add to
`.github/workflows/deploy.yml`:

```yaml
on:
  repository_dispatch:
    types: [content-published]
```

The token for that call lives **only on the server** (API secret or Supabase Edge Function secret).

## API contract (option C)

```text
GET    /api/profile                       public, read-only (used by the build)
GET    /api/projects?published=true       public, read-only
GET    /api/skills | /experience | /education | /certifications

POST   /api/admin/auth/login              → httpOnly, Secure, SameSite=Strict cookie
PUT    /api/admin/profile                 [Authorize(Roles = "Admin")]
POST   /api/admin/projects                [Authorize(Roles = "Admin")]
PUT    /api/admin/projects/{slug}
DELETE /api/admin/projects/{slug}
PATCH  /api/admin/projects/{slug}/publish
POST   /api/admin/uploads/images          validated type/size, stored in blob storage
POST   /api/admin/uploads/cv              PDF only, replaces public CV
POST   /api/admin/publish                 triggers the GitHub rebuild
```

Tables mirror `types.ts`: localized fields as `TitleEn` / `TitleAr` columns (or a `Translations` table),
`ProjectTags`, `ProjectImages(ProjectId, Url, AltEn, AltAr, SortOrder)`.

## Security rules (non-negotiable)

- No authentication code, password or secret key in this repository or in any frontend bundle.
  Everything prefixed `PUBLIC_` ends up in public HTML: never put a secret there.
- The public site has **no write path**: it is static files. All writes go through the dashboard to a
  server that checks the session and the admin role on every request.
- Admin login: ASP.NET Core Identity with hashed passwords + 2FA, or Supabase Auth with a single allowed
  admin user, or GitHub OAuth (option A). No hard-coded passwords, no "secret URL" admin pages.
- Supabase: enable Row Level Security on every table. Policy: `select` for `anon` where `published`,
  `insert/update/delete` only for the admin's user id. Only the anon key may reach a browser; the
  service-role key never leaves the server.
- Uploads: check MIME type and size on the server, re-encode images, store outside the web root, strip
  metadata from the CV PDF.
- Rate-limit and log admin endpoints; keep the admin app on its own sub-domain (e.g. `admin.example.com`).

## Roadmap

| Phase | Scope | Result |
|---|---|---|
| 0 (done) | JSON content, typed models, repository layer, CI validation | Public site, editable through git |
| 1 | Git-based CMS at `/admin` with GitHub login; fields mapped to the JSON files; image and CV upload into the repo | Edit everything from a browser form, both languages side by side |
| 2 | Backend (ASP.NET Core API or Supabase): schema from `types.ts`, import script from the JSON files, read endpoints | Content in a database; `content.ts` switched to `fetch` |
| 3 | Admin UI (Angular): CRUD for profile, skills, experience, projects; drag-to-reorder; publish toggle; image/CV upload; preview | Full dashboard |
| 4 | Publish webhook → `repository_dispatch` rebuild; audit log; backups | One-click publishing |
