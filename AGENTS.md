# Site Pipeline DOX

## Purpose

- Own the reproducible venue-site pipeline: one target venue in, one deployable Astro site out.
- Keep the pipeline auditable, gated, and safe to re-run on any venue without leaking identity between venues.
- This is a **pipeline**, not a website. It produces websites.

## Ownership

- `run.mjs` orchestrates readiness → scaffold → build → audit → preview. Exit code is the contract.
- `readiness.mjs` decides whether a venue may be scaffolded: blockers, declared answers, taxonomy identity, wireframe gate. Owns the `0 / 3 / 4 / 5` exit contract.
- `scaffold.mjs` renders `template/` into `out/<slug>/` from `venues/<slug>.json`. Never mutates `template/`.
- `template/` is the single Astro source. No venue identity may be hardcoded here.
- `venue.schema.json` is the venue contract. Any new venue field must be declared here first.
- `intake.json` owns the owner questionnaire (core + optional questions, EL/EN, `onMissing`, `impact`).
- `proposals.json` owns owner-facing options surfaced in the report card.
- `scripts/lib/` owns shared helpers: `slug`, `answers`, `artifacts`, `leak-guard`, `palette-derive`.
- `venues/` is data-only: `<slug>.json`, `<slug>.answers.json`, `<slug>/photos/`, `<slug>/microcopy.md`, `<slug>/taxonomy.skos.json`, `<slug>/design-tokens.md`, `<slug>/brand-direction.md`.
- `out/` is generated. Never edit by hand.

## Local Contracts

### Exit codes (`run.mjs` / `readiness.mjs`)

| Code | Meaning |
|---|---|
| **0** | ready, scaffold + build + audit passed |
| **3** | blockers — venue data incomplete, emit report card, no build |
| **4** | declaration missing — owner has not confirmed the readiness table |
| **5** | wireframe not approved — `venues/<slug>/wireframe-approved.json` missing or stale |
| **non-zero other** | build or audit failure (surface the log, do not mask) |

`run.mjs` must never mask a failing step with a passing later step. Every exit is checked.

### Venue isolation

- No hardcoded venue identity in `template/`: no phone, no address, no brand name, no dish id, no locality.
- Any surfaced string must come from `venues/<slug>.json` or the venue's own artifacts.
- `venues/<slug>/taxonomy.skos.json` must not be a copy of another venue's shape. `readiness.mjs` rejects template-default taxonomy shapes and section ids.
- Dish counts and photo counts are **venue data**, never template constants (see runbook R-017, R-019, R-020).

### Photo contract

- Photos live in `venues/<slug>/photos/`.
- Required roles: `hero`, `story`, `private`.
- Repeated role: `dish` (1..N). The `<Image />` loader globs `dish*.jpg` and slices dishes to `dishPhotos.length`.
- The scaffold mirrors every photo into `src/assets/` so Astro `<Image />` can emit WebP + srcset.
- Guest photos must carry `TODO:replace` until a commissioned shoot exists.

### Secrets and PII

- No API keys, tokens, `.env`, or private credentials in `venues/`, `scripts/`, or `template/src/`.
- `venues/*.json` may contain `place_id`, phone, email, hours — that is business contact data, not user credentials. A manual PII audit precedes any push to a public repository.
- `scripts/lib/leak-guard.mjs` is the audit-time check that catches identity leaks between venues.

### Repo visibility

The repo is **private** while the pipeline is under construction.

Going public is a deliberate gate, not a `git push --visibility public`. Before flipping visibility, all of the following must hold:

1. PII audit of every `venues/*.json` — phone, email, `place_id`, coordinates, hours.
2. Decision recorded in `PROGRESS.md`: split venue data into a private submodule, scrub business contacts, or publish with owner consent.
3. Owner of every venue in `venues/` has approved publication of their business contact data under a named licence.
4. Photos in `venues/<slug>/photos/` have documented provenance — guest photos and Instagram reposts cannot be published without a licence.

### Research and archive (sibling to this repo)

This pipeline lives inside a larger workdir. Two sibling folders are **never part of the repo, never part of a build**, and must be respected by every future venue run:

| Folder | Purpose | Rule |
|---|---|---|
| `../_research/` | Scraped photos (Google Maps, Instagram, Restaurant Guru), OCR drafts, palette JSON, raw venue data | **Read-only reference.** Nothing here is imported by `scaffold.mjs` or `template/`. Venue-scoped data belongs in `venues/<slug>/` only after review |
| `../_archive/` | Legacy hand-built sites kept for documentary reference (e.g. the first Vytina build) | **Never built, never deployed.** Not imported, not symlinked, not copied into `template/` |

Rules for any new venue:

1. **Fresh scrapes → `_research/<venue-slug>-*/`**, never into `site-pipeline/` and never into the repo.
2. **OCR drafts, palette candidates, contact sheets → `_research/`** until a human confirms them. Only confirmed numbers carry into `venues/<slug>.json` or `venues/<slug>/taxonomy.skos.json`.
3. **Old site versions go to `_archive/`**, not next to the pipeline. `_archive/` may contain its own `dist/`, `node_modules/`, or stale `package-lock.json` — none of it is built by `run.mjs`.
4. **Copy, do not import.** If a value from `_research/` is needed at build time, it must be materialised into `venues/<slug>/` and reviewed, because `_research/` is gitignored and will not exist in a fresh clone or on Cloudflare Pages.
5. **Repo boundary is `site-pipeline/` only.** `.gitignore` above excludes `_research/` and `_archive/` even though they are siblings — that is defensive in case a root repo is ever created.

### Wireframe gate

- No build before an approved wireframe: `venues/<slug>/wireframe-approved.json` with `approved_at`, `approved_by`, `wireframe_hash`.
- A change to the wireframe invalidates a prior approval (hash mismatch → exit 5).

## Business & Directory Rules

The pipeline is no longer a single-site generator. It produces entries in a **nationwide experience directory** (food, yachting, activities). Every rule below is a contract that `scaffold.mjs`, `template/`, and `audit.mjs` must implement together.

### URL hierarchy

Every venue lives at three path segments:

```
/<prefecture>/<destination>/<venue-slug>/
```

| Segment | Source field | Example | Rule |
|---|---|---|---|
| prefecture | `prefecture` | `arkadia` | lowercase ASCII slug |
| destination | `destination` | `vytina` | lowercase ASCII slug |
| venue | `slug` | `taverna-pantelis` | lowercase ASCII slug |

Old flat URLs (e.g. `/pantelis/*`) are 301-redirected through Cloudflare Pages `_redirects`. A new venue must not introduce a flat URL.

### Category is data, never a URL segment

`category` (`food | yachting | activities`) selects the hero/details block. It **never** appears in the path. A venue can change category without a redirect; a venue can never gain a new last path segment because of a category.

### Verified badge — two states

Every venue runs in exactly one of two states, driven by `verified: boolean`.

**State A — `verified: false` (default, unclaimed directory listing).**

- Internal nav (menu, story, contact) is hidden.
- Only the global directory breadcrumb (`← Επιστροφή στον οδηγό {prefectureLabel}`) stays.
- Menu shows overview `price.range` and up to 5 signature dishes **without prices**.
- A sticky bottom-right CTA `Επόμενη στάση: {next_place.name} →` is rendered, pointing to another `verified: true` venue in the same prefecture when one exists; otherwise another `verified: false` venue.
- A subtle footer link `«Είστε ο ιδιοκτήτης; Επιβεβαιώστε την καταχώρηση»` links to `directory.claim_url`.
- Zero automatic re-scrape. The listing is a snapshot at `refresh_policy.last_scraped_at`. Refresh is manual only.

**State B — `verified: true` (subscriber / official partner).**

- A discreet badge next to the title: `✓ Επιβεβαιωμένο από τον ιδιοκτήτη`, styled with `--c-sign` and `--radius-sm`. Never a social-media blue checkmark.
- Full internal navigation is enabled (menu, philosophy, contact).
- The `Επόμενη στάση →` CTA is **removed** so the URL can be safely used in Instagram bio / Google Business without leaking traffic to competitors.
- Full menu with dish prices when `price.publishDishPrices === true`.
- `refresh_policy.policy` may be `auto_monthly` or `auto_quarterly`. A `verified: false` venue may never set a non-manual policy.
- `verified_meta` is required: `verified_at`, `method`, `verified_by`, `evidence`.

### Claim flow (manual, no backend)

Until a real authentication backend exists, claiming is manual:

1. Owner clicks `directory.claim_url` (mailto: or contact form).
2. We call them (or are called), and confirm ownership against the phone number on their Google Business profile.
3. A commit flips `verified: true` and fills `verified_meta` with method `phone_callback` and evidence (who, when, what was checked).

No Workers, no D1, no email/SMS automation yet. When that changes, a new subsection is added here, not a hidden workaround in `scaffold.mjs`.

### Reviews and GDPR

- **Aggregate** (rating, count, source, `write_review_url`) is always shown. `fetched_at` is mandatory; the audit's staleness threshold is **180 days** (W-002), aligned with the winter/summer era switch, not the 30-day marketing default.
- **Quotes** render only when `quotes[].consent === true`. Attribution is `"Google review"` or `"Ένας επισκέπτης"` — **never** a person's name or initials. Max 120 characters. Rule A-033 fails the build otherwise.
- When no quote has `consent: true`, fall back gracefully to the Aggregate bar alone. The demo Pantelis listing ships with `quotes: []`.
- Photos shown alongside a quote must carry their own licence; a quote and a guest photo are two separate consent objects.

### Refresh lifecycle

A venue's scrape cost is bounded by its state:

| State | `refresh_policy.policy` | Automatic refresh |
|---|---|---|
| `verified: false` | `manual` | **Never** — the listing is a static snapshot. Zero maintenance cost. |
| `verified: true` | `auto_monthly` \| `auto_quarterly` | Yes, within `next_refresh_at` |

This is a business rule, not a performance optimization. Unclaimed venues are snapshots; the owner pays for freshness by claiming.

### Editorial guides

- Guides are **cross-destination, per prefecture**: `/arkadia/guides/<slug>`.
- Guides are written by us only. No owner-edited guides.
- `guide.schema.json` (future) owns `featured_venues[]` — an array of venue slugs — so the guide↔venue link is bidirectional at build time, never hand-maintained.
- Guide content and venue content do not share a schema. A guide references venues; a venue does not embed guide prose.

### Directory index pages

Three static index levels, all generated by `template/`:

| Path | Content |
|---|---|
| `/` | Prefecture list |
| `/[prefecture]/` | All destinations + venues in the prefecture |
| `/[prefecture]/[destination]/` | All venues in the destination |

An index page is never a hand-written page. It is generated from the same `venues/` data that scaffolds the per-venue sites; otherwise it drifts.

### What this section does **not** authorize

- It does not authorize a CMS, a database, or a Workers backend. Those are Phase F work.
- It does not authorize changing `template/` before a venue's `verified` state and `reviews` block are exercised in a build.
- It does not authorize a schema field without a consumer in `scaffold.mjs`, `template/`, or `audit.mjs`.

## Work Guidance

### Adding a venue

1. Resolve the venue from Google Business: `node scripts/resolve.mjs "<name>"` → writes `venues/<slug>.json`.
2. Fill the owner questionnaire (form-server) or edit `<slug>.answers.json` directly.
3. Research: competitor set + avatar (`research-venue-competitors` skill).
4. Design: measured palette + tokens + microcopy (`hospitality-site-design` skill).
5. Scaffold + audit: `node scripts/run.mjs <slug>`. Expect exit 0 before preview.
6. Preview via tunnel or local port; hand the URL and the report card to the owner.

### Changing the template

- Read `template/scripts/audit.mjs` first; every new page rule must be auditable or it will regress silently.
- Runbook rules live in `/a0/usr/skills/scaffold-venue-site/references/runbook.md` (R-001…R-020). New failure modes get a new numbered rule, not a comment.
- Rebuild at least one passing venue after any template change and compare the HTML surface, not just the exit code.

### Changing the schema

- `venue.schema.json` is the upstream contract. Add a field, then wire it through `scaffold.mjs`, then through `template/`, then through `audit.mjs`, in that order.
- A schema field with no consumer is a latent bug; either wire it or leave it out.

## Verification

Run the pipeline end to end on at least one venue before claiming a change is done:

```bash
node scripts/run.mjs paradosiaki-taverna-pantelis   # expected exit 0
node scripts/run.mjs <a-blocked-venue>              # expected exit 3
```

Additional checks:

- `node template/scripts/check-i18n.mjs` — no missing keys.
- `node template/scripts/audit.mjs` — 0 fail; the 1 known warn must be named, not silenced.
- Identity leak: `node scripts/lib/leak-guard.mjs <slug>` — no other venue's phone/name appears in the built HTML.
- Byte-level verification when a mismatch is suspected between rendered text and source: inspect the built HTML bytes, not the browser extractor (see runbook R-018).
- Never claim success from a timeout, a partial log, or a still-running command.

## Child DOX Index

No child DOX files. The pipeline is a leaf: it owns no subtree beyond its own scripts, template, schema, and venue data.

Related skills (outside this DOX tree):

- `research-venue-competitors` — avatar + competitor set upstream of any venue.
- `hospitality-site-design` — palette, typography, layout rules.
- `scaffold-venue-site` — the pipeline runbook and per-venue scaffolding procedure.
