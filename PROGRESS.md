# Progress — Nastaz Guide Magazine

Source of truth for where the magazine work stands. Update in the same commit
that delivered the milestone (DOX rule, see AGENTS.md).

## Current phase

**Ο Δείκτης (ADR-005) ζει: `/evretirio/` ανά περιοχή → χωριό, με contents block και selector «Συνέχεια» στο τέλος κάθε χωριού (2026-12-13, owner directive).**

Ο **Δείκτης** είναι η επιμέλεια της περιοχής, το κεφάλαιο είναι η αφήγηση. Η σελίδα χτίζεται **από τα `villages/*.json`, ποτέ από τα guides**. Δύο χωριά, δύο περιοχές φάκελοι, 21 στάσεις.

- **Ομαδοποίηση ανά περιοχή → χωριό** (ποτέ ανά τεύχος). Το `region` υπάρχει ήδη στο schema· τίποτα δεν επινοήθηκε. Όταν έρθει 3η περιοχή, το `showRegionHeadings` ενεργοποιείται μόνο του.
- **Contents block στην κορυφή, μη-sticky.** «Ορεινή Αρκαδία → Βυτίνα 12 · Δημητσάνα 9» με `#anchor` links. Μέρος της σελίδας, όχι μπάρα.
- **Selector «Συνέχεια» στο τέλος κάθε χωριού** (owner ζήτησε 2026-12-13): τα αδέρφια χωριά της ίδιας περιοχής ως inline links με το μέτρημά τους — ώστε στα 7 χωριά να μη χρειάζεται κύλιση 40 γραμμές πίσω για το επόμενο. Fallback: αν η περιοχή έχει ένα μόνο χωριό, δείχνει όλα τα χωριά.
- **«Πάνω ↑»** στο τέλος κάθε χωριού.
- **Growth rule γραμμένος στο ADR-005**: ≤4 χωριά σε ≤2 περιοχές = μία διαδρομή· 5+ χωριά ή 3+ περιοχές = `/evretirio/<region>/`. Trigger, όχι ευχή.
- **Κανένα inventory**: 0 ώρες, 0 €, 0 τηλέφωνα, 0 αστέρια, 0 εικόνες. CTA μόνο λειτουργικό (`Δες περισσότερα` με microsite, `Στον χάρτη` με συντεταγμένες, αλλιώς μόνο ♥).
- **`saved/` διόρθωση**: το SaveButton δέχεται `url`· τα αποθηκευμένα του δείκτη πάνε `/evretirio/#entry-…`, όχι `/guides/<slug>/` (404).

**Τα χωριά είναι folds, όχι τοίχος (2026-12-13, owner directive).** Η Βυτίνα ανοιχτή, η Δημητσάνα κλειστή — ανοίγει με κλικ. Native `<details>`, μηδέν framework JS. Ο reader βλέπει το σχήμα της σελίδας πριν του ζητηθεί χειρονομία· στα 6 χωριά το `/evretirio/` ανοίγει σε μία οθόνη.
- **`+` / `−`** δίπλα στο όνομα, `content: "+" / ""` (decorative, κρυφό από screen readers), `prefers-reduced-motion` σεβαστό.
- **Anchor links ανοίγουν κλειστό fold** (~10 γραμμές): contents block και «Συνέχεια» δείχνουν σε `#village-<slug>`· χωρίς αυτό ο reader προσγειωνόταν σε κλειστό summary και νόμιζε ότι έσπασε η σελίδα.
- **Το «Διάβασε το Κεφάλαιο» βγήκε από το summary** — αλλιώς το κλικ θα έκανε toggle αντί να πλοηγήσει.

Gates: build 9 σελίδες · `audit-evretirio` **15/15** (νέο **G10**: 2 folds, 1 open on load) · **production `1c31da67`** HTTP 200 · 21 rows · 2 folds · 2 «Συνέχεια» · 2 «Πάνω» · μηδέν απαγορευμένα πεδία · fold CSS επιβεβαιωμένο στο production bundle.
Δύο λάθη σε αυτόν τον κύκλο: το G10 μέτρησε 4 folds αντί 2 (`class="village-fold` ταίριαζε και το `__summary`), και το πρώτο deploy απέτυχε επειδή το `CLOUDFLARE_API_TOKEN` δεν ήταν στο env — το token είναι στο `/a0/usr/plugin_data/cloudflare/api_token.txt`.

**Σειρά με σημασιολογικό νόημα (2026-12-13, owner directive — 3η αναθεώρηση του P4).** Ο κανόνας «category → walking order» ήταν λάθος: έθαβε το Υπαίθριο Μουσείο Υδροκίνησης στην 7η θέση. Αλλά και το σκέτο array order ήταν λάθος: η σειρά εξαρτιόταν από το ποιος έγραψε πρώτος ποια γραμμή. Η σειρά τώρα είναι **tier → `order` → array**: πρώτα οι **Τόποι** (Αξιοθέατο, Κληρονομιά, Ιστορία, Διαδρομή, Μοναστήρι, Φύση), μετά τα **Μαγαζιά** (Φαγητό, Καφές, Ποτό, Κρασί, Αγορά, Δραστηριότητα, Διαμονή). Ο αναγνώστης πάει στο χωριό **για να το δει** και τρώει εκεί — αυτό δεν είναι γούστο, είναι ο λόγος του ταξιδιού. Ο χάρτης ζει σε **ένα** αρχείο, `src/lib/index-order.mjs`, που το importάρουν **και** η σελίδα **και** το audit· μία κατηγορία χωρίς tier **πετάει σφάλμα**, δεν πέφτει σιωπηλά στο 99. Νέο gate **G9**: το rendered row order πρέπει να ισούται με `sortEntries(villages/<slug>.entries)`.

Αποτέλεσμα στο render — Βυτίνα: Άγιος Τρύφωνας → Λαογραφικό → Δρόμος της Αγάπης → (μετά) Φούρνος, Παντελής, Παλιά Βυτίνα, Κληματαριά, Ναϊάδες, Menalon, Ιππασία, Μέλι, Ξυλογλυπτική. Δημητσάνα: Μουσείο Υδροκίνησης → Βιβλιοθήκη → Μονή Προδρόμου → (μετά) 4 Εποχές, Δρυμώνας, Κάτω Πάνω, Αντίκα, Καπηλειό, Ξενώνας.

**Δύο λάθη μου στη διαδρομή, διορθωμένα:** το πρώτο G9 έβγαλε ψευδές FAIL γιατί το `indexOf('id="village-')` έβρισκε το `-heading` του **ίδιου** χωριού· και το `exit=$?` μέτραρε το `tail` αντί για το `node`. Και τα δύο διορθώθηκαν και το gate περνά αληθινά.

**ADR-005 ενημερώθηκε στο ίδιο έγγραφο** (196 → 210 γραμμές): growth rule, region grouping, contents block. Καμία νέα ADR — το `Proposed` σημαίνει ευέλικτο, όχι παγωμένο.

**Previous — Hero issue number is `Τεύχος #01`, centred above the cover card on mobile (2026-12-11, owner directive).**

The home hero carried the issue number at the **bottom** of the left column, sharing a row with «Άνοιξε το τεύχος →». Because the cover card is `order-first` on mobile, that put the number *last* — after the photo, after the contents list. It now rises above the headline, and the hash returns where it belongs: the **issue** is the object, so `#` names it (it was removed from the chapter rail earlier for exactly that reason).

- **Mobile:** a centred `Τεύχος #01` sits above the cover card, outside the grid. The masthead's own `Τεύχος 01` is `md:`-only, so the card never shows two.
- **Desktop:** `Τεύχος #01` sits above the `<h1>`, left-aligned with the type column; the masthead keeps its label.
- **«Άνοιξε το τεύχος →» does not move** (owner choice A): it stays at the bottom, now `justify-end` alone, and remains the reading gate.

Measured: mobile 390 — label centred (7.5px), `labelAboveCard: true`, masthead hidden, one visible «Τεύχος», zero horizontal overflow. Desktop 1440 — label 253px, h1 310px, `labelAboveH1: true`, masthead visible, link right-aligned.

**Previous — Guides open in type, photos move inside; rail numbers are chapter-only (2026-12-11, owner directive).**

Owner decisions this session, all implemented and live-verified on a Cloudflare preview:

1. **Guide pages open with prose, not a photograph** (same principle as the issue note). The full-bleed hero is gone; `<h1>` + dek + the first paragraph come first, then the cover photo as a centred `380px` inset with its natural aspect ratio (Vytina 3:4, Dimitsana 4:3), then the body. This removes the 16:9 frame's permanent **53–58% portrait crop** outright. The photo is a plain `<figure class="guide-inset">` that follows the opening paragraph in DOM order at every width — no reordering, so the reading sequence is identical on phone and desktop. Both published guides change together — never one guide type-first and another photo-first.
2. **Road-trip pills and the Vibe check move to the end of the article** (owner choice: «στο τέλος»), after the body and Πηγές, before the Στάσεις section. Sticky side column was rejected.
3. **Guide titles follow one `<Place>: <Phrase>` schema.** Δημητσάνα is now «Δημητσάνα: Το Νερό Που Έφτιαχνε Μπαρούτι», matching «Βυτίνα: Πέτρα, Δάσος και Κρύος Αέρας».
4. **The rail belongs to the issue, so its numbers are chapter-only:** `00.` `01.` `02.` — no issue prefix, no parentheses, no dash, no `#`. The section heading «Μέσα στο Τεύχος 01» already names the issue.
5. **Never `split(':')` a title for display.** Both the rail and the hero contents list truncated at the colon, which silently ate «Δημητσάνα:» once the new title schema landed. Both now render the full title.
6. **Hero metadata row dissolved:** «Τεύχος 01» sits left and «Άνοιξε το τεύχος →» right on one baseline; «Δεκ 2026» is gone.

Gate: build 8 pages · `audit:guides` 3 pass / 0 fail · live HTTP 200 on `/`, `/issues/01/`, `/guides/03-vytina/`, `/guides/02-dimitsana/` · zero `(01-XX)` and zero `01.NN` left anywhere in `dist/`.

**Previous — ADR-004 shipped — home hero is now a magazine cover (2026-12-10).**

The owner approved `site-pipeline/ADR-004-hero-as-cover.md` and its incorporation into both `nastaz-guide.promptinclude.md` and `AGENTS.md` (Home = magazine cover, per-issue colour field, portrait 4:5 cover card, reading-gate CTA). **Implemented (owner GO, same day):** `src/pages/index.astro` now renders a split `7fr 5fr` grid — left column carries the issue in type (eyebrow row, `Πού πάμε;` as the single `<h1>`, region, leadHook, published-guide list with real titles, reading-gate CTA), right column carries a portrait `3:4` cover card (`max-width:440px`, CSS spine via `::before`, cast shadow) with HTML cover typography (`nastaz` masthead, `Τεύχος 01`, region, `poeticDistance`) over two contrast scrims. Only `--issue-accent` varies per issue (`#3B4D3B` for 01, measured 8.34:1 on cream = AAA). The old full-bleed hero (16/10, `sepia`, `object-bottom`) is gone. It amends ADR-002 §1 (home hero form) and ADR-003 (additive accent), not the issue model or palette.

**Mobile stacking fix (2026-12-10, owner annotation):** the cover card now carries `order-first md:order-none`, so on a phone the printed object comes **first** and the issue text follows beneath it; at `md` and up both children return to `order: 0` (source order) and the desktop split `7fr 5fr` is untouched. DOM order is unchanged, so the `<h1>` still reads first for assistive tech.

**Assets for the cover (2026-12-10):** `src/assets/mainalo_winter_window.jpg` (864×1152, exactly 3:4, JPEG q92 4:4:4, 201 KB) is the build input the eager `cover.ts` glob can see; the lossless PNG master stays in `src/assets/media/` **outside** the glob. The Astro build emits the only `.webp` (440w = 33 KB, 864w = 103 KB). Render verification: face ratio 0.7500 at both breakpoints, zero horizontal overflow (1440 and 390), one `<h1>`, Literata cream 80px/40px. Gates: build 8 pages · `audit:guides` 3 pass/0 fail · `a11y` 0 violations across 5 pages.

**Previous — Phase 5 — Share cards + issue navigation (OG metadata, canonical, prev/next).**

Every page now emits absolute `og:*` + `twitter:*` tags and a `rel="canonical"` link from `BaseLayout`. Guides, issue page and home pass a real 1200×630 WebP share card generated at build time via `getImage()`; print sheets stay `noindex`. Each guide ends with a prev/next pair derived from the same `publish.order` sequence the issue contents page uses, so the issue reads as a linear route.

**Previous — Phase 4 — ADR-003 Brand Outlook live (Literata 400/500 only, no faux bold, `brand-ink` replaces the `terracotta` alias).**

Canonical visual brand: `site-pipeline/ADR-003-brand-outlook.md`. Home, issue, guide and print pages all render Literata at 400/500 and the ADR-003 palette. Remaining ADR-003 items: K5 (producer Q&A), K6 (rail «Αξίζει να ξαναδιαβάσεις», needs Issue 02), microsite sync (phase 2, in `site-pipeline`).

**Previous — Phase 3 — Content Model A: editorial JSON v3.9 is the source of truth (Neon pen restored).**

The harness JSON (`src/content/guides-json/03-vytina.json`) is the single source
for the published Βυτίνα guide; markdown guides remain only for drafts. Deployed
to Cloudflare Workers and verified live.

**v3.9 (session 2026-12-07):** the Βυτίνα guide now carries the **Neon pen** restored from the v3.7 draft (‘Το ξύλινο κούφωμα στον Φούρνο Λιαρόπουλου…’). The rooster recipe is now a traditional Arcadian recipe published by us — the restaurant name was removed from `recipe.id`/`recipe.fact_ids`/intro. Ταβέρνα Κληματαριά was added as a 6th Στάση card (label ‘Παρ–Κυρ’, honest weekend-only window). Harness schema relaxed to v3.9: `venue_refs[].time` accepts HH:MM **or** a short service-window label. Promise kept: prose rewritten by the LLM only (editorial-writer SKILL.md §7.2), never by string-replacement.

The editorial structure is locked (Issue > Guide > Spot → microsite). The schema
is locked (see `src/content/config.ts`). Βυτίνα is rewritten in the
Andro.gr + Kinfolk voice with all new schema fields. The PDF trip-sheet pipeline
is live (manual, Playwright global). GitHub repo renamed to
`nastaz-guide-magazine`.

What is **not yet done** before the pilot is publicly shippable:

1. Real commissioned photography (currently Wikimedia Commons, CC-BY-SA).
2. EN coverage and the 5 draft guides.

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
| 3 | Content Model A — editorial JSON v3.8 single source for Βυτίνα: `guidesJson` collection (glob loader), `GuideJsonBody.astro`, dual-source home/issue/guide/print, SpotCard `time` prop, legacy md removed | 6331835 |
| 3 | v3.8 facts rendered: lunch → Παντελής (κόκορας + χύμα Μαντινείας Τρούπη), wine → Παλιά Βυτίνα (ρακόμελο), Κληματαριά kept as recipe provenance (Παρ–Κυρ, κλείνει καλοκαίρι), field notes + ΠΟΠ chips + fact citations live | 6331835 |
| 3 | Trip-sheet PDF regenerated from the JSON print route; deployed to Cloudflare Workers (version 92cebbb4) and verified live | 6331835 |
| 3 | Responsive pass — audit at 360/390/768/1440 × 5 pages: zero horizontal overflow (layout already fluid); fixed all sub-44px tap targets (TopBar, Footer, SpotCard CTAs, PDF link, back-links, SaveButton); deployed (version 696f46f8) and verified live (zero sub-44px interactive targets) | *(this commit)* |
| 3 | A11y pass — axe-core (WCAG 2.1 AA) over 5 pages: found 1 colour-contrast failure (4 nodes) on the guide page. Root cause was `opacity: 0.75` on `.art-note .eyebrow` blending `--earth` toward the paper surface (4.13:1), not the hex itself. Added solid token `--earth-soft: #6B5854` (5.26:1 on paper), removed the opacity, mirrored the token in `tailwind.config.mjs`; re-audited → **0 violations** across all pages; deployed (version c3e799ba) | *(this commit)* |
| 3 | **Sonnet editorial rewrite** of Βυτίνα (narrative-only, structure/facts spliced): new opening + chapters + recipe intro + pull quotes, authored by `anthropic/claude-sonnet-4.6`. Validator v3 passes (`OK`, 4 attribution warnings per v3.6 contract). Retry contract honoured (SKILL.md §7.2): prose rewritten/selected by the LLM, never Python/regex. Suite 15/15. Fixed leak where `03-vytina.sonnet.json` inside the content glob produced a spurious `/guides/03-vytinasonnet/` route — artifact moved to `_work/` (gitignored). Deployed (version fd01a941) and verified live | *(this commit)* |
| 3 | **Heritage card for Κληματαριά** — user directive: no hours, no days, no dishes, no owner anywhere in the guide. Card rewritten by Neon (prose by LLM per §7.2) to pure historicity («από το 1931 … χειροτεχνία»), `type: heritage`, **no chip** (name + note only). Contract widened: KB schema v3.9 — `time` optional, `type` enum + `heritage`; validator chronological check skips time-less cards; `config.ts` `time` optional; `TYPE_LABELS.heritage = ''` in `[slug].astro` + `print.astro`; SpotCard + print suppress the empty eyebrow via truthy guard. Recipe `id`+`fact_ids` unbranded (`recipe-kokoras-chylopites`). Validator OK, suite 15/15, PDF regenerated (`45f45c36…`). Deployed (version bcefbe49), live grep: `Παρ–Κυρ` → 0. | *(this commit)* |

| 4 | **ADR-003 Brand Outlook (Gallery Canvas + Aubergine Ink)** — palette `#F7F5F0`/`#EFECE6`/`#363531`/`#181818`/`#3B0A45`; Literata (verified Greek; Lora/Newsreader have none) + Inter UI; quiet sentence-case article titles; 36rem/17px/1.65 prose; ALL-CAPS 36→3; aubergine «n» favicon (dual asset) + `LogoIcon.astro`. Kinfolk K1 dek (italic Literata), K2 italic first sentence (render-only, drop-cap removed), K3 credits «Κείμενο: Σύνταξη Nastaz Guide» + verified photo credits (`src/data/photo-credits.json`, 6/7 via Commons sha1/visual match; `geuseis_mainalou.jpg` NOT FOUND), K4 text-link CTA. ADR-002 amended: home rail «Μέσα στο Τεύχος NN», guides only, 4:5. Desktop margin time markers (≥1024px), fixed 64px chapter rhythm, cover inner padding 32px (caps kept on cover), unnecessary `·` removed, legacy home rows deleted, colophon rewritten as «Σημειώσεις έκδοσης» with AI disclosure `#pos-grafoume`. Verified in browser: 1440 + 390, 0 overflow, markers inline on mobile. Preview 46bf5d3e promoted to production | `a53bd8d` |
| 4 | **ADR-003 follow-up: no faux bold + `terracotta` alias retired.** Literata loads 400/500 only, so every Literata `font-bold`/`font-extrabold`/`font-semibold` → `font-medium` (500) and a base rule `strong, b { font-weight: 500; }` overrides Tailwind preflight `bolder`. Inter `.pop-chip` stays 600 (Inter loads 600). `terracotta` → `brand-ink` in all classes and CSS vars; alias removed from `tailwind.config.mjs` + `global.css`. `SaveTripModal`/`PhotoLightbox` used undefined `--color-*` vars and fell back to old red `#b23117`; now point to ADR-003 vars. Print page `/guides/<slug>/print/` loaded no webfont and kept the old palette: added Literata/Inter link, headings 500, `#E5DFD1`→`#F7F5F0`, `#B23117`→`#3B0A45`, `#070606`/`rgba(7,6,6)`→ink. Verified: Playwright computed weight 700/800 → 500 on home/issue/guide/print; pixel diff only on headings (1.2–1.9%); zoomed crop shows thinner strokes, no reflow. Preview `27c9967e` approved by owner and promoted | *(this commit)* |
| 4 | **Guide typography gate moved to the surface that ships.** `site-pipeline/scripts/audit-guides.mjs` (R-026) audited `guides-site/dist` — a retired ADR-002 surface — while the guides a reader actually loads (`dist/guides/<slug>/`) had **no** typography check. Added `scripts/audit-guides.mjs` here: `magazine.greek-guillemets`, `magazine.raw-markdown`, `magazine.no-raw-i18n`. Domain guard (`nastaz-guide.gr`) stops the `guide.` key prefix from failing a clean page. Proven able to fail: injected straight quote → exit 1; missing `dist/guides` → exit 2; clean build → 3 pass / exit 0. Wired as `npm run audit:guides` + `npm run verify` (build then gate). | *(this commit)* |

| 5 | OG/Twitter cards + `rel=canonical` in `BaseLayout`; 1200×630 WebP share images via `getImage()` | *(this commit)* |
| 5 | Guide prev/next from the issue's `publish.order` sequence; back-link now targets the real issue number | *(this commit)* |

| 5 | Remove `public/images/` (7.5MB) — SaveButton now persists an optimised 600×450 WebP; `saved.astro` drops legacy `/images/` thumbs | *(this commit)* |

| 5 | Draft covers moved to `src/assets/drafts/` (outside the non-recursive cover glob) — `dist/` 7.6MB → **2.5MB**, 0 JPEG | *(this commit)* |

| 6 | **Guide opening restructured — prose first, photo inside.** Hero removed from `[slug].astro`; cover photo renders as a `380px` centred inset after the first paragraph at its natural aspect ratio (Vytina 3:4, Dimitsana 4:3, both 0% crop), following the opening paragraph in the same DOM order at every width (no reordering). Road-trip pills + Vibe check moved after Πηγές, before Στάσεις. Alt text rewritten from the article title to a real description. `global.css` gains `.editorial-inset`. | `749873d` + this commit |
| 6 | **Δημητσάνα retitled** to «Δημητσάνα: Το Νερό Που Έφτιαχνε Μπαρούτι» so both published guides share the `<Place>: <Phrase>` schema. | this commit |
| 6 | **Vytina cover photograph replaced** with the owner's own shot of the village shop (`vytina-shop.jpg`, q92 4:4:4 from an 864×1152 PNG master in `src/assets/media/`, outside the `cover.ts` glob). The Wikimedia «G Da» credit correctly disappears with the file it credited. | this commit |
| 6 | **Rail coordinates are chapter-only** — `00.` `01.` `02.` — because the rail already sits under «Μέσα στο Τεύχος NN». Removed the issue prefix from the single generator in `index.astro`. Also removed `split(':')[0]` from the rail **and** the hero contents list, which had been truncating titles. | this commit |

| 6 | **Home hero issue number → `Τεύχος #01` above the headline.** Mobile: centred above the cover card (masthead label `md:`-only, so never doubled). Desktop: above the `<h1>`, left-aligned; masthead keeps its own. The bottom `Τεύχος 01` span is gone and the «Άνοιξε το τεύχος →» link stays bottom-right alone (owner choice A). Verified 390 + 1440: label centred/above card, no overflow, one visible issue number on mobile. | this commit |

## Next (in order)

1. **Real photography** — replace Wikimedia with commissioned or licensed images.
2. **EN coverage** — translate the Βυτίνα guide (bilingual content collection).
3. **Next 5 guides** — fill the 5 drafts when their editorial is ready.

## Open questions

- **Domain:** `nastaz-guide.akntinidis.workers.dev` is the planned URL. Custom domain decision deferred until the pilot gets feedback.
- **PWA:** `@vite-pwa/astro` is deferred to Phase 3 (offline maps).

## Deploy

| Surface | URL |
|---|---|
| Magazine | `nastaz-guide-magazine.akntinidis.workers.dev` |
| Venue microsites | `site-pipeline.akntinidis.workers.dev` |

## Session continuity

Before the first tool call of every session:
1. `git log --oneline -10` in this repo
2. Read this file — current phase + next step

- **2026-12-07:** v3.8 QA verified live (Χύμα Τρούπη/Παντελή, ρακόμελο/Παλιά Βυτίνα, ωράριο Κληματαριάς); 3rd pull quote (χαράδρα); validator tolerates `publish`; poisoned-HOME env root-caused + guarded in /root/.bashrc.
- **2026-12-07 (later):** Responsive/tap-target pass — Playwright audit (360/390/768/1440 × guide/home/issue/saved/colophon) proved the layout was already fluid (no horizontal overflow); real finding was sub-44px touch targets, now all ≥44px; deployed + verified live. Stop-reason rule from editorial-writer §7.2 unchanged: prose 4-gram echoes are fixed by LLM retry, never Python regex.
- **2026-12-08:** Heritage card for Κληματαριά shipped. *Editorial-liability rule*: when the owner may be reached by a reader, the guide publishes **no** schedule, season, day, dish or owner name — only what cannot embarrass the venue or the reader. The venue card becomes heritage-only, and the schema learns to render a card with **no chip at all** (name + note). Three surfaces must agree for that: KB JSON schema (v3.9: `time` optional, `heritage` in the enum), validator (chronological check ignores time-less cards), Astro (Zod `time` optional + `TYPE_LABELS.heritage = ''` + a truthy guard in `SpotCard.astro` / `print.astro` so an empty eyebrow does not render). Prose for the card came from the LLM (§7.2), never a string replace.
- **2026-12-07 (later):** A11y pass — added `npm run a11y` (axe-core over the live Worker, 5 pages, exits non-zero on violations). Fixed the only failure: `.art-note .eyebrow` contrast. Lesson logged in `hospitality-site-design` audit-checklist: *text opacity is a contrast trap — measure the blended colour, not the declared hex; muted aliases must be lighter, never darker*. Now 0 axe violations.

## 2026-12-07 — DOX update: venue_refs sync path (R-025)
**Bug:** the sync was *called* with destination `src/content/guides/02-dimitsana.json`, but the build reads only `src/content/guides-json/` (collection `guidesJson`). Build stayed green; Στάσεις cards shipped generic NEON text.
**Correction (2026-12-07 21:50):** an earlier version of this entry said the script's target path was changed. That was inaccurate — `sync-editorial-json.py` never had a hard-coded path; it takes the destination as an argument. The error was the argument passed at call time.
**Fix:** enriched venue_refs seeded into `guides-json/02-dimitsana.json`; deployed `9f9413c1`.
**Prevention (R-025, enforced):** `sync-editorial-json.py` now exits **3** when the destination is not `src/content/guides-json/<slug>.json` or does not exist (tested: wrong dir → 3, missing file → 3, correct dir → 0). Rule documented in `AGENTS.md` § `guidesJson`, with a post-build `grep` check on `dist/guides/<slug>/index.html` before deploy. Stray `src/content/guides/02-dimitsana.json` moved to `_work/`.

## 2026-12-07 — PDF button → print page; 4 Εποχές unlinked
**Decision:** static PDFs retired from the reader path. The guide button «Εκτύπωση · PDF» opens `/guides/<slug>/print/`, which has a «Αποθήκευση ως PDF» bar (`window.print()`, hidden in print). Always in sync with the JSON; no manual `npm run pdf` step, no live 404.
**Data:** `02-dimitsana` venue_ref 4 Εποχές `linked_venue_slug` → `null` (no microsite in pilot scope).
**Open:** QR placeholder on print page is empty (no script inlines it); `public/pdfs/03-vytina-trip-sheet.pdf` and `generate-pdfs.mjs` now unused; drafts `01-dimitsana.md` duplicate + `02-stemnitsa` order clash.

## 2026-12-07 — Open items closed
- **Static PDF pipeline retired:** removed `public/pdfs/03-vytina-trip-sheet.pdf`, `scripts/generate-pdfs.mjs`, `npm run pdf`. AGENTS.md § «Trip sheet = print page» documents the print-page flow; `downloadable.pdfPath` is legacy (schema only).
- **Empty QR placeholder removed** from the print page; replaced with the plain guide URL (no new build dependency).
- **Drafts:** duplicate `01-dimitsana.md` moved to `_work/` (untracked); Στεμνίτσα → `01-stemnitsa.md`, `order: 1`. Orders now unique 1–6 (commit 900e98c).

## 2026-12-08 — ADR-003 Brand Outlook shipped
- **Visual brand redesigned** per `site-pipeline/ADR-003-brand-outlook.md` (tone of voice unchanged). Literata replaces Lora/Sofia Sans: Lora and Newsreader have **no Greek** on Google Fonts, so Greek headings had silently fallen back per device.
- **Kinfolk K1–K4** done; K5 (real producer Q&A) and K6 («Αξίζει να ξαναδιαβάσεις», needs Issue 02) remain open.
- **Photo credits rule:** every new photo is added to `src/data/photo-credits.json` at download time (author, license, source, match method). Never guess an author. `geuseis_mainalou.jpg` has no verified source → replace before guide 06 publishes.
- **Home caps kept** («ΠΟΥ ΠΑΜΕ;», region title) as the cover's editorial mark; article titles stay sentence-case.
- Kept middle dots: footer signature, tab titles, print sheet, SpotCard time·category. `ChapterCard.astro` is unused.

## 2026-12-08 — Faux bold closed, `terracotta` alias retired
- **Decision (owner):** Literata stays at 400/500; no 700 is loaded. Every Literata bold/extrabold/semibold and `strong`/`b` renders at 500. Inter keeps 600 only where it is truly Inter (`.pop-chip`).
- **Found beyond the brief:** modals used undefined `--color-*` vars (fallback red `#b23117`); the print page loaded no webfont and kept the Parchment palette. Both fixed.
- **Verification lesson:** the vision model called full before/after screenshots «identical». Computed CSS weight (Playwright) + pixel diff + a zoomed crop are the proof, not a full-page visual check.
- Preview `27c9967e` approved by owner → promoted.

## 2026-12-08 — DOX: AGENTS.md Stack synced to ADR-003

- **What:** `AGENTS.md` «Stack» no longer lists Lora. It now points to `site-pipeline/ADR-003-brand-outlook.md` as the brand source, lists Literata (400/500, italic 400) + Inter (400/500/600), forbids Lora/Newsreader (no Greek), states the no-faux-bold rule (`font-medium` on Literata), and lists the ADR-003 palette tokens with no `terracotta`.
- **Why:** the repo contract still described the pre-ADR-003 stack, so a new agent could reintroduce Lora or bold weights.
- **Scope:** docs only, no build or deploy. Production unchanged (`27c9967e`).

## 2026-12-08 — Guide 06 photo sourced (Τυροπιτάρι)

- **What:** `geuseis_mainalou.jpg` (guide 06 «Γεύσεις Μαινάλου», draft) replaced the uncredited image with **Τυροπιτάρι 0898** by C messier (CC BY-SA 4.0) from Wikimedia Commons. Downloaded via `Special:FilePath` (3840×2880), optimized to 1600px/235 KB progressive. `photo-credits.json` updated with author/license/source (rule: never guess author).
- **Why:** the photo-credits gate required a sourced image before guide 06 publishes.
- **Scope:** image + credits, build passed (8 pages). Next deploy brings it live.

## 2026-12-09 — Phase 5: share cards and issue navigation

**Why.** Two measurable gaps, both invisible inside the site and both hurting distribution: `grep 'og:'` returned **0** (every share on WhatsApp/Viber/Facebook was a bare link), and `Προηγούμεν/Επόμεν` returned **0** (a reader finishing Δημητσάνα had no path to Βυτίνα).

**What shipped.**

| Item | Detail |
|---|---|
| `BaseLayout` props | `image`, `type` (`website\|article`), `noindex` |
| Canonical + robots | absolute `rel="canonical"` from `Astro.site`; `noindex, follow` when asked |
| Open Graph | `og:type`, `og:site_name`, `og:locale=el_GR`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:alt` |
| Twitter | `summary_large_image` when an image exists, else `summary` |
| Share image | `getImage({width:1200,height:630,fit:'cover',format:'webp',quality:80})` per guide/issue/home |
| Prev/next | merged md+json sequence sorted by `order`, identical to `/issues/01/` |
| Back link | `Πίσω στο Τεύχος NN` computed from `parentIssue.data.number` (was hardcoded `01`) |

**Verified in `dist/`.** Share images measured with PIL: `vytina 1200×630 122KB`, `dimitsana 1200×630 211KB`, `hero_mainalo 1200×630 152KB`. Canonical present on home, `/saved/`, `/colophon/`, `/issues/01/`. Sitemap contains **0** `print` URLs. `npm run audit:guides` → **3 pass, 0 fail across 4 pages**. Build: **8 pages**.

**Rejected on evidence.** AstroPaper's Satori OG pipeline loads *Google Sans Code*; the Google Fonts CSS2 API for that family returns no `greek` or `greek-ext` range, so Greek titles would render as tofu boxes. Generated cards therefore need a Literata font buffer — deferred. Our own `config.ts` is already stricter than AstroPaper's (60+ fields, `venue_refs`, `fact_citations`), so nothing was borrowed from it. Starlight's pagination is ~20 lines of markup and CSS grid, not a dependency.

**Known cost left untouched.** 14.2MB of images ship for 2 guides: `src/assets/` 7.6MB + a near-duplicate `public/images/` 7.5MB that only `SaveButton` reads. `menalo_trail.jpg` is 2.2MB and exists twice in `dist/`. Candidate for a later commit.

## 2026-12-09 — `public/images/` removed (7.5MB → 0)

**Why.** `public/images/` held seven full-size JPEGs (7.5MB) copied verbatim into `dist/` by every build. Investigation showed **no HTML page referenced them**: `grep -rl '/images/' dist --include='*.html'` returned nothing. The only consumer was the saved-trips page, which put the raw path into an `<img src>` after reading it from localStorage.

**What changed.**

| File | Change |
|---|---|
| `public/images/*.jpg` | deleted (7 files, 7.5MB) |
| `src/pages/guides/[slug].astro` | new `savedCover` — `getImage({600,450,fit:'cover',format:'webp',quality:75})`, passed to `SaveButton` instead of the logical `/images/x.jpg` key |
| `src/pages/saved.astro` | legacy entries starting with `/images/` render **no** thumbnail box instead of a guaranteed 404; card keeps title/subtitle |

**Measured.** `dist/`: 14.2MB → **7.6MB**. Saved thumbnails: `vytina 600×450 43KB`, `dimitsana 600×450 65KB`. Build 8 pages, `audit:guides` 3 pass / 0 fail.

⚠️ **Not fixed — separate leak found during the audit.** `dist/_astro/` still carries **5.2MB of raw originals** for the four *draft* guides: `menalo_trail.jpg` 2.2MB, `lagadia.jpg` 1.6MB, `stemnitsa.jpg` 1.2MB, `geuseis_mainalou.jpg` 320KB. Cause: `src/lib/cover.ts` uses `import.meta.glob('../assets/*.jpg', { eager: true })`, so Vite emits every match even though no page references them (verified: 0 HTML hits each). Fixing it means changing `resolveCover()` to lazy and awaiting it at four call sites — out of scope for this commit.

## 2026-12-09 — Draft covers out of the build (7.6MB → 2.5MB)

**The failed attempt first.** `src/lib/cover.ts` was rewritten to use a lazy glob (`import.meta.glob` without `eager`, `resolveCover()` returning a Promise, `await` at four call sites including a `Promise.all` for the home rail). A clean build proved it **changed nothing**: `dist/` stayed at 7.6MB and all four draft JPEGs were still emitted. Vite emits every globbed asset whether the glob is eager or lazy — the dynamic import cannot be tree-shaken. The whole change was reverted (`git checkout`), leaving the tree clean before the real fix.

**The real fix: move the files, not the code.** The glob is `'../assets/*.jpg'` — **non-recursive**. Moving the four draft covers one level down into `src/assets/drafts/` puts them outside the match entirely:

| Moved to `src/assets/drafts/` | Size |
|---|---|
| `menalo_trail.jpg` | 2.2 MB |
| `lagadia.jpg` | 1.6 MB |
| `stemnitsa.jpg` | 1.2 MB |
| `geuseis_mainalou.jpg` | 320 KB |

`src/assets/` now holds only the three covers of published content: `vytina.jpg`, `dimitsana.jpg`, `hero_mainalo.jpg`.

**Measured after a clean build (`rm -rf dist .astro`).**

| | Before | After |
|---|---|---|
| `dist/` | 7.6 MB | **2.5 MB** |
| JPEG in `dist/_astro/` | 4 (5.2 MB) | **0** |
| `dist/_astro/` files | 20 | 16 |

**Nothing published broke.** Verified in `dist/`: home has 4 `<img>`, issue page 2, each guide 2. The covers actually referenced are `hero_mainalo`, `vytina`, `dimitsana` only. All three OG share cards still resolve (`og:image` present on home, issue, both guides). Every draft name returns **0** HTML hits.

**⚠️ Rule for the next publication.** A draft guide's `coverImage` still points at `/images/<name>.jpg`, but the file now lives in `src/assets/drafts/` where the glob does not see it. When a draft ships, its cover must be **moved back** with `git mv src/assets/drafts/<name>.jpg src/assets/<name>.jpg` in the same commit that flips `draft: true` → false, or `resolveCover()` returns `undefined` and the page renders without a hero.

## 2026-12-10 — Issue 01 page: photo out of the hero, inset in the note, page-turn, Vytina = 01

**Owner-driven run of annotations on `/issues/01/` and `/`. Every change measured in the live DOM, not screenshots.**

| # | Change | Where | Measured result |
|---|---|---|---|
| 1 | Hero photo removed, replaced by `--issue-accent` colour field | `src/pages/issues/[number].astro` | 0 `<img>` in hero; cream `#FAF8F2` on `#3B4D3B` = **8.34:1 (AAA)**; `<h1>` kept `sr-only` for semantics |
| 2 | Green block removed entirely, only «← Πίσω στο τεύχος» remains | same | 0 hero sections; back link was first, then moved |
| 3 | Back link moved to page end, **outside** the footer | same | link after `</article>` (3221px) and before `<footer>` (3425px) |
| 4 | Border above back link removed — **but the first `replace(…,1)` hit the «Κεφάλαια» rule instead** (own bug, caught in `git diff`, fixed by full-string match) | same | «Κεφάλαια» keeps its `border-t`; back link has none |
| 5 | Owner photo inserted **inside** the note as a 380px inset figure | `src/content/issues/01-orini-arkadia.md` + `global.css` | figure **380×538**, image **380×507**, image ratio 0.7500 = frame ratio 0.7500 → **0% crop**; caption 13px `earth-soft` |
| 6 | `Σημείωμα του τεύχους` → **`Σημείωμα τεύχους`** | `[number].astro` | 1 occurrence new, 0 old |
| 7 | `το αυτοκίνητο πάει πιο αργά` → **`το αυτοκίνητο σε πάει βελούδινα`** | `01-orini-arkadia.md` | 1 new, 0 old |
| 8 | Eyebrow lifted ~2 lines, air added beneath | `[number].astro` | article `pt-6` (was `py-20` = 80px); eyebrow `mb-10` (was `mb-4`) |
| 9 | **Footer spacing prop**: `mt-24` became a prop, issue page passes `mt-0` | `Footer.astro`, `BaseLayout.astro` | gap link→footer rule went **160px → 16px** |
| 10 | Page-turn: **back left · next right**, same baseline | `[number].astro` | `flex justify-between`; both centreY **3154** (identical); back left 24px, next right 351px; gap to footer 16px |
| 11 | **Vytina `publish.order` 3 → 1** | `03-vytina.json` | rail `(01-01) Βυτίνα`, `(01-02) Το νερό…`; issue CTA «**Κεφάλαιο 01 — Βυτίνα**»; guide page «Κεφάλαιο 01»; 0 occurrences of `Κεφάλαιο 03` or `(01-03)` anywhere in `dist` |
| 12 | Home hero metadata row moved to the sign-off line | `index.astro` | top row `Τεύχος 01 · Δεκ 2026` **deleted**; bottom row is `Τεύχος 01` (left, 48px) · `Άνοιξε το τεύχος →` (right, 327px), same line; `Δεκ 2026` = 0 |

**The order is a field, not a filename.** `03-vytina.json` keeps its filename and `/guides/03-vytina/` keeps its URL; only `publish.order` moved to 1. Renaming would break the PDF path, external links and the site-pipeline `micrositeUrl`.

**Assets.** The owner's photo entered as `src/assets/media/mainalo-stone-room.png` (lossless master, 864×1152, outside the eager `cover.ts` glob) and ships as `public/images/issue-01/mainalo-stone-room.webp` (243 KB). The note references the **webp directly** — it is not a `coverImage`, so `resolveCover()` and the OG card are untouched: **social share still uses `hero_mainalo`**.

**Gates.** build 8 pages · `audit:guides` **3 pass / 0 fail across 4 pages** · hero contrast 8.34:1 (AAA) · zero horizontal overflow at 390 and 712.

**Not done, by owner instruction.** No commit of previews and **no production deploy** in this run — the live site still serves the pre-session version.

## 2026-12-09 — Rail starts at (NN-00): the issue note is not a chapter

**ADR-002 amendment (owner decision, corrected the same session).** The rail «Μέσα στο Τεύχος NN» previously listed **guides only**, so the reader could not see the note that opens the issue. The first fix numbered the note `(NN-01)`, which was **wrong**: the note is not a chapter, so it must not take a chapter number. The owner corrected it: the note is numbered **`(NN-00)`** — outside the sequence — and the chapters keep their own numbers untouched.

**What changed.** `src/pages/index.astro` builds a `railItems` array instead of using `publishedGuides` directly:

| # | Item | Cover | Href |
|---|---|---|---|
| `(NN-00)` | the issue note — `currentIssue.data.region` / `summary` | the issue cover (`hero_mainalo`) | `/issues/NN/` |
| `(NN-02…)` | published guides, **their own numbers unchanged** | their own covers | `/guides/<slug>/` |

Chapter numbers were **not** renumbered. `02-dimitsana` and `03-vytina` keep the numbers they were written with; the note simply sits before them as `00`, which is what the numbering was always reserving.

The orphan link «Σημείωμα του Τεύχους →» below the rail was removed — the same destination is now the first card.

**Still forbidden in the rail:** individual venues. The rail is issue note + guides, nothing else. A venue appears only inside a guide body as a spot.

**Measured after a clean build.** `dist/index.html` rail codes: `(01-00)`, `(01-02)`, `(01-03)`. Orphan link occurrences: **0**. Rail cards: 3. `audit:guides` → **3 pass, 0 fail across 4 pages**.
