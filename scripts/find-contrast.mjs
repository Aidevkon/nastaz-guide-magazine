import { chromium } from '/usr/local/lib/node_modules/playwright/index.mjs';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
await page.goto('https://nastaz-guide-magazine.akntinidis.workers.dev/?v=audit' + Date.now(), { waitUntil: 'networkidle' });
await page.addScriptTag({ content: axeSource });
const result = await page.evaluate(async () => {
  return await window.axe.run(document, {
    runOnly: { type: 'rule', values: ['color-contrast'] },
  });
});
for (const v of result.violations) {
  for (const node of v.nodes) {
    console.log('--- TARGET ---');
    console.log(node.target.join(' '));
    console.log('HTML:', node.html);
    console.log('SUMMARY:', node.failureSummary);
  }
}
if (result.violations.length === 0) console.log('No color-contrast violations found');
await browser.close();
