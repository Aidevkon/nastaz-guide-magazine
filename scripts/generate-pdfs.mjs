#!/usr/bin/env node
/**
 * Generate trip-sheet PDFs from /guides/<slug>/print/ pages.
 *
 * Not part of the Cloudflare build. Run manually after reviewing the content:
 *
 *   npm run pdf
 *
 * Then `git add public/pdfs && git commit -m "chore: regenerate PDFs"`.
 *
 * Requires the globally-installed Playwright (see AGENTS.md).
 */

import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn, execSync } from 'node:child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const GUIDES_DIR = resolve(ROOT, 'src/content/guides');
const PDFS_DIR = resolve(ROOT, 'public/pdfs');
const PREVIEW_PORT = 4321;
const PREVIEW_URL = `http://localhost:${PREVIEW_PORT}`;

function findDownloadableGuides() {
  const mdGuides = readdirSync(GUIDES_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const md = readFileSync(resolve(GUIDES_DIR, f), 'utf-8');
      const hasDownloadable = /^downloadable:/m.test(md);
      const isDraft = /^draft:\s*true\s*$/m.test(md);
      // Astro derives the slug from the full filename (e.g. "03-vytina"),
      // so the number prefix is NOT stripped here.
      const slug = f.replace(/\.md$/, '');
      return { file: f, slug, hasDownloadable, isDraft };
    })
    .filter((g) => g.hasDownloadable && !g.isDraft);

  // Content Model A — editorial JSON guides expose downloadable via publish.
  const jsonDir = resolve(ROOT, 'src/content/guides-json');
  try {
    for (const f of readdirSync(jsonDir)) {
      if (!f.endsWith('.json')) continue;
      const j = JSON.parse(readFileSync(resolve(jsonDir, f), 'utf-8'));
      const p = j.publish ?? {};
      if (p.downloadable && !p.draft) {
        mdGuides.push({ file: 'guides-json/' + f, slug: f.replace(/\.json$/, ''), hasDownloadable: true, isDraft: false });
      }
    }
  } catch {
    /* guides-json directory absent */
  }

  return mdGuides;
}

async function waitForServer(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(2_000) });
      if (r.ok || r.status < 500) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

function killStalePreview() {
  try {
    execSync(`pkill -f 'astro preview --port ${PREVIEW_PORT}' 2>/dev/null || true`, {
      stdio: 'ignore',
    });
  } catch {
    /* ignore */
  }
}

async function main() {
  mkdirSync(PDFS_DIR, { recursive: true });

  const guides = findDownloadableGuides();
  if (guides.length === 0) {
    console.log('No downloadable, non-draft guides found. Nothing to do.');
    return;
  }
  console.log(`Found ${guides.length} downloadable guide(s): ${guides.map((g) => g.slug).join(', ')}`);

  console.log('\n▸ Building site for print pages…');
  await new Promise((res, rej) => {
    const p = spawn('npm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit' });
    p.on('close', (code) => (code === 0 ? res() : rej(new Error(`build exited ${code}`))));
  });

  killStalePreview();
  await new Promise((r) => setTimeout(r, 500));

  console.log(`\n▸ Starting preview server on :${PREVIEW_PORT}…`);
  const server = spawn(
    'npx',
    ['astro', 'preview', '--port', String(PREVIEW_PORT), '--host', '127.0.0.1'],
    {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: true,
    }
  );
  server.stdout.on('data', (b) => process.stdout.write(b));
  server.stderr.on('data', (b) => process.stderr.write(b));
  server.unref();

  const cleanup = () => {
    try {
      process.kill(-server.pid, 'SIGTERM');
    } catch {
      try {
        server.kill('SIGTERM');
      } catch {
        /* ignore */
      }
    }
  };
  process.on('exit', cleanup);
  process.on('SIGINT', () => {
    cleanup();
    process.exit(130);
  });

  try {
    if (!(await waitForServer(PREVIEW_URL))) {
      throw new Error(`Preview server never became ready at ${PREVIEW_URL}`);
    }

    console.log('\n▸ Rendering PDFs with Playwright…');
    const globalRoot = execSync('npm root -g').toString().trim();
    const playwrightEntry = resolve(globalRoot, 'playwright', 'index.mjs');
    const { chromium } = await import(pathToFileURL(playwrightEntry).href);
    const browser = await chromium.launch();
    try {
      for (const g of guides) {
        const url = `${PREVIEW_URL}/guides/${g.slug}/print/`;
        console.log(`   · ${url}`);
        const page = await browser.newPage();
        const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });
        if (!resp || !resp.ok()) {
          console.warn(`     ⚠ HTTP ${resp?.status()} — skipping`);
          await page.close();
          continue;
        }
        const outPath = resolve(PDFS_DIR, `${g.slug}-trip-sheet.pdf`);
        await page.pdf({
          path: outPath,
          format: 'A4',
          printBackground: true,
          margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
        });
        console.log(`     ✓ ${outPath}`);
        await page.close();
      }
    } finally {
      await browser.close();
    }

    console.log('\n✓ PDFs generated in public/pdfs/');
    console.log('  Next: git add public/pdfs && git commit -m "chore: regenerate PDFs"');
  } finally {
    cleanup();
  }
}

main().catch((err) => {
  console.error('\n✗ PDF generation failed:', err.message);
  process.exit(1);
});
