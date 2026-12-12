# Connecting a custom domain

The site runs at `https://muhammadsaeed0.github.io/` today. The pages build every absolute URL from
`SITE_URL` (the old address appears only as its default in `astro.config.mjs` and `deploy.yml`, plus the
README and the `test:live` script), so moving to your own domain is configuration only. No purchase is needed until
you decide on a domain.

DNS values below are from GitHub's documentation, "Managing a custom domain for your GitHub Pages site"
(checked December 2026). Check that page again before you configure them.

## 1. Buy a domain

Any registrar works (Namecheap, Cloudflare Registrar, Porkbun, GoDaddy, Squarespace, local
`.eg` registrars…). Choose one that offers DNS management. Compare renewal prices, not only the first-year price.

## 2. Verify the domain with GitHub (recommended, prevents takeovers)

GitHub profile → **Settings → Pages → Add a domain**. GitHub shows the exact `TXT` record to create (its name starts with `_github-pages-challenge-`). Add it at
your registrar, wait a few minutes, click **Verify**.

## 3. Add the domain to the repository first

Repository **MuhammadSaeed0.github.io → Settings → Pages → Custom domain** → type the domain → **Save**.

Do this *before* creating the DNS records. Pointing DNS at GitHub without registering the domain in the
repository lets someone else claim it.

This site deploys with GitHub Actions, so **no `CNAME` file is needed**: GitHub ignores it for Actions
deployments and keeps the domain in the repository settings.

## 4. Create the DNS records at your registrar

Delete any default `A`/`AAAA`/`CNAME`/parking records the registrar created for `@` and `www` first.

### Apex domain (`example.com`) — recommended setup

| Type | Name / Host | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `muhammadsaeed0.github.io` |

If your DNS provider supports `ALIAS`/`ANAME` (or Cloudflare's CNAME flattening), one `ALIAS @ →
muhammadsaeed0.github.io` record can replace the A/AAAA records.

With both apex and `www` configured, GitHub redirects one to the other automatically (whichever you typed
in step 3 is the primary).

### Subdomain only (`me.example.com`)

| Type | Name / Host | Value |
|---|---|---|
| CNAME | `me` | `muhammadsaeed0.github.io` |

Never point the CNAME at a repository path, and never use wildcard records (`*.example.com`).

**Cloudflare users:** set the records to **DNS only** (grey cloud) until GitHub has issued the certificate.

## 5. Check DNS

Propagation can take up to 24 hours.

```powershell
Resolve-DnsName example.com -Type A
Resolve-DnsName www.example.com -Type CNAME
```

## 6. Enable HTTPS

**Settings → Pages → Enforce HTTPS.** GitHub issues a free Let's Encrypt certificate; the checkbox can take
up to 24 hours to become available after DNS resolves.

## 7. Point the build at the new domain

Repository **Settings → Secrets and variables → Actions → Variables → New repository variable**:

| Name | Value |
|---|---|
| `SITE_URL` | `https://example.com` |

Leave `BASE_PATH` unset (`/`). Re-run the **Deploy to GitHub Pages** workflow (Actions tab → Run workflow).
Canonical URLs, `hreflang`, the sitemap, `robots.txt` and Open Graph tags now use the new domain.

The old `muhammadsaeed0.github.io` address keeps working and redirects to the custom domain.

## Moving to a different host later

The output in `dist/` is plain static files. Netlify, Cloudflare Pages, Vercel or any web server can host
it: build with `SITE_URL` set, upload `dist/`.
