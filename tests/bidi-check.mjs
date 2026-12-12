import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto('http://127.0.0.1:4321/ar/');
const r = await p.evaluate(() => {
  const el = [...document.querySelectorAll('bdi')].find((x) => x.textContent === '.NET');
  const t = el.firstChild; const rg = document.createRange();
  const pos = (i) => { rg.setStart(t, i); rg.setEnd(t, i + 1); return Math.round(rg.getBoundingClientRect().x); };
  return { dot: pos(0), N: pos(1), T: pos(3) };
});
console.log(r, r.dot < r.N ? 'OK: dot is left of N (.NET)' : 'BAD: dot is right of N');
await b.close();
