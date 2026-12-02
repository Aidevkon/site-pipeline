# Progress

Source of truth for where the pipeline work stands. Update at every milestone.

## Current phase

**Phase 3 — wireframe gate + flow.md.** Not started.

## Done

| Phase | Outcome |
|---|---|
| 0 | Research — Vytina + Pantelis avatars, competitor sets, seasonality split |
| 1 | Design — measured palettes, tokens, bilingual microcopy (53 keys each) |
| 2 | Pipeline — 2 venues passing 36 pass / 0 fail / 1 warn |
| 2b | Repo bootstrap — AGENTS.md (109 lines), .gitignore (49 lines), git init, private baseline commit `4536603` (68 files, 3.0 MB) |

## Next (in order)

1. **Wireframe gate:** `venues/<slug>/wireframe-approved.json` + `exit 5` in `readiness.mjs`. No build before a wireframe is approved.
2. **flow.md per venue:** Mermaid sitemap + booking flow (~20 lines), rendered in markdown.
3. **GitHub push:** private repo now; public only after a manual PII audit + split of `venues/*.json` if needed.
4. **Cloudflare Pages deploy:** replaces the 403-prone quick tunnel with a permanent URL.

## Open questions

- **Repo visibility:** stays private until the pipeline is functional. Going public requires:
  - PII audit of `venues/*.json` (phone, email, place_id are business contact data).
  - Decision: split venue data into a private submodule, or scrub contacts before publish.
- **Pantelis — hero dishes:** 3 proposed (Κόκκορας, Γιουβετσάκι, Μπιφτέκια). Owner has not confirmed.
- **Pantelis — menu prices:** unknown. `price_range` is published (€15–25); per-dish prices are not.

## Last session

**2026-12-03 02:14 EET** — wrote `PROGRESS.md`, committed private baseline `4536603`.
Next action: wireframe gate.

## Friction log (per promptinclude rule)

| Friction | Cost | Proposed fix |
|---|---|---|
| Cloudflare quick tunnels 403 after 4+ creations | 15+ min per preview cycle | Cloudflare Pages once repo is on GitHub |
| `astro: not found` after every scaffold (node_modules wiped) | ~30 s per run | Cache `node_modules` in `out/<slug>/` across scaffolds |
| Beatanalytics Apify actor ignores `photoCategories` | cannot isolate menu photos | Accept — menu photo does not exist (verified 744 + 21 photos + OCR) |
| Browser extractor escapes `+` and `-` in content | false-positive bugs (R-018) | Verify against `dist/*.html` bytes, not browser output |
