# AGENTS.md — Nastaz Guide Magazine

## Product
**Nastaz Guide** is an editorial travel magazine for Greek regions. **Issue-first, not venue-first.**

A venue (taverna, hotel, activity) is *never* primary content. It appears only as a **Spot** inside a **Guide** inside an **Issue**, and links out to its own microsite in the `site-pipeline` repo.

See also:
- `/a0/usr/workdir/site-pipeline/ADR-002-issue-model.md` — the canonical issue model
- `/a0/usr/workdir/site-pipeline/nastaz-guide-brand.md` — colors, fonts, voice
- `/a0/usr/workdir/nastaz-guide.promptinclude.md` — durable structure lock

## Content hierarchy
```
Issue > Guide > Spot (spot → external venue microsite)
```

## Route map (canonical)

| Route | Purpose |
|---|---|
| `/` | **Home — one issue cover.** Not a venue list. |
| `/issues/<issue-slug>/` | **Issue contents** — chapter cards for guides. |
| `/guides/<guide-slug>/` | **Guide editorial** — body + inline spot sections. |
| `/saved/` | Saved trips (localStorage only). |
| `/issues/` | All issues (archive). |

## Content Collections (Astro + Zod)

Configured in `src/content/config.ts`.

### `issues`
- `number` (integer)
- `region` (string)
- `subtitle` (string)
- `coverImage` (image)
- `summary` (string)
- `leadHook` (string) — sensory hook, 2 sentences max
- `notes` (string, optional) — editor's note

### `guides`
- `kicker` (string) — e.g. «WEEKEND ESCAPE»
- `title` (string)
- `category` (string) — from taxonomy
- `leadHook` (string) — in medias res, 2 sentences max
- `coverImage` (image)
- `summary` (string)
- `vibeCheck` (object) — bestSeason, idealFor[], insiderWarning
- `curatedStops` (array) — `spotTitle`, `story`, `mustTry`, `linkedBusinessSlug`
- `downloadable` (object, optional) — `pdfPath`, `teaserText`
- `draft` (boolean, default false)

See `/a0/usr/workdir/site-pipeline/guide.schema.json` for the JSON Schema equivalent.

## Anti-Wikipedia writing rules

1. **In medias res** — start with a scene, not a definition.
2. **Show, don't tell** — concrete over adjective. «Ο Κώστας κόβει το τυρί» όχι «φιλόξενη ατμόσφαιρα».
3. **Natural hyperlinks** — link to spots, don't try to contain everything inline.

These live in:
- `src/content/guides/_template.md` (inline reference for authors)
- `skills/editorial-writing/SKILL.md` (loaded on demand)

## Allowed components

| Component | Purpose |
|---|---|
| `BaseLayout.astro` | Shell: topbar + footer + main slot |
| `TopBar.astro` | Brand + primary nav |
| `Footer.astro` | Brand + issue links + legal |
| `ChapterCard.astro` | Guides inside issue contents (NOT venues) |
| `SpotSection.astro` | Anchored spots inside a guide (`#spot-<n>`) |
| `VibeCheckBox.astro` | Season / ideal-for / insider warning |
| `PhotoLightbox.astro` | Native `<dialog>` photo zoom |
| `SaveButton.astro` | localStorage save toggle |
| `SaveTripModal.astro` | Native `<dialog>` trip-name picker |
| `DownloadGuideButton.astro` | Fetch `/guides/<slug>.pdf` |
| `IssueCover.astro` | Home hero card for the single issue |

## Forbidden patterns (hard veto)

- `VenueCard`, `VenueListing`, `VenueGrid` components
- Venue cards on homepage
- «Τα τραπέζια μας» / «Επιχειρήσεις» / «Καταστήματα» sections
- Venue directory routes
- Venue quick-view modals that compete with the microsite CTA
- «Coming soon» empty states
- Inline duplication of venue schema (the venue JSON lives in `site-pipeline`)

## Modals (only these two — locked)

- **Photo lightbox** — native `<dialog>`, zero JS framework
- **Save-to-trip** — native `<dialog>` with trip name picker

No other modals. No filter modals. No «quick view» modals.

## Pilot scope (Issue 01)

- **1 full guide:** Βυτίνα
- **5 draft guides** (`draft: true`) — invisible to build, sitemap, RSS
- **2 spot → microsite links:** `paradosiaki-taverna-pantelis`, `ipaliabytina`
- **No other venues or regions** until the pilot ships.

## Stack

- **Astro 5** + **Tailwind 3.4** + **Content Collections** (Zod)
- **Lora** (serif display) + **Inter** (sans body) — both Greek-capable
- **Zero JS by default** — islands only where state is genuinely needed
- **PWA optional** — `@vite-pwa/astro` when offline maps land (Phase 3)

## Deploy

- Repo: `github.com/Aidevkon/nastaz-guide-magazine` (private)
- Hosting: **Cloudflare Workers** via Git connect (`wrangler.toml` → `[assets] directory = "./dist"`)
- Domain (planned): `nastaz-guide.akntinidis.workers.dev`
- Venue microsites stay at `site-pipeline.akntinidis.workers.dev`

## Session continuity (mandatory)

Before the first tool call of every session:

1. `cd /a0/usr/workdir/nastaz-guide-magazine && git log --oneline -10`
2. Read `PROGRESS.md` — phase + next step

If `PROGRESS.md` is stale (missing recent commits), **fix it before doing anything else.**

## DOX rule

Any commit with prefix `feat:`, `fix:`, `chore:`, `refactor:`, `docs:` that changes behavior **must update `PROGRESS.md` in the same commit.** A commit that leaves `PROGRESS.md` stale is rejected and must be amended.

## The catch that keeps biting

When the chat summary compacts, the issue-first structure evaporates and the model defaults to venue-first because that is the LLM ghost default. **Re-read `/a0/usr/workdir/nastaz-guide.promptinclude.md` before proposing any layout change.**
