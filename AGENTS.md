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
