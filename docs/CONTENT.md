# Updating the portfolio content

Everything a visitor reads comes from `src/content/*.json`. Each text field is an object with an `en` and
an `ar` value:

```json
"summary": { "en": "English text", "ar": "النص العربي" }
```

After any change run `npm run check:content`. It fails on missing translations, broken image paths or
duplicate slugs, and lists the placeholders that are still open. Then commit and push to `main`; GitHub
Actions rebuilds and deploys the site in about two minutes.

You can edit the JSON directly on github.com (pencil icon) if you are away from your computer.

## Add a project

1. Put screenshots in `src/assets/projects/` (PNG, JPG or WebP, any size; they are optimised at build time).
   Name them `<slug>-something.png`.
2. Add an object to `src/content/projects.json`:

```json
{
  "slug": "my-project",
  "title": { "en": "My Project", "ar": "مشروعي" },
  "summary": { "en": "One sentence.", "ar": "جملة واحدة." },
  "description": { "en": ["Paragraph 1", "Paragraph 2"], "ar": ["فقرة ١", "فقرة ٢"] },
  "features": { "en": ["Feature"], "ar": ["ميزة"] },
  "category": ["fullstack"],
  "tags": ["ASP.NET Core", "Angular"],
  "year": 2027,
  "featured": false,
  "published": true,
  "order": 6,
  "repo": "https://github.com/MuhammadSaeed0/my-project",
  "demo": null,
  "accent": "#2f7d6d",
  "images": [
    { "file": "my-project-home.png", "alt": { "en": "Home screen", "ar": "الشاشة الرئيسية" } }
  ]
}
```

- `category`: any of `fullstack`, `frontend`, `tools`, `ai`. Filter buttons appear only for categories in use.
- `featured: true` shows the badge, sorts the project first and includes it in the "Featured" filter.
- `published: false` hides a project without deleting it.
- `repo` / `demo`: `null` hides the button. Never add a link to a private repository.
- `images`: the first one is the cover; the others form the gallery on the project page. With no images
  a typographic cover is generated from the title and `accent` colour.
- The project page is created automatically at `/en/projects/<slug>/` and `/ar/projects/<slug>/`.

## Replace or add the CV

1. Export your CV as PDF. Put it in `public/cv/`, for example `public/cv/mohamed-saeed-cv-en.pdf`
   (and optionally an Arabic one).
2. In `src/content/profile.json`:

```json
"cv": { "en": "cv/mohamed-saeed-cv-en.pdf", "ar": "cv/mohamed-saeed-cv-ar.pdf", "updated": "2027-01-15" }
```

The download buttons appear automatically. To replace the CV later, overwrite the PDF (same file name) and
update `updated`. Remove the phone number and home address from a PDF that is publicly downloadable.

## Experience

`src/content/experience.json`. Dates are `"2022"` or `"2022-03"`; `"end": null` shows "Present".
If you do not want exact dates, leave `start` null and fill `periodNote` (for example "4 years").
`needsReview` is a list of fields you have not confirmed yet; `check:content` reminds you about them.
Delete it when the entry is accurate.

## Education and certifications

Empty arrays hide the section and its menu link. Add entries and the section appears:

```json
// education.json
[{ "id": "bsc", "institution": { "en": "Cairo University", "ar": "جامعة القاهرة" },
   "degree": { "en": "B.Sc. …", "ar": "بكالوريوس …" }, "start": "2016", "end": "2020",
   "notes": null, "published": true }]

// certifications.json
[{ "id": "az-204", "name": { "en": "…", "ar": "…" }, "issuer": { "en": "Microsoft", "ar": "مايكروسوفت" },
   "date": "2026-05", "url": "https://learn.microsoft.com/…", "published": true }]
```

## Social links and email

`profile.json` → `socials`. A link is shown only when `visible` is `true` and `url` is not empty. To add
LinkedIn, paste the profile URL and set `visible: true`. Available icons: `github`, `linkedin`, `mail`,
`x`, `youtube`, `website`, `stackoverflow`.

## Profile photo

The site uses an "MS" monogram. To use a photo instead, add `src/assets/` support in `Header.astro` /
`Hero.astro` (the `photo` field in `profile.json` is reserved for this).

## Social preview images and favicons

`public/og/og-en.png`, `public/og/og-ar.png` and the PNG favicons are generated from `profile.json`.
After changing your name or title run `npm run assets` and commit the new images.

## Interface text

Buttons, headings and messages live in `src/i18n/ui.ts`, in both languages. Arabic text that contains
English words (technologies, product names) is handled automatically: every Latin run is wrapped in
`<bdi dir="ltr">` so the word order stays correct in right-to-left sentences.
