# Progress — Nastaz Guide Magazine

Source of truth for where the magazine work stands. Update in the same commit
that delivered the milestone (DOX rule, see AGENTS.md).

## Current phase

**Phase 1 — Pilot Issue 01: Βυτίνα.**

The editorial structure is locked (Issue > Guide > Spot → microsite). The build
is green (9 pages). Real photos from Wikimedia Commons are in `public/images/`.
The rename from the placeholder «Tinekanes» to «Nastaz Guide» is complete.

What is **not yet done** before the pilot is honestly shippable:

1. The 6 guides still use the *old* schema (no `kicker`, no `leadHook`, no
   `vibeCheck`, no `curatedStops`, no `downloadable`). The schema update and
the rewrite of Βυτίνα to the new shape are the next work item.
2. The 5 non-Βυτίνα guides have not been flipped to `draft: true` yet.
3. No photo lightbox, no save-to-trip modal, no PDF generation.
4. Cloudflare deploy is wired to the *old* GitHub repo name; the remote still
   lives at `Aidevkon/tinekanes-magazine`.

## Done

| Phase | Outcome | Commit(s) |
|---|---|---|
| 0 | Astro 5 + Tailwind + content collections; 9-page editorial build | — |
| 0 | Issue 01 «Ορεινή Αρκαδία» — 6 guides (Dimitsana, Stemnitsa, Vytina, Lagadia, Menalon, Geuseis) with real Greek editorial | `d4e4a0b` |
| 0 | Real photography from Wikimedia Commons (CC-BY-SA) replacing placeholder SVGs | `d4e4a0b` |
| 0 | Issue-first structure lock — ADR-002 in `site-pipeline/`, promptinclude at `/a0/usr/workdir/nastaz-guide.promptinclude.md`, `AGENTS.md` in this repo | `e309f99` |
| 0 | Rename «Tinekanes» → «Nastaz Guide» across the project; fix duplicated «Guide» in titles after sed | `e309f99`, `ea3b220` |

## Next (in order)

1. **Schema design session** — 7 decisions still open (see the conversation):
   - `1α` downloadable format (PDF / Markdown / HTML / all)
   - `1β` generation timing (build-time / manual / runtime)
   - `1γ` PDF content (whole guide / practical-only / map+stops)
   - `2` issue-level editorial blocks (subtitle only / +leadHook / +notes)
   - `3` `linkedBusiness` representation (external URL / slug+URL / slug only)
   - `4` `vibeCheck` fields (3 or 4 — keep `soundtrack`?)
   - `5` anti-Wikipedia rules location (skill / template / promptinclude / all)
2. **Zod schema rewrite** in `src/content/config.ts` after decisions.
3. **Βυτίνα rewrite** to the new shape; flip the other 5 to `draft: true`.
4. **Components:** `ChapterCard` (guides only), `SpotSection` (anchors),
   `VibeCheckBox`, `PhotoLightbox` (`<dialog>`), `SaveTripModal` (`<dialog>`).
5. **PDF generator** — `scripts/generate-pdfs.mjs` (pending decision on format).
6. **Cloudflare deploy** — connect `nastaz-guide-magazine` repo after GitHub rename.

## Open questions

- GitHub repo rename — keep `tinekanes-magazine` name or rename to
`nastaz-guide-magazine`? Renaming breaks the Cloudflare Git link; must be
re-linked after rename. **Not blocking local work.**
- Domain: `nastaz-guide.akntinidis.workers.dev` is the planned URL.

## Deploy

| Surface | URL |
|---|---|
| Magazine (planned) | `nastaz-guide.akntinidis.workers.dev` |
| Venue microsites | `site-pipeline.akntinidis.workers.dev` |

## Session continuity

Before the first tool call of every session:
1. `git log --oneline -10` in this repo
2. Read this file — current phase + next step
