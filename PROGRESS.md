# Progress

Source of truth for where the pipeline work stands. Update at every milestone.

## Current phase

**Phase 5 — Cloudflare Pages deploy.** GitHub repo is live (private). Needs Cloudflare Pages project linked to the repo.

## Done

| Phase | Outcome |
|---|---|
| 0 | Research — Vytina + Pantelis avatars, competitor sets, seasonality split |
| 1 | Design — measured palettes, tokens, bilingual microcopy (53 keys each) |
| 2 | Pipeline — 2 venues passing 36 pass / 0 fail / 1 warn |
| 2b | Repo bootstrap — AGENTS.md, .gitignore, git init, private baseline `4536603` (68 files, 3.0 MB) |
| 3 | **Wireframe gate live** — `exit 5` in `readiness.mjs` + SHA-256 fingerprint; editing the wireframe invalidates the approval (proven: approve→0, edit→5, re-approve→0). `flow.md` (Mermaid sitemap + booking path) written for both venues. `wireframes.md` written for Pantelis (full 9-section spec). |
| 4 | **GitHub push live** — private repo at `https://github.com/Aidevkon/site-pipeline`, branch `master`, commits `4536603`, `a78d8e1`, `eea4453`. Auth via `gh` device flow (plus `gh auth setup-git` to wire git credential helper — not automatic). |
| 4b | **Template import-order fix** (`4d3ebb2`) — Astro/esbuild rejects imports that appear after code; the R-020 dish-glob block had pushed `import Layout/Header/Footer` below `const` statements. Fixed by moving all imports above the glob. Pantelis rebuild passes 37/0/1. |",

## Next (in order)

1. **Cloudflare Pages deploy:** replaces the 403-prone quick tunnel with a permanent URL. Needs: Cloudflare API token + Account ID, or GitHub integration in the Cloudflare dashboard.
2. **Vytina wireframe approval:** the Vytina venue has a wireframe but no `wireframe-approved.json` yet. Needs `--approve-wireframe` before its next build.
3. **Repo visibility:** stays private until the pipeline is functional; going public only after a manual PII audit + split of `venues/*.json` if needed.",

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
