// Generates the social preview images (public/og/og-{en,ar}.png) and the PNG
// favicons from content/profile.json and public/favicon.svg.
// Run after changing your name or title:  npm run assets
import { chromium } from 'playwright';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = (p) => pathToFileURL(path.join(root, 'node_modules', p)).href;
const profile = JSON.parse(await readFile(path.join(root, 'src/content/profile.json'), 'utf8'));
const skills = JSON.parse(await readFile(path.join(root, 'src/content/skills.json'), 'utf8'));

const fonts = `
@font-face{font-family:Fraunces;src:url(${nm('@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2')});font-weight:100 900}
@font-face{font-family:Plex;src:url(${nm('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2')});font-weight:400}
@font-face{font-family:Plex;src:url(${nm('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2')});font-weight:600}
@font-face{font-family:PlexAr;src:url(${nm('@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2')});font-weight:400}
@font-face{font-family:PlexAr;src:url(${nm('@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2')});font-weight:700}
@font-face{font-family:Mono;src:url(${nm('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2')})}`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/‎/g, '');
const isolate = (s) =>
  esc(s).replace(/[A-Za-z.#][A-Za-z0-9.#+\-/]*(?: [A-Za-z0-9.#+][A-Za-z0-9.#+\-/]*)*/g, (m) => {
    const run = m.replace(/[.\-/]+$/, '');
    return `<bdi dir="ltr">${run}</bdi>${m.slice(run.length)}`;
  });

function og(locale) {
  const ar = locale === 'ar';
  const tags = skills.flatMap((g) => g.skills.slice(0, 2)).slice(0, 6);
  return `<!doctype html><html lang="${locale}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
${fonts}
*{margin:0;box-sizing:border-box}
html{overflow:hidden;width:1200px;height:630px}
body{width:1200px;height:630px;background:#111315;color:#ece8e1;font-family:${ar ? 'PlexAr' : 'Plex'},sans-serif;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(#2a2f36 1px,transparent 1px),linear-gradient(90deg,#2a2f36 1px,transparent 1px);background-size:48px 48px;-webkit-mask-image:radial-gradient(ellipse 70% 80% at ${ar ? '20%' : '80%'} 20%,#000,transparent 75%);opacity:.7}
.glow{position:absolute;width:620px;height:620px;border-radius:50%;background:radial-gradient(circle,rgba(108,196,174,.35),transparent 65%);top:-220px;${ar ? 'left' : 'right'}:-160px}
.wrap{position:absolute;inset:72px 80px;display:flex;flex-direction:column}
.mono{font-family:Mono,monospace}
.top{display:flex;align-items:center;gap:18px;font-size:22px;color:#8fd6c3}
.mg{width:56px;height:56px;border-radius:50%;background:#ece8e1;color:#111315;display:grid;place-items:center;font-family:Fraunces;font-weight:600;font-size:24px;direction:ltr}
h1{margin-top:auto;font-family:${ar ? 'PlexAr' : 'Fraunces'};font-weight:${ar ? 700 : 500};font-size:${ar ? 104 : 112}px;line-height:1;letter-spacing:${ar ? 0 : '-0.03em'}}
.title{margin-top:22px;font-size:36px;color:#c9c5bd}
.tags{display:flex;flex-wrap:wrap;gap:10px;margin-top:40px;direction:ltr;justify-content:${ar ? 'flex-end' : 'flex-start'}}
.tag{font-family:Mono;font-size:20px;padding:6px 16px;border:1px solid #3a4049;border-radius:999px;color:#c9c5bd}
bdi{unicode-bidi:isolate}
</style></head><body><div class="grid"></div><div class="glow"></div>
<div class="wrap">
  <div class="top"><span class="mg">${profile.initials}</span><span class="mono">github.com/MuhammadSaeed0</span></div>
  <h1>${esc(profile.name[locale])}</h1>
  <p class="title">${ar ? isolate(profile.title.ar) : esc(profile.title.en)}</p>
  <div class="tags">${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
</div></body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await mkdir(path.join(root, 'public/og'), { recursive: true });
for (const locale of ['en', 'ar']) {
  // Load from a file:// URL so the local font files are allowed to load.
  const tmp = path.join(os.tmpdir(), `og-${locale}-${process.pid}.html`);
  await writeFile(tmp, og(locale), 'utf8');
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await rm(tmp);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, `public/og/og-${locale}.png`) });
  console.log(`public/og/og-${locale}.png`);
}

const svg = await readFile(path.join(root, 'public/favicon.svg'), 'utf8');
for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['android-chrome-192.png', 192], ['android-chrome-512.png', 512]]) {
  await page.setViewportSize({ width: size, height: size });
  // Apple icons should not be transparent: draw on the page background colour.
  const bg = name.startsWith('apple') ? '#f5f2ec' : 'transparent';
  await page.setContent(`<html><body style="margin:0;background:${bg}">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: path.join(root, 'public', name), omitBackground: bg === 'transparent' });
  console.log(`public/${name}`);
}
await browser.close();
