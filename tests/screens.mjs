import { chromium } from 'playwright';
const out = process.argv[2];
const b = await chromium.launch();
const cases = [
  ['en-light-desktop', '/en/', 'light', 1440, 900],
  ['ar-dark-desktop', '/ar/', 'dark', 1440, 900],
  ['ar-light-mobile', '/ar/', 'light', 390, 844],
  ['en-dark-mobile', '/en/', 'dark', 390, 844],
  ['en-project', '/en/projects/devpath/', 'light', 1280, 900],
  ['ar-project', '/ar/projects/riwaq/', 'dark', 1280, 900],
];
for (const [name, path, theme, w, h] of cases) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:4321' + path, { waitUntil: 'networkidle' });
  await p.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
    await document.fonts.ready;
  });
  await p.waitForLoadState('networkidle');
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  await ctx.close();
}
await b.close();
console.log('done');
