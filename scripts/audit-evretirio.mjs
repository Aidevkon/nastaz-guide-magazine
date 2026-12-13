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
