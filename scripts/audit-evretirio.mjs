#!/usr/bin/env node
/**
 * audit-evretirio.mjs — the machine-checkable gates of ADR-005.
 *
 * These are the structural predictions Π1–Π5 plus the typographic gates.
 * A FAIL means the index is a projection of the essay, whatever it looks like.
 *
 * Exit 0 = all pass. Exit 1 = at least one FAIL.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
// The SAME module the page imports. Render and gate cannot drift apart.
import { sortEntries } from '../src/lib/index-order.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf-8');

const results = [];
const check = (id, name, pass, detail) => results.push({ id, name, pass, detail });

// ─── Π1: the source is the village, not the chapter ───
const evretirioSrc = read('src/pages/evretirio.astro');
const usesVillages = evretirioSrc.includes("getCollection('villages')");
const usesGuides = /getCollection\(['"]guidesJson['"]\)/.test(evretirioSrc);
const villagesDir = existsSync(join(root, 'src/content/villages'));
check(
  'Π1',
  'The index reads villages, never guides',
  usesVillages && !usesGuides && villagesDir,
  usesVillages ? (usesGuides ? 'reads guidesJson ✗' : 'villages only ✓') : 'no villages import ✗',
);

// ─── Π2 & Π4: every village has curated, clock-free entries ───
const villageFiles = [];
import { readdirSync } from 'node:fs';
for (const f of readdirSync(join(root, 'src/content/villages'))) {
  if (f.endsWith('.json')) villageFiles.push(f);
}

let curatedTotal = 0;
let clockViolations = 0;
let emptyNotes = 0;
const perVillage = [];
for (const f of villageFiles) {
  const v = JSON.parse(read(`src/content/villages/${f}`));
  const entries = v.entries ?? [];
  const curated = entries.filter((e) => e.chapter_ref === null || e.chapter_ref === undefined);
  curatedTotal += curated.length;
  for (const e of entries) {
    if ('time' in e) clockViolations++;
    if (!e.note || e.note.trim() === '' || e.note === e.category) emptyNotes++;
  }
  perVillage.push(`${v.name}: ${entries.length} (${curated.length} curated)`);
}

check(
  'Π2',
  'At least one curated (non-narrated) entry per village',
  villageFiles.length > 0 && perVillage.every((s) => !s.includes('(0 curated)')),
  perVillage.join(' · '),
);

check(
  'Π4',
  'Village entries carry no clock',
  clockViolations === 0,
  clockViolations === 0 ? 'no time field ✓' : `${clockViolations} entries carry time ✗`,
);

check(
  'P2',
  'Every entry has a human-written line',
  emptyNotes === 0,
  emptyNotes === 0 ? 'all notes present ✓' : `${emptyNotes} empty/duplicate notes ✗`,
);

// ─── Π5: the index never depends on a microsite to render ───
const rendersOnEntries = evretirioSrc.includes('groups.map') && !evretirioSrc.includes('showIndex');
check(
  'Π5',
  'The index renders on entries, not on microsite count',
  rendersOnEntries,
  rendersOnEntries ? 'renders all villages ✓' : 'render gated on microsite count ✗',
);

// ─── Typographic gates on the built page ───
const distPath = join(root, 'dist/evretirio/index.html');
if (existsSync(distPath)) {
  const html = readFileSync(distPath, 'utf-8');
  const rows = (html.match(/index-row/g) ?? []).length;
  const imgCount = (html.match(/<img[^>]*src="[^"]+"/g) ?? []).length;
  const hours = (html.match(/[0-9]{1,2}:[0-9]{2}/g) ?? []).length;
  const euro = (html.match(/€/g) ?? []).length;
  const phone = (html.match(/\+30|697[0-9]{7}|2791[0-9]{5}/g) ?? []).length;
  const rating = (html.match(/rating|αστέρια|reviews|κριτικές/gi) ?? []).length;
  const itemList = (html.match(/ItemList/g) ?? []).length;

  check('G1', 'Rows render', rows > 0, `${rows} rows`);
  check('G2', 'No photographs in rows', imgCount === 0, `${imgCount} images`);
  check('G3', 'No opening hours', hours === 0, `${hours} matches`);
  check('G4', 'No prices', euro === 0, `${euro} matches`);
  check('G5', 'No phone numbers', phone === 0, `${phone} matches`);
  check('G6', 'No ratings or review counts', rating === 0, `${rating} matches`);
  check('G7', 'ItemList JSON-LD present', itemList > 0, `${itemList} matches`);

  // ─── G9: rendered row order equals the editor's JSON order (ADR-005 P4) ───
  // The array order in villages/<slug>.json IS the reading order. An optional
  // `order` lifts an entry. Nothing re-sorts by category or name — a place's
  // best reason to be visited must never be buried by its label.
  let orderViolations = 0;
  const orderDetail = [];
  for (const f of villageFiles) {
    const v = JSON.parse(read(`src/content/villages/${f}`));
    const slug = f.replace(/\.json$/, '');
    // The same sortEntries the page renders with: tier, then `order`, then file.
    const expected = sortEntries(v.entries ?? []).map((e) => e.name);

    // Slice the rendered section for this village and pull its row names in order.
    // Careful: the section carries `id="village-<slug>"` AND its heading carries
    // `id="village-<slug>-heading"`. Matching the bare prefix would find the
    // heading of the SAME village and cut the section to nothing. Match the
    // exact quoted slug, and end at the next village's exact section id.
    const marker = `id="village-${slug}"`;
    const start = html.indexOf(marker);
    if (start === -1) continue;
    const sectionStarts = villageFiles
      .map((vf) => html.indexOf(`id="village-${vf.replace(/\.json$/, '')}"`))
      .filter((p) => p > start)
      .sort((a, b) => a - b);
    const end = sectionStarts.length > 0 ? sectionStarts[0] : undefined;
    const section = html.slice(start, end);
    const rendered = [...section.matchAll(
      /<div class="font-serif text-lg md:text-xl leading-tight text-ink">\s*([^<]+?)\s*<\/div>/g,
    )].map((m) => m[1].trim());

    if (rendered.length !== expected.length || rendered.some((n, i) => n !== expected[i])) {
      orderViolations++;
      orderDetail.push(`${v.name}: rendered ≠ json`);
    } else {
      orderDetail.push(`${v.name}: ${rendered.length} in tier order ✓`);
    }
  }
  check(
    'G9',
    'Row order is the editor\'s order, never a category or name sort',
    orderViolations === 0 && villageFiles.length > 0,
    orderDetail.join(' · ') || 'no villages',
  );

  // ─── G10: the index is a set of folds, not a wall (ADR-005) ───
  // Exactly one village ships unfolded, so /evretirio/ opens as a contents
  // page. If every village renders open, the page is a wall again.
  // Match the fold's own class only. `class="village-fold` alone also matches
  // `village-fold__summary`, which would double-count every fold.
  const folds = (html.match(/class="village-fold[ "]/g) ?? []).length;
  const openFolds = (html.match(/<details[^>]*\sopen(\s|>)/g) ?? []).length;
  check(
    'G10',
    'One village is unfolded on load; the rest open on click',
    folds === villageFiles.length && openFolds === 1,
    `${folds} folds · ${openFolds} open on load`,
  );

  // ─── Issue page must carry no index ───
  const issuePath = join(root, 'dist/issues/01/index.html');
  if (existsSync(issuePath)) {
    const issueHtml = readFileSync(issuePath, 'utf-8');
    const issueRows = (issueHtml.match(/index-row/g) ?? []).length;
    check('G8', 'Issue page carries no index', issueRows === 0, `${issueRows} rows`);
  }
}

// ─── Report ───
let failed = 0;
for (const r of results) {
  const mark = r.pass ? 'PASS' : 'FAIL';
  if (!r.pass) failed++;
  console.log(`  ${mark}  ${r.id.padEnd(3)} ${r.name}  — ${r.detail}`);
}
console.log();
console.log(`  ${results.length - failed}/${results.length} passed`);
process.exit(failed > 0 ? 1 : 0);
