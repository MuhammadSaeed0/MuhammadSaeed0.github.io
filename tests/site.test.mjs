// End-to-end checks for the built site.
// Usage: npm run build && npm run preview  (in another terminal)
//        node tests/site.test.mjs [baseUrl]
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const BASE = (process.argv.slice(2).find((a) => a.startsWith('http')) || 'http://127.0.0.1:4321').replace(/\/$/, '');
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

const browser = await chromium.launch();

// 1. Root redirect + language persistence
{
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto(BASE + '/');
  await p.waitForURL(/\/en\/$/);
  check('root redirects to /en/ by default', p.url().endsWith('/en/'));
  await p.click('[data-lang-switch="ar"]');
  await p.waitForURL(/\/ar\/$/);
  const html = await p.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir }));
  check('language switch opens Arabic RTL page', html.lang === 'ar' && html.dir === 'rtl', JSON.stringify(html));
  await p.goto(BASE + '/');
  await p.waitForURL(/\/ar\/$/);
  check('language preference remembered on next visit', p.url().endsWith('/ar/'));
  await ctx.close();
}

// 2. Theme toggle + persistence
{
  const ctx = await browser.newContext({ colorScheme: 'light' });
  const p = await ctx.newPage();
  await p.goto(BASE + '/en/');
  const before = await p.getAttribute('html', 'data-theme');
  await p.click('[data-theme-toggle]');
  const after = await p.getAttribute('html', 'data-theme');
  await p.reload();
  const reloaded = await p.getAttribute('html', 'data-theme');
  check('theme follows system (light)', before === 'light');
  check('theme toggle switches to dark', after === 'dark');
  check('theme choice persists after reload', reloaded === 'dark');
  await ctx.close();
}

// 3. Layout: no horizontal overflow on any page, any width, both languages
const pages = ['/en/', '/ar/', '/en/projects/devpath/', '/ar/projects/devpath/', '/en/projects/riwaq/', '/ar/projects/lessons-centre/', '/en/projects/pdf-ocr/', '/404.html'];
for (const [label, width] of [['mobile', 360], ['tablet', 768], ['desktop', 1366]]) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 } });
  const p = await ctx.newPage();
  const bad = [];
  for (const path of pages) {
    await p.goto(BASE + path);
    const sw = await p.evaluate(() => document.documentElement.scrollWidth);
    if (sw > width + 1) bad.push(`${path} (${sw}px)`);
  }
  check(`no horizontal overflow on ${label} (${width}px)`, bad.length === 0, bad.join(', '));
  await ctx.close();
}

// 4. Mobile menu
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const p = await ctx.newPage();
  await p.goto(BASE + '/ar/');
  const hiddenBefore = !(await p.isVisible('[data-nav] a[href="#projects"]'));
  await p.click('[data-menu-toggle]');
  await p.waitForTimeout(350);
  const visible = await p.isVisible('[data-nav] a[href="#projects"]');
  await p.click('[data-nav] a[href="#projects"]');
  await p.waitForTimeout(350);
  const closed = (await p.getAttribute('[data-menu-toggle]', 'aria-expanded')) === 'false';
  check('mobile menu opens, navigates and closes', hiddenBefore && visible && closed && p.url().endsWith('#projects'));
  await p.click('[data-menu-toggle]');
  await p.keyboard.press('Escape');
  const escClosed = (await p.getAttribute('[data-menu-toggle]', 'aria-expanded')) === 'false';
  const focusBack = await p.evaluate(() => document.activeElement?.hasAttribute('data-menu-toggle'));
  check('Escape closes the mobile menu and returns focus', escClosed && focusBack);
  await ctx.close();
}

// 5. Project search and filters
{
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto(BASE + '/en/');
  const visibleCards = () => p.$$eval('[data-project]', (els) => els.filter((e) => !e.hidden).length);
  const total = await visibleCards();
  await p.fill('[data-project-search]', 'python');
  const py = await visibleCards();
  await p.fill('[data-project-search]', 'zzzz-nothing');
  const none = await visibleCards();
  const emptyShown = await p.isVisible('[data-project-empty]');
  await p.click('[data-project-reset]');
  await p.click('[data-filter="ai"]');
  const ai = await visibleCards();
  await p.click('[data-filter="featured"]');
  const featured = await visibleCards();
  check('projects: all shown initially', total === 4, String(total));
  check('projects: text search', py === 1, String(py));
  check('projects: empty state + reset', none === 0 && emptyShown);
  check('projects: category filter', ai === 1, String(ai));
  check('projects: featured filter', featured === 3, String(featured));
  await p.goto(BASE + '/ar/');
  await p.fill('[data-project-search]', 'رواق');
  check('projects: Arabic search ignores diacritics', (await visibleCards()) === 1);
  await ctx.close();
}

// 6. Links: every internal link and asset resolves; external links listed
{
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  const seen = new Set();
  const broken = [];
  const external = new Set();
  for (const path of pages.filter((x) => !x.includes('404'))) {
    await p.goto(BASE + path);
    const links = await p.$$eval('a[href], link[href], img[src], script[src]', (els) =>
      els.map((e) => e.href || e.src).filter(Boolean),
    );
    for (const raw of links) {
      const u = new URL(raw);
      if (u.protocol === 'mailto:') continue;
      if (u.origin !== new URL(BASE).origin) { external.add(u.origin + u.pathname); continue; }
      const key = u.pathname;
      if (seen.has(key)) continue;
      seen.add(key);
      const res = await p.request.get(BASE + key);
      if (res.status() >= 400) broken.push(`${key} → ${res.status()}`);
    }
    // In-page anchors must exist
    const anchors = await p.$$eval('a[href^="#"]', (els) => els.map((e) => e.getAttribute('href')).filter((h) => h.length > 1));
    for (const a of anchors) if (!(await p.$(a))) broken.push(`${path}${a} (missing anchor)`);
  }
  check('internal links and assets resolve', broken.length === 0, broken.join(', '));
  const extBroken = [];
  // Before the first deploy the production site and its repo do not exist yet;
  // pass --skip-own to ignore them when testing locally.
  const skipOwn = process.argv.includes('--skip-own');
  for (const u of external) {
    if (skipOwn && /muhammadsaeed0\.github\.io/i.test(u)) continue;
    try {
      const res = await p.request.get(u, { timeout: 25000 });
      // LinkedIn answers automated requests with its own 999 status; the profile is checked by hand.
      const botBlocked = /linkedin\.com/i.test(u) && res.status() === 999;
      if (res.status() >= 400 && !botBlocked) extBroken.push(`${u} → ${res.status()}`);
    } catch (e) { extBroken.push(`${u} → ${e.message.split('\n')[0]}`); }
  }
  check(`external links reachable (${external.size})`, extBroken.length === 0, extBroken.join(', '));
  await ctx.close();
}

// 7. SEO metadata
{
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  for (const path of ['/en/', '/ar/', '/ar/projects/riwaq/']) {
    await p.goto(BASE + path);
    const m = await p.evaluate(() => ({
      title: document.title,
      desc: document.querySelector('meta[name=description]')?.content,
      canonical: document.querySelector('link[rel=canonical]')?.href,
      ogImage: document.querySelector('meta[property="og:image"]')?.content,
      hreflang: document.querySelectorAll('link[hreflang]').length,
      h1: document.querySelectorAll('h1').length,
    }));
    check(`SEO meta on ${path}`, !!m.title && !!m.desc && !!m.canonical && !!m.ogImage && m.hreflang === 3 && m.h1 === 1, JSON.stringify({ h1: m.h1, hreflang: m.hreflang }));
  }
  for (const f of ['/robots.txt', '/sitemap-index.xml', '/og/og-en.png', '/og/og-ar.png', '/favicon.svg', '/site.webmanifest']) {
    const res = await p.request.get(BASE + f);
    check(`${f} served`, res.status() === 200);
  }
  await ctx.close();
}

// 8. Accessibility (axe, WCAG 2.1 AA) in both themes and languages
for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ colorScheme: theme, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  for (const path of ['/en/', '/ar/', '/en/projects/devpath/', '/ar/projects/riwaq/']) {
    await p.goto(BASE + path);
    const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const v = r.violations.map((x) => `${x.id}(${x.nodes.length}): ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
    check(`axe ${theme} ${path}`, v.length === 0, v.join('; '));
  }
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
