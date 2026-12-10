# AGENTS.md — Nastaz Guide Magazine

## Product
**Nastaz Guide** is an editorial travel magazine for Greek regions. **Issue-first, not venue-first.**

A venue (taverna, hotel, activity) is *never* primary content. It appears only as a **Spot** inside a **Guide** inside an **Issue**, and links out to its own microsite in the `site-pipeline` repo.

See also:
- `/a0/usr/workdir/site-pipeline/ADR-002-issue-model.md` — the canonical issue model
- `/a0/usr/workdir/site-pipeline/nastaz-guide-brand.md` — colors, fonts, voice
- `/a0/usr/workdir/nastaz-guide.promptinclude.md` — durable structure lock (auto-injected)

## Content hierarchy
```
Issue > Guide > Spot (spot → external venue microsite)
```

## Route map (canonical)

| Route | Purpose |
|---|---|
| `/` | **Home — one issue cover.** Not a venue list. |
| `/issues/<issue-slug>/` | **Issue contents** — chapter cards for guides. |
| `/guides/<guide-slug>/` | **Guide editorial** — body + inline spot sections + editorsClosing. |
| `/guides/<guide-slug>/print/` | **Trip sheet (A4)** — `noindex`, sitemap-excluded, PDF source. |
| `/saved/` | Saved trips (localStorage only). |
| `/issues/` | All issues (archive). |

## Content Collections (Astro + Zod)

Configured in `src/content/config.ts`.

### `issues` (type: content)
| Field | Type | Required |
|---|---|---|
| `number` | integer > 0 | ✅ |
| `region` | string | ✅ |
| `subtitle` | string | ✅ |
| `leadHook` | string | ✅ |
| `notes` | string | optional |
| `coverImage` | string (path) | ✅ |
| `publishDate` | date (coerced) | ✅ |
| `summary` | string | ✅ |

### `guides` (type: content)
| Field | Type | Required |
|---|---|---|
| `issue` | string (issue slug) | ✅ |
| `title` | string | ✅ |
| `subtitle` | string | ✅ |
| `leadHook` | string (in medias res) | ✅ |
| `notes` | string | optional |
| `category` | enum `Χωριά\|Πεζοπορία\|Γαστρονομία\|Πολιτισμός` | ✅ |
| `author` | string | ✅ |
| `readTime` | string | ✅ |
| `coverImage` | string (path) | ✅ |
| `featured` | boolean (default false) | optional |
| `order` | integer > 0 | ✅ |
| `draft` | boolean (default false) | optional |
| `vibeCheck.bestSeason` | string | ✅ |
| `vibeCheck.idealFor` | string[] | ✅ |
| `vibeCheck.insiderWarning` | string | ✅ |
| `curatedStops[]` | array of `{ name, category, note, linkedBusiness? }` | ✅ (may be empty) |
| `curatedStops[].linkedBusiness` | Zod `reference('venues')` | optional |
| `downloadable.pdfPath` | string (e.g. `/pdfs/vytina-trip-sheet.pdf`) | optional |
| `downloadable.teaserText` | string | optional |
| `editorsClosing.editorsChoice` | string | optional |
| `editorsClosing.wineChoice` | string | optional |

### `guidesJson` (loader: glob — Content Model A)
Published guides live as editorial JSON produced by the knowledge-base harness
(schema v3.8) in `src/content/guides-json/<slug>.json`. The JSON is the **single
source of truth** for published guides. A slug exists in either `guides/`
(markdown drafts) or `guides-json/` (published) — never in both, or the build
emits duplicate routes.

| Field | Type | Notes |
|---|---|---|
| editorial tree | schema v3.8 | `meta`, `opening`, `journey_chapters[]`, `table_pause`, `closing`, `field_notes_sidebar[]`, `fact_citations[]`, `venue_refs[]`, `recipe?`, `pop_products[]` |
| `publish.*` | Astro block | `category`, `author`, `readTime`, `notes`, `distance`, `driveTime`, `coverImage`, `featured`, `order`, `draft`, `vibeCheck?`, `downloadable?`, `editorsClosing?` |
| `issue` | `"01"` number string | pages fall back to issue `number` when the slug does not match |
| `venue_refs[].linked_venue_slug` | `string|null` | resolves through the `venues` registry to `micrositeUrl` |

Render order (`GuideJsonBody.astro`): per chapter `time_and_place` marker → body
→ `pull_quote` → `art_direction_note`; end-matter: recipe → field notes → ΠΟΠ
chips → fact citations (collapsed `<details>`). Harness-only fields
(`sensory_anchors`, `facts_used`, `human_moment`, `physical_transition`,
`checks`) stay unrendered by design.

Sync regenerated articles with
`scripts/sync-editorial-json.py <enriched.json> <magazine.json>` — it preserves
the `publish` block.

**R-025 — sync destination is `src/content/guides-json/<slug>.json`, nothing else.**
The `guidesJson` collection reads only `src/content/guides-json/`. A sync into
`src/content/guides/` (the Markdown drafts folder) builds green but ships the
old venue_refs — this happened with `02-dimitsana` (generic NEON copy in the
Στάσεις cards). The script now refuses any other destination and a missing
target file with **exit 3**. After every sync + build, verify that the rendered
page carries the new text: `grep -c '<expected phrase>' dist/guides/<slug>/index.html`
must be ≥ 1 before deploy. Never put JSON guides in `src/content/guides/`.
The magazine `publish` block is Astro build metadata owned by this repo; the KB validator (`audit_article_v3.py`) treats it as an optional top-level property.

### `venues` (type: data, JSON)
A minimal registry mirroring the venue microsites in `site-pipeline`. **Not a source of truth.** Exists so that `linkedBusiness: reference('venues')` can Zod-validate that the slug exists.

| Field | Type | Required |
|---|---|---|
| `slug` | string (matches the JSON filename) | ✅ |
| `displayName` | string | ✅ |
| `micrositeUrl` | string (URL) | ✅ |

Files: `src/content/venues/<slug>.json`. A stop with `linkedBusiness: ipaliabytina` resolves to `src/content/venues/ipaliabytina.json`, and the guide page reads `venue.data.micrositeUrl` from there.

**Adding a venue:** drop a new `<slug>.json` under `src/content/venues/` and reference it in a stop. **Never** copy venue page data into the magazine repo.

## Anti-Wikipedia writing rules (voice standard)

The voice is **Andro.gr + Kinfolk**: cultivated, experiential, opinionated, detail-driven, food-and-wine literate, ZERO tourist clichés. This is a contract, not a style preference.

1. **In medias res** — open on a scene, a gesture, a small noise. Never a definition.
   - ❌ «Η Βυτίνα είναι ένα γραφικό χωριό της Αρκαδίας…»
   - ✅ «Το πρώτο πράγμα που θυμάσαι δεν είναι το χωριό. Είναι η σιωπή ενός ελατοδάσους στις δέκα το πρωί.»
2. **Show, don't tell** — concrete over adjective. A name beats a description.
   - ❌ «φιλόξενη ατμόσφαιρα» / «μοναδική εμπειρία» / «κρυμμένο διαμάντι» / «must-see»
   - ✅ «Ο κόκορας με τις χυλοπίτες σιγοβράζει, παίρνει χρόνο, δεν βιάζεται.»
3. **Opinion allowed, ads not** — the editor is a guest with taste, not a PR team.
4. **Banned phrases** — «μοναδική εμπειρία», «κρυμμένο διαμάντι», «must-see», «μαγευτικό», «παραδοσιακή φιλοξενία», «ταξίδι στις γεύσεις», «απόδραση από την καθημερινότητα», «ένα με το τοπίο», «καρτ-ποστάλ», «πνιγμένο στο πράσινο».
5. **One specific detail per paragraph** — a name, a season, a wine, a village, a number.
6. **Food writing is sensory but not florid** — no «έκρηξη γεύσεων» or «γαστρονομικό ταξίδι».
7. **No superlative inflation** — «ένα από τα καλύτερα» beats «το καλύτερο».
8. **Negative space** — say less than you know. A guide is a curated silence, not a directory.

These rules live in:
- `/a0/usr/workdir/nastaz-guide.promptinclude.md` (always-on, auto-injected)
- this file (`AGENTS.md`)
- the voice of the guides themselves in `src/content/guides/`

## Editorial Headlines Rule (title + subtitle)

`title` + `subtitle` are the magazine cover. They must work like an Andro.gr front page: a concrete image, an opposition, or a curiosity gap — never a category label, never YouTube clickbait.

**Formula:** `<place>:` + 2–3 concrete nouns the reader can *see* (fog, wood, rooster, hilopites), or an opposition (old / new, silence / noise, cold / warmth).

**Allowed:**
- «Βυτίνα: Ομίχλη, Ξύλο και Κόκορας με Χυλοπίτες»
- «Δημητσάνα, ή Πώς Ένα Χωριό Έμαθε να Φτιάχνει Μπαρούτι»

**Forbidden:**
- ❌ «Οδηγός για τη Βυτίνα» (label, no image)
- ❌ «Βυτίνα, το ομορφότερο χωριό της Αρκαδίας» (tourist cliché)
- ❌ «ΒΥΤΙΝΑ!!! ΘΑ ΣΑΣ ΚΑΝΕΙ ΝΑ ΚΛΑΨΕΤΕ» (clickbait)
- ❌ «Τα 10 πράγματα που πρέπει να δείτε στη Βυτίνα» (listicle)
- ❌ «Ανακαλύψτε τη μαγεία της Βυτίνας» (banned word «μαγεία»)

**Subtitle job:** not a repeat of the title. It adds the *second* image — the human gesture, the small rule, the detail that earns the trip. One sentence, no comma-spliced list of adjectives.

- ✅ «Δύο ταβέρνες, ένα ελατοδάσος, και η σιωπή που δεν βρήκες στην πόλη.»
- ❌ «Ένα μαγευτικό ταξίδι στις γεύσεις και την παράδοση.»

This rule applies to **every published guide** in `src/content/guides/`. Drafts may keep working titles until they ship.

## Allowed components

| Component | Purpose |
|---|---|
| `BaseLayout.astro` | Shell: topbar + footer + main slot |
| `TopBar.astro` | Brand + primary nav |
| `Footer.astro` | Brand + issue links + legal |
| `ChapterCard.astro` | Guides inside issue contents (NOT venues) |
| `SpotCard.astro` | Spot card inside a guide, optional microsite CTA |
| `SaveButton.astro` | localStorage save toggle |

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

## Trip sheet = print page (no static PDFs)

**Decision 2026-12-07:** static PDFs are retired. They were a manual step outside the build, drifted from the JSON, and shipped a live 404 for `02-dimitsana`. `scripts/generate-pdfs.mjs`, `npm run pdf` and `public/pdfs/` were removed.

- **Print route:** `/guides/<slug>/print/` — pure A4 HTML, `noindex`, sitemap-excluded. Built for every non-draft guide whose `publish.downloadable` is set.
- **Reader path:** the guide button «Εκτύπωση · PDF» opens the print page; its top bar has «Αποθήκευση ως PDF» (`window.print()`) and «Πίσω στον οδηγό». The bar is hidden with `@media print`.
- **Single source:** the print page renders from the same JSON (`venue_refs`, closing) as the guide — never from duplicated print-only data, never from a committed binary.
- **`downloadable.pdfPath`** is legacy: kept in the schema so existing JSON validates, but no page reads it. Do not add new `.pdf` links.
- **Never reintroduce** a committed PDF or a manual PDF step in the factory.

## Stack

- **Astro 5** + **Tailwind 3.4** + **Content Collections** (Zod)
- **Brand = ADR-003** (`/a0/usr/workdir/site-pipeline/ADR-003-brand-outlook.md`, owner-approved, live). Change visuals only via a new ADR (ADR-004+).
- **Home hero = ADR-004** (`/a0/usr/workdir/site-pipeline/ADR-004-hero-as-cover.md`, owner-approved 2026-12-10, **docs only**). The home hero is a **magazine cover**: a per-issue colour field (`--issue-accent` via `[data-issue]`) behind two columns — issue number + «Πού πάμε;» + region + contents + one reading-gate CTA on the left, a **portrait 4:5 cover card** at ~40–41% width on the right carrying the photograph with cover typography. Only the colour changes per issue; schema, layout and type scale stay frozen. The CTA opens `/issues/NN/` — **never a shop, never a product route**. No layout code ships from this ADR until owner GO.
- **Literata** (body + titles, weights 400/500, italic 400) + **Inter** (UI/metadata, 400/500/600) — both Greek-verified. **Never Lora / Newsreader** (no Greek on Google Fonts → silent fallback). Sofia Sans retired.
- **No faux bold:** never use a weight that is not loaded (`font-bold`/`font-extrabold` on Literata is forbidden; use `font-medium`).
- Palette tokens: `#F7F5F0` page, `#EFECE6` surface, `#363531` ink, `#181818` headings, `brand-ink #3B0A45` (rare). No `terracotta` class or variable.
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

## Voice vs Atmosphere (locked distinction)

Two layers, never mixed. This split is a contract, not a style note.

### 1. Brand Voice — permanent, lives in `AGENTS.md` + `/a0/usr/workdir/nastaz-guide.promptinclude.md`

- **Who:** the magazine itself, in every place: Home, Issue editorial, Colophon, guides, print, microcopy, footer.
- **How:** Andro.gr / Kinfolk voice, Anti-Wikipedia rules, sharp sentences, honest, sensory, zero clickbait, zero «μαγευτικό / γραφικό / κρυμμένο διαμάντι».
- **Rule:** the Brand Voice never mentions a specific place, dish, season or region. It must read the same in Issue 01 and Issue 07.
- **Never create a page or a heading that speaks in a region-specific voice** — that belongs to Atmosphere.

### 2. Issue Atmosphere — per-issue, lives only in `src/content/issues/<NN>-<region>.md` and its guides

- **Who:** the specific place (stone, fir, fog, fireplace, wild boar, Moschofilero…).
- **How:** imagery, materials, rhythm, weather, food, names, sensory anchors tied to that issue only.
- **Rule:** Atmosphere never generalises. No «πάντα / σε όλη την Ελλάδα». If a detail is not from this region, it does not exist here.

### Colophon is Brand, not Issue

The `/colophon/` is a permanent page about **the magazine's own sources**. It must stay timeless:
- ✅ «Τα χιλιόμετρα μέχρι τον επόμενο προορισμό δεν είναι πληροφορία, είναι αίσθημα.»
- ❌ «Τα 195 χλμ μέχρι τη Βυτίνα…»

If a Colophon text names a specific village, distance or dish, it has leaked from Atmosphere into Brand and must be rewritten.

### Verification

Before commit, grep the Brand-owned **prose** files for place names. The Footer's issue list (`<li><a href="/issues/01/">01 · Ορεινή Αρκαδία</a></li>`) is a navigation index and is **allowed** — it must list every issue, and every issue has a region. The TopBar and the Colophon body must be clean.

```bash
# Colophon body and TopBar must have zero place names.
grep -nE 'Βυτίνα|Αρκαδία|Μαίναλος|Δημητσάνα|Λαγκάδια|Στεμνίτσα|195'   src/pages/colophon.astro src/components/TopBar.astro   || echo 'OK — Brand prose clean'

# Footer is only allowed to name issues inside its issue list.
grep -nE 'Βυτίνα|Αρκαδία|Μαίναλος|Δημητσάνα|Λαγκάδια|Στεμνίτσα|195'   src/components/Footer.astro   | grep -v 'href="/issues/'   && echo 'LEAK — a place name escaped the issue list' || echo 'OK — Footer only names issues in its list'
```
Non-empty output from either check = leak. Rewrite before commit.
