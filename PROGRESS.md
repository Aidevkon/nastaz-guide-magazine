# Progress — Nastaz Guide Magazine

Source of truth for where the magazine work stands. Update in the same commit
that delivered the milestone (DOX rule, see AGENTS.md).

## Current phase

**Phase 2 — Pilot Issue 01: Βυτίνα is shippable locally.**

The editorial structure is locked (Issue > Guide > Spot → microsite). The schema
is locked (see `src/content/config.ts`). Βυτίνα is rewritten in the
Andro.gr + Kinfolk voice with all new schema fields. The PDF trip-sheet pipeline
is live (manual, Playwright global). GitHub repo renamed to
`nastaz-guide-magazine`.

What is **not yet done** before the pilot is publicly shippable:

1. Cloudflare deploy under the new repo name (Connect to Git in the dashboard).
2. Photo lightbox + save-to-trip modal (native `<dialog>`, zero JS framework).
3. Real commissioned photography (currently Wikimedia Commons, CC-BY-SA).

## Session A decisions (locked, durable)

| # | Decision |
|---|---|
| 1α | PDF + HTML — print route `/guides/[slug]/print/` + `public/pdfs/` |
| 1β | Manual pre-build script (`npm run pdf`, Playwright global, not on Cloudflare build) |
| 1γ | Cheat-sheet (trip sheet, A4, from `curatedStops` + `editorsClosing`) |
| 2 | Issue-level: `leadHook` + `notes` |
| 3 | `linkedBusiness: reference('venues')` — Zod-validated slug |
| 4 | `vibeCheck`: 3 fields (`bestSeason`, `idealFor[]`, `insiderWarning`) — no `soundtrack` |
| 5 | Anti-Wikipedia rules in promptinclude + AGENTS.md |
| + | `editorsClosing: { editorsChoice, wineChoice? }` — editorial sign-off box |

## Done

| Phase | Outcome | Commit(s) |
|---|---|---|
| 0 | Astro 5 + Tailwind + content collections; 9-page editorial build | — |
| 0 | Issue 01 «Ορεινή Αρκαδία» — 6 guides with real Greek editorial | `d4e4a0b` |
| 0 | Real photography from Wikimedia Commons (CC-BY-SA) | `d4e4a0b` |
| 0 | Issue-first structure lock — ADR-002, promptinclude, `AGENTS.md` | `e309f99` |
| 0 | Rename «Tinekanes» → «Nastaz Guide» | `e309f99`, `ea3b220` |
| 1 | Lock-in files: promptinclude + `AGENTS.md` (structure lock) | `e309f99` |
| 2 | GitHub repo rename → `Aidevkon/nastaz-guide-magazine` | (gh rename, no commit) |
| 2 | New Zod schema: `venues` collection, `leadHook`, `notes`, `vibeCheck` (3), `curatedStops[].linkedBusiness`, `downloadable`, `editorsClosing` | *(this commit)* |
| 2 | Βυτίνα rewrite in Andro.gr + Kinfolk voice; `editorsClosing` recommends Μαντινεία | *(this commit)* |
| 2 | 5 non-Βυτίνα guides flipped to `draft: true` (invisible from build) | *(this commit)* |
| 2 | Print route `/guides/03-vytina/print/` with `noindex` + sitemap exclude | *(this commit)* |
| 2 | PDF pipeline: `scripts/generate-pdfs.mjs` + `npm run pdf` (Playwright global) | *(this commit)* |
| 2 | First PDF: `public/pdfs/03-vytina-trip-sheet.pdf` (40 KB) | *(this commit)* |

## Next (in order)

1. **Commit Session A** — this PROGRESS.md is part of that commit.
2. **Cloudflare deploy** of `Aidevkon/nastaz-guide-magazine` (Connect to Git, `nastaz-guide-magazine` project).
3. **Photo lightbox** (`<dialog>` on guide cover + spot images).
4. **Save-to-trip modal** (`<dialog>` with trip-name picker, localStorage).
5. **Real photography** — replace Wikimedia with commissioned or licensed images.
6. **EN coverage** — translate the Βυτίνα guide (bilingual content collection).
7. **Next 5 guides** — fill the 5 drafts when their editorial is ready.

## Open questions

- **Domain:** `nastaz-guide.akntinidis.workers.dev` is the planned URL. Custom domain decision deferred until the pilot gets feedback.
- **PWA:** `@vite-pwa/astro` is deferred to Phase 3 (offline maps).

## Deploy

| Surface | URL |
|---|---|
| Magazine (planned) | `nastaz-guide.akntinidis.workers.dev` |
| Venue microsites | `site-pipeline.akntinidis.workers.dev` |

## Session continuity

Before the first tool call of every session:
1. `git log --oneline -10` in this repo
2. Read this file — current phase + next step
