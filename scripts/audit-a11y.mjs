#!/usr/bin/env node
/**
 * axe-core accessibility audit over the live Worker deployment.
 * Runs Playwright (global) + axe-core (dev dep).
 * Exit 0 = no violations; 1 = violations found.
 */
import { chromium } from '/usr/local/lib/node_modules/playwright/index.mjs';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const axeSource = readFileSync(axePath, 'utf8');

const BASE = process.env.SITE_URL || 'https://nastaz-guide-magazine.akntinidis.workers.dev';
const PAGES = ['/', '/issues/01/', '/guides/03-vytina/', '/colophon/', '/saved/'];

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
let total = 0;
const report = [];

for (const path of PAGES) {
  const url = BASE + path + (path.includes('?') ? '&' : '?') + 'v=audit' + Date.now();
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.addScriptTag({ content: axeSource });
    const result = await page.evaluate(async () => {
      // @ts-ignore
      return await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
        resultTypes: ['violations'],
      });
    });
    const v = result.violations || [];
    total += v.length;
    report.push({ path, violations: v.length, details: v.map(x => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, help: x.help })) });
    console.log(`${v.length === 0 ? 'PASS' : 'FAIL'}  ${path}  (${v.length} violations)`);
    for (const item of v) {
      console.log(`        ${item.impact?.toUpperCase()}  ${item.id}  ${item.nodes.length} node(s) — ${item.help}`);
    }
  } catch (e) {
    console.log(`ERROR ${path}  ${e.message}`);
    report.push({ path, error: e.message });
    total += 1;
  } finally {
    await page.close();
  }
}

await browser.close();
console.log('\n=== SUMMARY ===');
console.log(`Total violations: ${total} across ${PAGES.length} pages`);
if (total > 0) {
  console.log('\nFull JSON written to /tmp/a11y-report.json');
  const { writeFileSync } = await import('node:fs');
  writeFileSync('/tmp/a11y-report.json', JSON.stringify(report, null, 2));
}
process.exit(total === 0 ? 0 : 1);
