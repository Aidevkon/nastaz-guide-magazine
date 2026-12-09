#!/usr/bin/env node
/**
 * Guide typography audit — the PUBLISHED magazine guides had no gate.
 *
 * Why it exists: `site-pipeline/scripts/audit-guides.mjs` (R-026) audits
 * `guides-site/dist`, a static guide project that ADR-002 retired. The guides
 * a reader actually loads live in this repo under `dist/guides/<slug>/`.
 * Moving the gate here keeps R-026 alive on the surface that ships, instead of
 * guarding a directory that is about to be deleted.
 *
 * Scope: the BUILT output only. Source JSON is not inspected — markdown
 * rendering can turn a correct source string into a wrong rendered one.
 *
 * Checks:
 *   magazine.greek-guillemets — no straight/smart double quotes in Greek prose
 *   magazine.raw-markdown     — no unrendered ** or ](http in visible text
 *   magazine.no-raw-i18n      — no i18n key placeholders left in the HTML
 *
 * Exit 0 clean, exit 1 on any FAIL, exit 2 when there is no build to read.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist', 'guides');
const GREEK = /[\u0370-\u03ff\u1f00-\u1fff]/;

// Domains and URLs are not i18n keys. Without this guard, `nastaz-guide.gr`
// matches the `guide.` key prefix and fails a clean page.
const DOMAIN = /\b[a-z0-9-]+(?:\.(?:gr|com|org|net|io|dev|app))\b/gi;

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

if (!existsSync(DIST)) {
  console.error('audit-guides: dist/guides not found — run `npm run build` first');
  process.exit(2);
}

const files = walk(DIST);
if (!files.length) {
  console.log('  ✓ magazine guides audit: no built guide pages to check');
  process.exit(0);
}

const quotes = [];
const markdown = [];
const rawKeys = [];

for (const file of files) {
  const rel = relative(DIST, file);
  const html = readFileSync(file, 'utf8');

  const vis = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ');

  for (const m of vis.matchAll(/["\u201c\u201d]/g)) {
    const win = vis.slice(Math.max(0, m.index - 60), m.index + 60);
    if (!GREEK.test(win)) continue;
    quotes.push(`${rel}: ${m[0]} in Greek text → …${win.trim().slice(0, 80)}…`);
  }

  for (const m of vis.matchAll(/\*\*|\]\(http/g)) {
    const win = vis.slice(Math.max(0, m.index - 40), m.index + 40);
    markdown.push(`${rel}: ${m[0]} → …${win.trim().slice(0, 70)}…`);
  }

  const withoutDomains = vis.replace(DOMAIN, ' ');
  for (const m of withoutDomains.matchAll(/\b(?:guide|footer|nav|cta|spot|issue)\.[a-z0-9_]+(?:\.[a-z0-9_]+)*\b/g)) {
    rawKeys.push(`${rel}: ${m[0]}`);
  }
}

const report = [
  ['magazine.greek-guillemets', quotes,
    'Greek prose on every published guide uses «» only',
    'a straight or smart double quote sits inside Greek text'],
  ['magazine.raw-markdown', markdown,
    'no unrendered markdown markers in visible text',
    'markdown markers leaked into the rendered page'],
  ['magazine.no-raw-i18n', rawKeys,
    'no raw i18n keys in rendered guides',
    'an i18n key rendered instead of its text'],
];

let fails = 0;
for (const [id, hits, passMsg, failMsg] of report) {
  const ok = hits.length === 0;
  if (!ok) fails += 1;
  console.log(`  ${ok ? '✓' : '✗'} ${id.padEnd(28)} ${ok ? passMsg : `${hits.length}× ${failMsg}`}`);
  for (const h of hits.slice(0, 3)) console.log(`      ${h}`);
}
console.log(`  magazine guides audit: ${report.length - fails} pass, ${fails} fail across ${files.length} page(s)`);
process.exit(fails ? 1 : 0);
