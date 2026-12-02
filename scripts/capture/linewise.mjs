// Linewise screens at phone size from the live site. No speed test is run (that would use real data).
// The visitor's own IP and ISP are swapped for placeholders before each shot, so none of it gets published.
// Usage: node scripts/capture/linewise.mjs
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const dir = 'content/projects/linewise/screens';
await mkdir(dir, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
const scrub = () =>
  p.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) {
      n.textContent = n.textContent
        .replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, '203.0.113.24')
        .replace(/[0-9a-f]{1,4}(:[0-9a-f]{0,4}){3,7}/gi, '2001:db8::24')
        .replace(/Kerala Vision( Broad Band)?/gi, 'Your ISP');
    }
    // Form fields too (the ISP check pre-fills the provider's name).
    for (const f of document.querySelectorAll('input, textarea')) {
      if (/Kerala Vision/i.test(f.value)) f.value = 'Your ISP';
      if (/\d{1,3}(\.\d{1,3}){3}/.test(f.value)) f.value = '203.0.113.24';
    }
  });
await p.goto('https://speed.abishekre.in/app/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
await p.getByText('Work & calls').first().click().catch(() => {});
await p.waitForTimeout(800);
let n = 1;
for (const tab of ['Test', 'Plan', 'Home', 'ISP', 'Tools']) {
  if (tab !== 'Test') await p.getByRole('button', { name: tab, exact: true }).last().click().catch(() => p.getByText(tab, { exact: true }).last().click());
  await p.waitForTimeout(1200);
  await p.evaluate(() => scrollTo(0, 0));
  await scrub();
  await p.screenshot({ path: `${dir}/${n++}.png` });
  console.log(tab, '|', (await p.locator('main, body').first().innerText()).slice(0, 160).replace(/\n+/g, ' | '));
}
await b.close();
