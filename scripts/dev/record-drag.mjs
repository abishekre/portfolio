// Phone size: hold Tally, drag it slowly across to Streets' slot, let go.
import { chromium } from 'playwright';
const [base = 'http://localhost:4321', out = '.'] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 760 }, recordVideo: { dir: out, size: { width: 390, height: 760 } } });
await ctx.addInitScript(() => { localStorage.setItem('pf-unlocked', '1'); localStorage.setItem('pf-theme', 'light'); localStorage.removeItem('pf-order'); });
const p = await ctx.newPage();
await p.goto(base, { waitUntil: 'networkidle' });
await p.waitForTimeout(600);
const t = await p.locator('a.app[href="/tally"]').boundingBox();
const s = await p.locator('a.app[href="/streets"]').boundingBox();
await p.mouse.move(t.x + 30, t.y + 30);
await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
await p.waitForTimeout(500);
await p.mouse.move(t.x + 30, t.y + 30); await p.mouse.down();
for (let i = 1; i <= 40; i++) { await p.mouse.move(t.x + 30 + ((s.x - t.x) * i) / 40, t.y + 30); await p.waitForTimeout(25); }
await p.waitForTimeout(400);
await p.mouse.up();
await p.waitForTimeout(900);
await ctx.close(); await b.close();
