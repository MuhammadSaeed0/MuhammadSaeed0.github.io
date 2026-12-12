// Dev helper: measures layout/style cost of /en/ under 4x CPU throttling.
// node tests/profile-layout.mjs <label> [block-fonts] [css-to-inject]
import { chromium } from 'playwright';
const [label, mode = '', css = ''] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 412, height: 823 } });
if (mode === 'block-fonts') await p.route('**/*.woff2', (r) => r.abort());
if (css) await p.addInitScript((c) => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = c; document.head.append(s); }), css);
const c = await p.context().newCDPSession(p);
await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await c.send('Performance.enable');
await p.goto(process.env.URL || 'http://127.0.0.1:4321/en/', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const m = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
const nodes = await p.evaluate(() => document.querySelectorAll('*').length);
console.log(label, 'layouts', m.LayoutCount, 'layout', (m.LayoutDuration * 1000).toFixed(0) + 'ms', 'style', (m.RecalcStyleDuration * 1000).toFixed(0) + 'ms', 'nodes', nodes);
await b.close();
