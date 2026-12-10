# Progress

Source of truth for where the pipeline work stands. Update at every milestone, in the same commit that delivered the milestone.

**Governance:** `STRATEGY.md` (product thesis) + `ADR-001-frame-skin.md` (architecture). If either disagrees with this file, they win — this file records *where we are*, they record *what we are*.

## Current phase

**ADR-004 accepted — Home hero = Magazine Cover (2026-12-10, documentation only)**

`ADR-004-hero-as-cover.md` is accepted. It amends ADR-002 §1 (home hero form) and ADR-003 (additive per-issue accent); it does **not** supersede the issue model or the ADR-003 palette/typography. **No layout code ships from this ADR yet** — implementation begins on the owner's explicit GO.

It records the measured problem (portrait master 864×1152 cannot fill the 1088px full-bleed hero at 2× — 0.79× upscale) and the measured fix (portrait cover card at ~41% width → 0.97× at 2×), using the live `apartamentomagazine.com` DOM as reference for the **semantics** (issue number + contents + single gate), not for commerce (their `OUT NOW` → shop; ours `Άνοιξε το τεύχος` → `/issues/NN/`).

**Previous — Phase H — ADR-003 Brand Outlook live on the magazine (2026-12-08)**

Canonical visual brand: `ADR-003-brand-outlook.md` (Gallery Canvas + Aubergine Ink, Literata 400/500 + Inter). Applied in `nastaz-guide-magazine` `a53bd8d` and follow-up `3b15645` (no faux bold, `terracotta` alias retired, print page on ADR-003); magazine production version `27c9967e`. **ADR-003 phase 2 (microsites + guides-site) shipped 2026-12-08** from branch `adr003-microsites` (owner-approved preview `904ecd48`): Alabaster page, Linen surfaces, brand-ink CTA/badge, Inter top bar, ADR-003 favicons, `[data-brand]` aliasing.

**Previous — Phase G — Two-product architecture locked (2026-12-06)**

The system is **two products**, not three:

**Product 1 — `nastaz-guide-magazine`** (editorial entry point, ADR-002):
- Home = issue cover → Issue = guide contents → Guide = editorial + inline spots
- Every spot links out to a venue microsite. No venue list, no venue cards.

**Product 2 — Venue microsites** (under `site-pipeline`):
- `https://site-pipeline.akntinidis.workers.dev/<prefecture>/<destination>/<slug>/`
- 5-block landing page (hero, dishes, social proof, story, visit info)
- Shell top bar is brand-only (no directory links)

**Changes shipped**
- `run.mjs`: `directory` step **disabled** per ADR-002
- `assemble.mjs`: no longer copies directory pages, no root `index.html`; adds `/ → 302 magazine`
- `ShellTopBar.astro`: default menu empty (was `Οδηγοί` + `Νομοί`)
- Removed `/guides/` + `/prefectures/` routes from `directory-site/` (misfire)

**Live verification (version `c7d5e7a0`)**
- `GET /` → `302` to magazine ✓
- venue pages `200` ✓
- `GET /guides/` + `GET /arkadia/` → `404` ✓

**Phase F — Editorial pivot (ADR-002)** — completed (`64e8260`): pivot from directory-first to issue-first.

**Phase E — shell data wiring + verified-state exercise.**

The Frame + Skin split is live (ADR-001). The shell package exists, both venues scaffold and build, and the directory is deployed at `site-pipeline.akntinidis.workers.dev`. Skyscanner-style intent navigation is live (see Done, Phase F). What is **not yet done**:

1. `data-brand` currently has no observable effect — venue components read `--bg-page` etc. directly. Forward-compat aliasing (`[data-brand] { --tk-surface: var(--bg-page); ... }`) is deferred until a shell component must live inside a venue frame.
2. No venue is `verified: true`, so the anchor-nav branch of `VenueAnchorNav` is untested in production.
3. Cloudflare auto-deploy is wired to `master`, but the last local commits are not pushed.

## Done

| Phase | Outcome | Commit(s) |
|---|---|---|
| 0 | Research — Vytina + Pantelis avatars, competitor sets, seasonality split | — |
| 1 | Design — measured palettes, tokens, bilingual microcopy (53 keys each) | — |
| 2 | Pipeline — 2 venues passing 36 pass / 0 fail / 1 warn | — |
| 2b | Repo bootstrap — AGENTS.md, .gitignore, git init, private baseline (68 files, 3.0 MB) | `4536603` |
| 3 | **Wireframe gate live** — `exit 5` in `readiness.mjs` + SHA-256 fingerprint; editing the wireframe invalidates the approval (proven: approve→0, edit→5, re-approve→0). `flow.md` (Mermaid sitemap + booking path) written for both venues. | `eea4453` |
| 4 | **GitHub push live** — private repo `Aidevkon/site-pipeline`, branch `master`. Auth via `gh` device flow + `gh auth setup-git`. | `a78d8e1`, `eea4453` |
| 4b | **Template import-order fix** — Astro/esbuild rejects imports after code; moved imports above the R-020 dish glob. Pantelis rebuild 37/0/1. | `4d3ebb2` |
| A | **Directory schema + business rules** — `venue.schema.json` adds `prefecture`, `destination`, `category`, `verified`, `reviews`, `refresh_policy`, `directory`, `verified_meta`. AGENTS.md gains the lifecycle rule. Audit gates A-033/A-034/A-035 + W-002/W-003. | `11ddc29` |
| C | **Directory components** — verified badge, reviews bar, next-place CTA, nav toggle, i18n keys, scaffold/audit updates. Vytina fixes. | `86314a5` |
| B | **Hierarchical routing** — per-venue base path `/<prefecture>/<destination>/<slug>/`, `_redirects` 301s, `assemble.mjs` merges to `dist-all/`, zero-JS scroll-reveal / float-block CSS FX. | `71a4550` |
| B | **Workers Static Assets** — `wrangler.toml` `[assets] directory = "./dist-all"`; committed `dist-all/`. | `ea5ab2a` |
| B | **`_redirects` idempotency** — `assemble.mjs` rebuilt from scratch; duplicate-rule deploy error 100324 resolved. | `1f7c324` |
| B | **Env-driven `SITE_URL`** — scaffold+audit read from env; wrangler name aligned; both venues rebuilt (44/0). | `881f378` |
| 2 | **Editorial guides** — `guide.schema.json` + `guides-site/` Astro project + first Vytina guide (`/arkadia/guides/vytina-where-to-stay-and-eat`). | `fdecd32`, `64e8260` |
| D | **Nastaz Guide directory shell** — `/`, `/arkadia/`, `/arkadia/vytina/` built from `directory.json`, Swiss Editorial, zero empty states. | `a8499c0` |
| D | **Modern Swiss Editorial redesign** — `--tk-*` tokens, `@layer`, condensed type scale, red NO. 01 badges, warm-parchment boundary. | `665edd0` |
| D | **Adopt `ADR-001`** — `nastaz-shell/` package created (tokens.css, shell.css, ShellTopBar, ShellFooter, VenueFrame, VenueAnchorNav). `Layout.astro` wraps venue content in ShellTopBar + breadcrumb + VenueFrame + ShellFooter. **Every venue page + every directory page now renders the same Frame.** | `d8b3521`, `1685be0`, `bd874c1` |
| D | **CSS surfaces fix (Playwright-mediated)** — root cause: `body` carried venue `--bg-page` and shell regions were transparent → white topbar over dark body, footer failed contrast. Fixed with the **two-surface rule**: `body = --tk-surface`, `.tk-venue = --bg-page`, breadcrumb + footer have explicit shell backgrounds. Verified 17.62 / 5.43 / 12.76 contrast on both venues. | `2ddadaf` |
| E | **Rename «Tinekanes» → «Nastaz Guide»** — `tinekanes-shell/` → `nastaz-shell/`, brand doc → `nastaz-guide-brand.md`, `template/src/tinekanes/` → `template/src/nastaz/`, `directory-site/src/tinekanes/` → `directory-site/src/nastaz/`. Imports in `Layout.astro` + `ShellLayout.astro` + page components updated. Copy contract and docs (`AGENTS.md`, `STRATEGY.md`, `ADR-001`, `ADR-002`, `promptinclude`) synced. Verified: `build-directory.mjs` 4 pages, `directory-site` build 4 pages. | `b6a25fa` |
| D | **Strategy & ADR alignment** — `STRATEGY.md` (product thesis, positioning, 7 principles, business model, metrics, open questions) + `ADR-001-frame-skin.md` (context, decision, consequences, alternatives, verification checklist). | pending |
| F | **R-022 photo-leak fix + heroAlt** — Pantelis was serving Vytina's photos (byte-identical to template placeholders). Root cause: `scaffold.mjs` copied from `photoSourceDir`, but when a venue had no `photos/` dir, template placeholders survived. Fix: `check-artifacts.mjs` now runs an md5 comparison of `venues/<slug>/photos/{hero,story,dish1-3}.jpg` vs `template/public/img/` and fails with `exit 5` on identical files. Curated 6 IG photos for Pantelis into `venues/paradosiaki-taverna-pantelis/photos/` + `LICENSING.md`. Added `heroAlt` to `venue.schema.json` / `scaffold.mjs` / `template/src/pages/index.astro` (hero alt was falling back to `venue.name`, duplicating the H1 → `a11y.dup-alt` fail). Removed legacy `/private` route from template. Fixed `CENTRAL_HOST` default in audit (was `nastaz-guide.pages.dev`, now `site-pipeline.akntinidis.workers.dev`). Fixed `NextPlaceCta` regex (`/class="next-place"/` → `/tk-venue__next-place/` — the rule was looking for a class the component never emitted). Audit: Pantelis 42/0/1, Vytina 42/0/1. Deployed v `983d0b37`; remote hero md5 `dd0c8e0e` matches local Pantelis, differs from Vytina. | (this commit) |
| H | **ADR-003 Brand Outlook — Gallery Canvas + Aubergine Ink** — new brand ADR (owner-approved 2026-12-07/08): palette `#F7F5F0` / `#EFECE6` / `#363531` / `#181818` + brand ink `#3B0A45` (14.65:1 AAA), Literata (Greek-verified; Lora/Newsreader have **no Greek**) + Inter for UI, sentence-case article titles (cover caps kept), 36rem column, desktop margin time markers, dual-asset «n» favicon + `LogoIcon`. Kinfolk patterns K1–K6 recorded (K1–K4 shipped). **ADR-002 amendment:** home may carry one guides-only rail «Μέσα στο Τεύχος 01» (4:5 cards, never venues). `nastaz-guide-brand.md` stack marked *not locked*. Applied in `nastaz-guide-magazine` `a53bd8d`, production version `46bf5d3e`. Microsites (Parchment + terracotta badge) **not yet synced** — later phase. | (this commit) |
| H | **ADR-003 phase 2 — microsites + guides-site on the new brand** — `palette-derive.mjs` + template tokens: page `--bg-page` Alabaster `#F7F5F0`, all surfaces (`--bg-surface`, `--bg-sand`, `--c-surface-2`) Linen `#EFECE6`, `--c-surface-3`/border `#CDC7B8` (were venue-derived beige `#CCC2B0`/`#CCB79B`; `--c-surface-2/3` were undefined in generated venues). CTA, «SPOTTED BY» badge, blockquote → brand-ink `#3B0A45` (14.65:1). Shell: ADR-003 tokens, Inter top bar (Manrope was never loaded), `[data-brand]` aliasing in `nastaz-shell/src/tokens.css`, «n» favicons/manifests synced. `guides-site/` had its own stale token copy (winter era = dark `#1D110E`) → both eras on ADR-003; `GuideLayout.astro` used undefined `--c-surface`/`--c-ink-2` → fixed. `assemble.mjs` clears stale hashed CSS (venue + `arkadia/_astro`). Audit gates renamed (`brand.alabaster-surface`, `brand.cta-contrast`). Breadcrumb keeps `--tk-surface` (ADR-001); it now equals the page colour, so no visible strip (owner request) — `transparent` tried and reverted. `nastaz-guide-brand.md` superseded note kept. Both venues 45 ✅ / 0 ❌ / 1 ⚠ (EN coverage), contrast 9.09–15.64:1 on Linen. | (this commit) |
| H | **Venue seal — logo between the pull quote and the dishes** (owner annotation): the logo moved out of the hero and into a circular ring `2px solid brand-ink` placed **after the quote band and before the dishes**, in `template/src/pages/index.astro`. `.hero-logo` removed (absolute overlay, mobile `inset-block-start:60px` rule dropped); new `.venue-seal` is a flex-centred block, `padding-block: var(--sp-8) var(--sp-2)`, image `clamp(96px,10vw,132px)` with `border-radius:50%`, `object-fit:cover`, Alabaster backing. Verified live on both venues (order quote→seal→dishes in HTML), circle + brand-ink ring computed, mobile 390px: 96px, **zero overflow**. | (this commit) |

| H | **Bordered CTA + rounded corners** (owner annotation): «Κλείσε τραπέζι» is no longer a filled block. `.btn-primary` is `background:transparent` with a brand-ink ring and brand-ink label, `border-radius:var(--radius-btn)` = 10px (new token). Inside the hero the photo overlay is dark, so `.hero-cta .btn-primary` flips to **cream** ring/label plus a `0 1px 3px rgba(0,0,0,.45)` shadow to separate it from bright patches of the photograph (dropped under `prefers-reduced-motion`). Gate `brand.cta-contrast` rewritten: it now asserts transparent fill + brand-ink ring/label + `--radius-btn` + the cream hero override, instead of the retired filled-fill contract. Verified live on both venues at 390px and 1440px: transparent fill, 10px radius, hero cream `rgb(223,214,194)`, info brand-ink `rgb(59,10,69)`, zero horizontal overflow; deploy version `6d511453`. | (this commit) |

| H | **Brand mark in the badge + info icons** (owner annotations on Palia Vytina): the 6px dot in `SPOTTED BY NASTAZ GUIDE` is replaced by a 16px inline rendering of the «n» brand mark (`currentColor` ring, Alabaster letter, so it follows the badge colour). The three `<h2>`-labelled info columns («Πού» / «Πότε» / «Τηλέφωνο») now lead with 22px brand-ink stroke icons — map pin, clock, phone — and the headings are `.visually-hidden`: still in the DOM for screen readers and the heading-order gate, no longer visible. Same icons applied to `contact.astro`. Two real leaks fixed in the same pass: `contact.astro` had **hardcoded «Η Παλιά Βυτίνα»** in its Google Maps URL (R-022 class — the Pantelis contact page pointed at the wrong place); it now builds from `venue.name + venue.locality`. And `ipaliabytina.json` carried `”Παντελής”` typewriter quotes, which leaked into the «Επόμενη στάση» CTA; now `«Παντελής»`. Verified live on both venues; deploy version `7cd9e0a6`. | (this commit) |

| 5 | **Friction → gate** — the friction log now produces gates, not prose. New: `check-template-identity.mjs` (R-025, exit 6) fails the run when any identity string from `venues/*.json` appears in `template/src`, `nastaz-shell/src` or `template/astro.config.mjs`; `audit-guides.mjs` (R-026, exit 1) audits the built guide pages, which had **no gate at all**. `content.greek-guillemets` widened from `<title>`/`<h1>` to all visible prose. Both wired into `run.mjs` as steps 2b and 5a1. 5 template leaks and 6 smart quotes in the guide fixed. Both venues 9/9 exit 0. | `c8e005e` |
| 5b | **R-028 — the duplicate guide is retired, its gate is not.** `guides/` + `guides-site/` published a **second Vytina guide** on the venue domain (`/arkadia/guides/vytina-where-to-stay-and-eat`, live 200) with a different schema from the magazine's `03-vytina`. It was pre-ADR-002 residue and the source of the "two repos do the same thing" confusion. Deleted `guides/` (1 JSON), `guides-site/` (17 files), `scripts/build-guides.mjs`, `scripts/audit-guides.mjs`, `out/__guides__/`, `dist-all/arkadia/guides/` + its orphan `_astro` CSS. Old URL now **301s** to `nastaz-guide-magazine…/guides/03-vytina/` (rule emitted by `assemble.mjs`). R-026 was **moved**, not dropped: `nastaz-guide-magazine/scripts/audit-guides.mjs` + `npm run audit:guides` (proven able to fail: clean 3 pass/exit 0, injected quote exit 1, missing dist exit 2). `run.mjs` steps 5a/5a1 removed; `check-dist-fresh.mjs` no longer waits on retired sources; `AGENTS.md` DOX updated. | `2cbc587` (magazine), this commit |

## Next (in order)

1. Nothing blocking. Candidates: K5 (producer Q&A), K6 rail «Αξίζει να ξαναδιαβάσεις» (needs Issue 02), commissioned photography to replace Wikimedia.

_Closed 2026-12-08 (verified):_ STRATEGY/ADR-001/ADR-002 pushed (`b6a25fa`); root `/` → `302` to magazine by design (ADR-002); Vytina `wireframe-approved.json` exists; microsite brand sync (ADR-003 phase 2); `data-brand` aliasing; `verified: true` exercised (flipped on `ipaliabytina`, built, reverted, no residue). **Microsite titles → Literata** (owner: uniform ADR-003); **VerifiedBadge now renders in hero h1** (`index.astro`) and gate `dir.state-a-nav` checks `tk-venue__nav`; **copy contract fixed** — `scaffold.mjs` + `build-directory.mjs` copy `nastaz-shell/src` and all copies verify `cmp`-identical; ShellFooter credit + `hospitality-site-design` skill on ADR-003 phase 2.

## Open questions

- **Repo visibility:** stays private until the pipeline is functional. Going public requires:
  - PII audit of `venues/*.json` (phone, email, place_id are business contact data).
  - Decision: split venue data into a private submodule, or scrub contacts before publish.
  - Documented photo licensing for every `venues/<slug>/photos/`.
- **Pantelis — hero dishes:** 3 proposed (Κόκκορας, Γιουβετσάκι, Μπιφτέκια). Owner has not confirmed.
- **Pantelis — menu prices:** unknown. `price_range` is published (€15–25); per-dish prices are not.
- **`nastaz-shell` becoming an npm package:** deferred to ADR-002. Today it is copied files; the copy is the contract.

## Last session

### 2026-12-09 — Directory site removed (R-029), after R-028 orphaned its data

**Owner instruction:** *«κανε οτι ελεγχο θεωρεις απαραιτητο και κανε τα βηματα με gates και με task decomposition»*.

R-028 deleted `guides/` and `guides-site/`. That left `directory-site/` holding a `directory.json` that still pointed at the retired guide URL — a dead surface, 43 tracked files, that nothing called.

- **Evidence before deletion.** `run.mjs` had the directory step `DISABLED` (5a2), `assemble.mjs` had it `REMOVED` (§2c), `wrangler.toml` serves only `dist-all/`, and `directory.json` contained **2 references** to the deleted `vytina-where-to-stay-and-eat`. No live HTML, sitemap, manifest or JSON-LD referenced `/img/venues/`.
- **Deleted:** `directory-site/` (43 files), `scripts/build-directory.mjs`, `scripts/audit-directory.mjs`, and the three orphan `dist-all/img/venues/*.jpg` (each was a byte-identical copy of a venue's own `img/hero.jpg`, verified by md5 — the venue copies stayed).
- **Gate first, deletion second (R-027).** `check-dist-fresh.mjs` `SOURCE_PATHS` dropped `directory-site/src`, `directory-site/public` and `scripts/build-directory.mjs` **before** the `git rm`, so the freshness gate never expected a path that was about to vanish.
- **Docs swept:** `AGENTS.md` (3 places), `run.mjs` 5a2 comment, `wrangler.toml` header, `site-pipeline-brand.md` components section marked historical, `site-pipeline.promptinclude.md` Frame+Skin copy contract + new R-029.

**Regression proof.** Full pipeline, `--force`, both venues: **7/7 steps exit 0** (ipaliabytina 84.4s, paradosiaki-taverna-pantelis 83.1s). `check-dist-fresh` exit 0. `dist-all/img` gone; `dist-all/arkadia/vytina/*/img/hero.jpg` intact.

**Friction found and recorded:** `run.mjs` only passes `--force` to `scaffold.mjs` when the caller asks. A second run without it fails at `scaffold` with `out/<slug> exists — pass --force to overwrite`, which reads like a regression but is expected. The pipeline contract should say so explicitly.

### 2026-12-08 — Friction log turned into gates (R-025/R-026/R-027)

**Owner instruction:** *«διόρθωσε ότι χρειάζεται για το self-improvement, αυτό το σκοπό έχει το friction log»*.

Three frictions from the last two sessions were still prose only. Each now has a gate.

- **Template identity leak (R-025).** `template/src/pages/contact.astro` hardcoded `maps.google.com/?q=Η+Παλιά+Βυτίνα+Βυτίνα`, so the Pantelis contact page pointed at Palia Vytina's map. `template/astro.config.mjs`, `template/src/pages/sitemap.xml.ts`, `template/src/styles/tokens.css` and both `shell.css` comment blocks carried `www.ipaliabytina.gr` / «Η Παλιά Βυτίνα». `leak-guard.mjs` cannot catch this class: it compares a venue against *another* venue's facts, but a template naming venue #1 leaks no *foreign* fact while scaffolding venue #2. New `scripts/check-template-identity.mjs` is data-driven — it reads every identity string from `venues/*.json` and fails with **exit 6**. Wired as `run.mjs` step **2b**, before scaffold.
- **Guide pages had no audit (R-026).** The only quote check lived in `template/scripts/audit.mjs`, which never sees a guide page. Six smart quotes around «Παντελής» and ««άλλης εποχής»» reached production. New `scripts/audit-guides.mjs` audits `guides-site/dist` for smart quotes in Greek text, unrendered markdown markers and raw i18n keys. Wired as step **5a1**, after `build-guides.mjs` and before `assemble.mjs`. **Proven to fail:** it reported all 6 quotes (exit 1) before the fix and 3/3 pass after.
- **Guillemets scope too narrow.** `content.greek-guillemets` inspected only `<title>` and `<h1>`, so a venue name inside a CTA or next-stop link was never checked — exactly where the `”Παντελής”` leak sat. Now every visible string whose ±60-char window contains Greek is checked. English copy keeps straight quotes.

**R-027 written:** the friction log exists to become a gate. Every entry resolves as *gate* (machine-detectable → a script in `run.mjs` with its own exit code), *rule* (needs judgment → a numbered `R-0xx`), or *accept* (cost exceeds fix). An unresolved entry stays open in Next. A gate that cannot fail is not a gate.

**R-024 corrected.** It still instructed Parchment `#E5DFD1` + terracotta `#B23117` — the retired ADR-003 palette. Left alone it would have steered the next agent straight back into the old brand. It now states the ADR-003 tokens and keeps the historical values only as history.

**Verification:** `node scripts/audit-guides.mjs` → 3 pass / 0 fail. Full pipeline on both venues → **9/9 steps exit 0** (readiness, artifacts, template identity, scaffold, build, audit, guides, guides audit, assemble), 106.1s and 110.4s.

### 2026-12-08 — Brand mark in the badge, info icons, two leaks closed

- **What:** two owner annotations on the Palia Vytina microsite. (1) The `SPOTTED BY NASTAZ GUIDE` badge should carry the brand mark instead of the 6px dot. (2) The «Πού / Πότε / Τηλέφωνο» block should read as icons, not headings.
- **Badge:** the dot became a 16px inline SVG of the «n» mark. The ring uses `currentColor` and the letter `#F7F5F0`, so the mark inherits the badge's brand-ink and stays correct if the badge colour ever changes. `.dot` CSS deleted.
- **Info block:** 22px stroke icons (map pin / clock / phone) in brand-ink, `margin-block-end: var(--sp-2)`. The `<h2>`s became `.visually-hidden` — **kept in the DOM on purpose**: removing them would strip the section names from screen readers and drop the page's heading sequence below the `headings` gate. Applied to `index.astro` and `contact.astro`; `.visually-hidden` moved to `global.css` (it already existed inside `Reviews.astro`).
- **Leak 1 (real bug):** `template/src/pages/contact.astro` had a **hardcoded** `https://maps.google.com/?q=Η+Παλιά+Βυτίνα+Βυτίνα`. The Pantelis contact page was therefore pointing visitors at Palia Vytina's map — the same class of bug as R-022. Now `${venue.name} ${venue.locality}` with `encodeURIComponent`.
- **Leak 2:** `venues/ipaliabytina.json` → `nextPlace.name` was `Παραδοσιακή Ταβέρνα ”Παντελής”` with typewriter quotes. The gate `content.greek-guillemets` only checks `<title>` and `<h1>`, so a venue name inside a CTA slipped past it. Fixed at the data layer to `«Παντελής»`.
- **Verified live** (both venues, version `7cd9e0a6`): badge shows the circular mark with the white «n» (vision-confirmed, not only DOM); 3 icons at 22px, `rgb(59,10,69)`; `.info h2` all `offsetWidth/Height <= 1`; Pantelis maps URL decodes to `Παραδοσιακή Ταβέρνα «Παντελής» Βυτίνα`; Palia Vytina «Επόμενη στάση» renders `«Παντελής»`. Both venues 45 ✅ / 0 ❌ / 1 ⚠.
- **Friction:** `grep -o 'visually-hidden">[^<]*'` on the built HTML returned nothing and briefly looked like the class never emitted — Astro injects `data-astro-cid-*` **after** the class name, so the pattern needed to stop at `
`. Second time this session that a `grep -o` pattern produced a false bug report; the rule is to print the raw region before believing the pattern. Auto-deploy again did not fire; manual `wrangler deploy`.

### 2026-12-08 — Bordered CTA, rounded corners, cream hero override

- **What:** owner annotation on Pantelis asked for the «Κλείσε τραπέζι» button to be **bordered, not filled**, with rounded corners, and asked whether a 1px shadow was needed for contrast. Both `btn-primary` instances (hero + visit block) changed.
- **Decision:** one bordered contract, two colourings. On the alabaster page the ring and label are brand-ink (14.65:1). In the hero the overlay darkens the photo, so brand-ink would vanish — ring and label flip to cream and a `0 1px 3px` shadow is added **only** there. Shadow is dropped under `prefers-reduced-motion`.
- **Token:** new `--radius-btn:10px`; `.btn` now uses it instead of `--radius-md` (4px, too subtle to read as rounded).
- **Gate:** `brand.cta-contrast` previously demanded a brand-ink **fill** and would have failed the new design. It now asserts: `.btn-primary` transparent fill + brand-ink ring/label, `.btn` rounded via `--radius-btn`, and `.hero-cta .btn-primary` on cream. A future filled button fails again.
- **Verified live** (both venues, 390px + 1440px): `backgroundColor` `rgba(0,0,0,0)`, `borderRadius` `10px`, hero colour `rgb(223,214,194)` / info `rgb(59,10,69)`, zero `scrollWidth` overflow, 48px min height kept. Vision confirmed the outlined look against the dark photo.
- **Friction:** the first live measurement showed the **old filled button** because the browser served cached CSS; a `?v=` cache-buster resolved it. Separately, `grep -o` on minified Astro CSS printed `.btn-primary[cid]` without the `.hero-cta[cid]` ancestor and looked like a bug — it was a grep artifact, not leaked CSS. Check the full selector before declaring a bug.
- **Deploy:** the GitHub auto-deploy again did not fire on push; manual `wrangler deploy` → version `6d511453`.

### 2026-12-08 — ADR-003 phase 2: microsites + guides-site on the new brand

- **What:** microsites and the Vytina guide moved from Parchment/terracotta (and a dark winter era on the guide) to Alabaster + Linen + brand-ink. Owner requests in-session: backgrounds = new brand colours; no separate box for the «Αρκαδία / Βυτίνα / …» strip.
- **Verified:** both venues 45 ✅ / 0 ❌; `dist-all` free of old hexes; preview `904ecd48` CSS byte-identical to local build; Playwright computed backgrounds: body, breadcrumb, `.tk-venue`, footer = `#F7F5F0`, top bar `#EFECE6`.
- **Decision kept:** breadcrumb stays on `--tk-surface` (ADR-001 forbids `transparent`, cf. `2ddadaf`); visual merge comes from equal colours.
- **Docs:** `nastaz-guide-brand.md` superseded note (written in a parallel docs chat) kept and committed here.
- **Friction:** `guides-site` keeps its own token copy outside generator and shell; perl `#` delimiter clashed with hex; preview `a28bc403` (rejected `transparent` variant, do not use) returned 500 for ~30 s after upload; `scaffold.mjs` copy step for the shell does not exist. Proposed gate: audit guide CSS for non-ADR-003 colours.

### 2026-12-08 — Phase H heading + magazine faux bold / brand-ink closed

- **What:** «Current phase» now reads **Phase H** (was still Phase G after the ADR-003 commit; R1 drift). Next #1 (faux bold) and #2 (`terracotta` alias) closed: shipped in magazine `3b15645`, production version `27c9967e` (owner-approved preview, verified with `deployments status` + live `curl`: 4 pages 200, `h1,strong,b{font-weight:500}` live, print page loads Literata).
- **Decision (owner):** Literata stays 400/500; no 700 loaded. All Literata bold → 500.
- **Found beyond the brief:** magazine modals used undefined `--color-*` vars (fallback red `#b23117`); print page had no webfont and the Parchment palette. Both fixed.
- **Friction:** vision model called full before/after screenshots «identical» and returned empty on 6 images; proof came from Playwright computed weight + PIL pixel diff + a zoomed crop. ImageMagick missing (used PIL). ESM ignores `NODE_PATH` for global Playwright (import by absolute path). OpenRouter 402 again mid-task.

### 2026-12-08 — STRATEGY §9 Q6 «Who actually pays?» (owner-approved)

- **What:** `STRATEGY.md` §9 gains open question 6: payer hypotheses A–G (hosts/Airbnb, municipalities, readers, affiliate, brands, venues as upsell, B2B factory), each checked against §6 anti-goals, plus 3 structural options (microsites / «Guest edition» skin for hosts / factory showcase).
- **Status:** all **unverified hypotheses**. §6 Business model unchanged (owner rewrites it after evidence).
- **Next:** research before any code — `researcher` sub-agent desk research (host guest-guide pricing, LEADER/ESPA programmes for Arkadia/Gortynia, affiliate terms, cited) + ~2 weeks of conversations (3 hosts, 2 pilot tavernas, 1 municipality, reader signals).

### 2026-12-08 — ADR-003 Brand Outlook committed

- **What:** `ADR-003-brand-outlook.md` added (palette, typography, rhythm, logo, Kinfolk K1–K6, ADR-002 rail amendment, microsite sync note). `nastaz-guide-brand.md`: «Locked stack» → «Current stack (not locked)».
- **Already live:** magazine `a53bd8d` / version `46bf5d3e` (home, Vytina, Dimitsana, colophon → HTTP 200).
- **Open:** `geuseis_mainalou.jpg` has no verified author (replace before guide 06); `editorial@nastaz-guide.gr` not wired (domain not set up, owner deferred); microsite brand sync; K5/K6.
- **Friction:** Kinfolk K1–K6 were lost to history compaction because they lived only in chat → rule: every benchmark is written to a repo file in the same step. Wrangler promote exited without a success line → always verify with `deployments status` + live `curl`.

### 2026-12-05 — R-022 photo-leak fix (Pantelis served Vytina's photos)

- **The bug:** the user reported that «Παντελής» displayed «Παλιά Βυτίνα» photos and colours. md5 comparison proved the files were byte-identical to `template/public/img/` placeholders. The palette was in fact correct — only photos leaked.
- **Root cause:** `scaffold.mjs` copies from `venue.photoSourceDir`. When a venue had no `photos/` directory, nothing deleted the template placeholders in `public/img/`, so the default Vytina images survived — and an earlier R-021 self-copy no-op preserved them.
- **Fix (R-022):** `check-artifacts.mjs` now md5-compares `venues/<slug>/photos/{hero,story,dish1-3}.jpg` against `template/public/img/` and exits 5 on an identical pair. Curated 6 owner photos from @tavernapantelis into `venues/paradosiaki-taverna-pantelis/photos/` with `LICENSING.md`.
- **Hero chosen:** the user picked the grilled steak («Craving this steak»). Downloaded via Apify `instagram-post-scraper`; cropped 16:9. Hero alt no longer duplicates the H1 (`heroAlt` field added to schema/scaffold/template, fixing `a11y.dup-alt`).
- **Three stale rules fixed while here:** removed legacy `/private` route; `CENTRAL_HOST` default (`nastaz-guide.pages.dev` → `site-pipeline.akntinidis.workers.dev`); `NextPlaceCta` regex (`/class="next-place"/` never matched the emitted `tk-venue__next-place`).
- **Result:** Pantelis and Vytina both 42 pass / 0 fail / 1 warn. Deployed v `983d0b37`. Remote hero md5 `dd0c8e0e` = local Pantelis ≠ Vytina `618ed455`.
- **Lesson:** a template placeholder is a leak vector. Any default asset that ships in `template/public/` can silently become another venue's content; every slot needs an md5 gate, not a naming convention.

### 2026-12-05 — Standardized restaurant landing (5 blocks + drawer)

- **One schema, one landing page for every restaurant microsite.** Locked the 5-block structure: Hero (photo + logo + name + tagline + single filled CTA) → Quote (owner voice) → 3 signature dishes + «Τι λένε οι επισκέπτες» → Info (address/hours/phone) → secondary CTA. No 7-section drift.
- `venue.schema.json`: added `logo`, `quote {text, attribution}`, `primaryCta {label, href, kind}`, `socialProof {dishMentions[], quotes[]}`.
- `template/src/pages/index.astro`: full rewrite (175 → 181 lines). Native `<dialog>` drawer (bottom-sheet on mobile, centred modal on desktop), progressive disclosure — hidden entirely when `socialProof` is empty (graceful degradation, no empty state).
- `scaffold.mjs`: passes `logo`, `quote`, `primaryCta`, `socialProof` into `venue.ts`; copies `venues/<slug>/logo.jpg` into `src/assets/` and `public/img/`.
- **R-021**: fixed `ERR_FS_CP_EINVAL` when a venue points `photoSourceDir` at its own build output (self-copy must be a no-op).
- Fixed `heroDishes` injection: the regex wrote outside the `venue` object, so `index.astro` silently fell back to taxonomy order (starters showed instead of signature mains). Now writes inside `as const` and prefers `venue.heroDishes` over the full menu.
- Fixed `Επισκέπτης Google, Google` duplication in the drawer (only append `source` when the attribution does not already name it).
- Logos sourced + verified: Παλιά Βυτίνα `mezedopoleio-palia-vitina.gr` (13 kB), Παντελής `@tavernapantelis` `profilePicUrlHD` (1080×1080).
- Both venues rebuilt and deployed (`site-pipeline` worker v `e68665ae`, live `HTTP 200`). Audit: 6 pass / 1 fail (pre-existing `dir.homepage.magazine-fallback`, unrelated to this change).

### 2026-12-04 — Editorial pivot (ADR-002)

- Wrote `ADR-002-issue-model.md` (Issue = regional dedication, not editor journey)
- Rewrote STRATEGY §1 (issue-first), §4 (positioning), §8 (removed «not a magazine»), §10 (pitch summary)
- Added §11 to STRATEGY (Issue model summary)
- Confirmed with owner: 5 guides (Δημητσάνα, Στεμνίτσα, Βυτίνα, Λαγκάδια, Μαίναλο Trail) + Γεύσεις Μαινάλου essay
- Decided levels 1+2 for MVP (Issue 01 + save button)
- Next: scaffold `nastaz-guide-magazine/` Astro project (Content Collections, Tailwind, PWA, ViewTransitions)


**2026-12-04 01:20 EET** — wrote `STRATEGY.md` + `ADR-001-frame-skin.md`, applied owner diffs to the strategy (handpicked destinations, hidden gems, themed-tribute exceptions, traveler instead of weekend traveler), patched the DOX. Preparing commit `feat(pipeline): adopt Frame+Skin ADR and product strategy`.

## Friction log (per promptinclude rule)

| Friction | Cost | Proposed fix | Status |
|---|---|---|---|
| PROGRESS.md went ~20 commits stale | Hours of context re-derivation per new session | **R1** — commit must update PROGRESS.md in the same commit | adopted 2026-12-04 |
| `npx astro build` silently pulled `astro@7.4.14` when scaffold wiped `node_modules` | 30 min of silent-failure hunting | `scaffold.mjs` now runs `npm install` in `template/` if `node_modules` is missing | done |
| Cloudflare quick tunnels 403 after 4+ creations | 15+ min per preview cycle | Cloudflare Workers deploy (live) | done |
| `astro: not found` after every scaffold | ~30 s per run | Cache `node_modules` in `out/<slug>/` across scaffolds | open |
| Beatanalytics Apify actor ignores `photoCategories` | cannot isolate menu photos | Accept — menu photo does not exist (verified 744 + 21 photos + OCR) | accepted |
| Browser extractor escapes `+` and `-` in content | false-positive bugs (R-018) | Verify against `dist/*.html` bytes, not browser output | accepted |
| `data-brand` has no observable effect today | silent unskinned pages if `:root` defaults change | Forward-compat aliasing or audit `data-brand` presence | open |
| A template that names venue #1 ships that name inside venue #2 | Two real leaks reached production (Pantelis contact → Palia Vytina map; `ipaliabytina.gr` fallbacks). `leak-guard.mjs` blind to it by design | **`check-template-identity.mjs`** — exit 6, `run.mjs` step 2b | gate 2026-12-08 |
| `guides-site` had no audit; 6 smart quotes shipped | A typographic error passed every gate in the pipeline | **`audit-guides.mjs`** — exit 1, `run.mjs` step 5a1 | gate 2026-12-08 |
| `content.greek-guillemets` read only `<title>`/`<h1>` | A venue name in a CTA was never checked | Widened to all visible prose (±60 chars containing Greek) | gate 2026-12-08 |
| R-024 still prescribed the retired Parchment/terracotta palette | Would steer the next agent back into the pre-ADR-003 brand | R-024 rewritten to ADR-003 tokens | fixed 2026-12-08 |
| Friction logged as prose only, then repeated | Same class of bug twice in one session | **R-027** — every entry resolves as gate, rule, or accept | rule 2026-12-08 |

### 2026-12-06 — Hero IG photo, B&W scroll-reveal, Spotted badge

- Replaced Pantelis hero with a 16:9 crop of the venue's own IG post `DgH0_vNk84J` (horta in the kitchen, tongs + steam). Gemini Vision rated the crop 4/5 as hero. Source and license recorded in `photos/LICENSING.md`.
- Fixed a real rendering bug: `.hero img` used `z-index: -2` without an isolated stacking context on `.hero`, so the photo painted behind the body background and was invisible. Fix: `isolation: isolate` on `.hero`. Verified live with computed `backgroundImage` on `::after` and a fresh screenshot.
- **Photography Colour Mode** adopted (new rule in `hospitality-site-design` SKILL.md): hero B&W via progressive enhancement (`@supports (animation-timeline: view())` + `prefers-reduced-motion: reduce` bailout), gallery food stays full colour, default state full colour for Safari/Firefox. Animation range: `cover 50% cover 100%` so the hero is fully grayscale at scrollY=0 and full colour once it leaves the viewport.
- **SPOTTED BY NASTAZ GUIDE** badge added: centred, terracotta `#B23117`, sits below the visit block and above the next-stop link. It is the first visual marker of the Nastaz Guide network inside a venue microsite.
- Verified live: `getComputedStyle(heroImg).filter === 'grayscale(1)'` at top, badge text present in DOM, dish gallery full colour.

### 2026-12-06 — Dish grid: 1 column mobile / 3 desktop, never 2+1

- Browser annotation on Pantelis: the three dish cards wrapped 2+1 at mid widths because `.cards{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}` resolves to 2 columns between ~520px and ~820px.
- Fix: `grid-template-columns:1fr` by default, `repeat(3,1fr)` at `min-width: 820px`. The three dishes now always read as a set — one column or three, never a ragged wrap. Verified live at 655px (1 column, y=0/505/1012) and 1280px (3 columns, equal widths).
- Also re-curated Pantelis photos in a prior commit; `heroAlt` prevents the alt from duplicating the h1.
