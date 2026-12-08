// Renders both résumé versions to one-page A4 PDFs. Run with the dev server up: npm run dev, then npm run resume.
//   /resume/print/mobile      → public/resume.pdf             (content/resume-mobile.yaml over resume.yaml)
//   /resume/print/consulting  → public/resume-consulting.pdf  (content/resume.yaml)
// Stops with an error if either no longer fits on one A4 page.
import { chromium } from 'playwright';

const base = process.env.RESUME_BASE ?? 'http://localhost:4321';
const versions = [
  { track: 'mobile', out: 'public/resume.pdf', file: 'content/resume-mobile.yaml' },
  { track: 'consulting', out: 'public/resume-consulting.pdf', file: 'content/resume.yaml' },
];
const browser = await chromium.launch();
let failed = false;
for (const v of versions) {
  const page = await browser.newPage();
  await page.goto(`${base}/resume/print/${v.track}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, path: v.out });
  await page.close();
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  if (pages !== 1) {
    console.error(`${v.out} runs to ${pages} pages. Trim ${v.file} (or its projects list) and run again.`);
    failed = true;
  } else console.log(`${v.out}: 1 page, ${Math.round(pdf.length / 1024)} KB`);
}
await browser.close();
if (failed) process.exit(1);
