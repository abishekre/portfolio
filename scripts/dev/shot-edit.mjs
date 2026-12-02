// Edit mode on phone and desktop, after one move (so Reset shows).
import { chromium } from 'playwright';
const [base = 'http://localhost:4321', out = '.'] = process.argv.slice(2);
const b = await chromium.launch();
for (const [name, opts] of [['phone', { viewport: { width: 393, height: 692 }, deviceScaleFactor: 2 }], ['desk', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }]]) {
  const p = await b.newPage(opts);
  await p.addInitScript(() => { localStorage.setItem('pf-unlocked', '1'); localStorage.setItem('pf-theme', 'light'); localStorage.removeItem('pf-order'); });
  await p.goto(base, { waitUntil: 'networkidle' });
  const t = await p.locator('a.app[href="/tally"]').boundingBox();
  const k = await p.locator('a.app[href="/kcal"]').boundingBox();
  await p.mouse.move(t.x + 30, t.y + 30); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
  await p.waitForTimeout(600);
  const t2 = await p.locator('a.app[href="/tally"]').boundingBox(); // the bar may have moved things
  const k2 = await p.locator('a.app[href="/kcal"]').boundingBox();
  Object.assign(t, t2); Object.assign(k, k2);
  await p.mouse.move(t.x + 30, t.y + 30); await p.mouse.down();
  for (let i = 1; i <= 10; i++) await p.mouse.move(t.x + 30 + ((k.x - t.x) * i) / 10, k.y + 30);
  await p.mouse.up(); await p.waitForTimeout(700);
  const phone = name === 'desk' ? await p.locator('.phone').boundingBox() : null;
  await p.screenshot({ path: `${out}/edit-${name}.png`, clip: phone ? { x: phone.x, y: phone.y, width: phone.width, height: 400 } : undefined });
  await p.close();
}
await b.close();
