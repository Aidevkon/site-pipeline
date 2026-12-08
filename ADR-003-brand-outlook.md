# ADR-003 — Brand Outlook: Gallery Canvas + Aubergine Ink

> **Status:** Accepted (2026-12-08) — pilot on `/guides/03-vytina/`, preview URL before production.
> **Supersedes:** the visual stack in `nastaz-guide-brand.md` (Warm Parchment, Lora, Sofia Sans Extra Condensed, terracotta).
> **Keeps:** brand voice (Andro.gr + Kinfolk, anti-Wikipedia rules) and ADR-002 structure (Issue > Guide > Spot).

---

## Context

The owner likes the voice but not the UI ("παλιομοδίτικο"). Measured baseline of `03-vytina` (2026-12-07, `nastaz-guide-magazine/_screenshots/adr003-baseline-vytina.json` + `adr003-before-vytina-{1440,390}.jpg`):

| Metric | Before |
|---|---|
| Title | 112px Sofia Sans Extra Condensed, 800, UPPERCASE |
| Body | Inter 16/25.6, `#070606`, 686px column, 72 cpl |
| Paragraph gaps | 59–269px |
| ALL-CAPS elements | 36 |
| Middle-dot meta « · » | 11 |
| Time markers / pull quotes | terracotta `#B23117` |
| Surface | `#EAE4D7` (DOX said `#E5DFD1` — drift) |

The Anthropic `frontend-design` skill lists cream + serif + terracotta, ALL-CAPS eyebrows and «A · B · C» meta as AI-design tells. Our page hit all of them.

**Font finding:** Google Fonts serves **no Greek subset for Lora** (nor Newsreader). Every Greek heading in "Lora" has been rendering in a device fallback. Literata and Inter ship `greek` + `greek-ext`.

**Benchmark:** Cereal (`readcereal.com/articles/patagonia`, `/agnes-martin`): surface `#F7F6EF`, ink `#363531`, serif body 13/20 in a 495px column, paragraph gap = one line, images ~1.2× the column, credits as 11px sans margin notes with «Label:» (no caps), rail 6 cols of 4:5 cards with code + title only. Method borrowed; **no Cereal imagery is used anywhere** (copyrighted).

## Decision

### 1. Palette

| Token | Hex | Role | Contrast on `--bg-primary` |
|---|---|---|---|
| `--bg-primary` | `#F7F5F0` | Warm Alabaster — page | — |
| `--bg-surface` | `#EFECE6` | Soft Linen — recipe, notes, cards | — |
| `--text-ink` | `#363531` | body prose | 11.27:1 |
| `--ink-heading` | `#181818` | headings, pull quotes | 16.30:1 |
| `--brand-ink` | `#3B0A45` | Deep Aubergine Ink — logo, favicon, margin timestamps, focus/active | 14.65:1 |
| `--issue-accent` | per `[data-issue]` | issue cover, issue number, rail | 01 Fir Green `#3B4D3B` 8.34:1 · 02 Deep Navy `#1B365D` 11.13:1 |

Rules: brand ink and issue accent **never on the same element**. Brand ink stays rare. Terracotta is retired from the magazine.

### 2. Typography

- **Literata** — titles (sentence case, 36–44px) and body prose (16–17px / 1.65, `--text-ink`).
- **Inter** — UI, metadata, sidebar only. Labels in lower case with a colon (`Ώρα:`, `Κείμενο:`).
- **Removed:** Lora, Sofia Sans Extra Condensed.
- **Zero ALL-CAPS eyebrows.** Middle dot only inside real meta, never as decoration.
- **Pull quotes:** Literata italic, `--ink-heading`. Not accent-coloured.

### 3. Rhythm

- Text column `36rem` (~580px), centred.
- Paragraph gap = one line (~1.65em). Large space only between chapters.
- `time_and_place`: desktop = left margin note in `--brand-ink`; mobile = one quiet line above the chapter heading.

### 4. Logo & favicon (dual asset)

| Asset | Use | Source |
|---|---|---|
| `public/favicon.svg` | tabs 16/32px | cream «n», one drip, on aubergine circle |
| `LogoIcon.astro` | 180px+ (colophon, about, covers) | aubergine «n», two drips + highlight strokes on alabaster |

SVGs must use `xmlns="http://www.w3.org/2000/svg"` — `http://w3.org` renders nothing. Masters: `/a0/usr/workdir/_research/nastaz_logo/n-v3/`.

**Open:** optical centre sits low (LogoIcon +28.5px, favicon +47px in 512px) because of the drips. Acceptable for the pilot. Revisit at 16px, where the drip blurs into a smudge.

### 5. Rail & home

Unchanged from ADR-002: home = one issue cover. The rail lives on the issue page: `aspect-ratio: 4/5` cards, code + title only, e.g. `(01-03) Βυτίνα`.

## Kinfolk patterns (benchmark 2026-12-07, status tracked here)

Source: Kinfolk home + «Taking Play Seriously» (1,586 words). Raw files: `/a0/usr/workdir/_research/kinfolk/`. «Home Tour: Alekos Fassianos» was paywalled (156 words).

| # | Pattern | Status | Note |
|---|---|---|---|
| K1 | **Dek** — one line under every guide title | 🟡 partial | `leadHook` renders over the hero; restyle as quiet Literata italic |
| K2 | **Italic opening phrase** (in medias res) | ❌ open | Replaces the `.drop-cap` (drop cap is an AI tell). Render-level `<em>`, no prose edits by regex |
| K3 | **Credits** «Κείμενο: / Φωτογραφίες:» at article start | ❌ open — **priority** | Byline must be honest (AI-assisted), e.g. «Κείμενο: Σύνταξη Nastaz Guide» — owner decision. Wikimedia CC-BY-SA photos **require** attribution. Rendered as Inter margin notes |
| K4 | **CTA as text link** («Άνοιξε το τεύχος» like «Buy \| Read») | ❌ open | Home cover CTA is still a filled button |
| K5 | **Q&A with a producer** (cheesemaker, beekeeper) for `human_moment` | ⏸ blocked | Only from a real interview. Never invented |
| K6 | **«Αξίζει να ξαναδιαβάσεις»** rail of past issues | ⏸ deferred | Needs Issue 02 |

**Do not copy:** triple links per card, images without alt, hamburger hiding all nav, paywall.

**Superseded in the original notes:** «we keep Warm Parchment `#E5DFD1`» → now Alabaster `#F7F5F0` (this ADR). «Serif caps titles» → sentence-case Literata (this ADR).

**Conflict with ADR-002:** Kinfolk places article rails under the home cover. ADR-002 says home = one cover. Option on the table: a single «Μέσα στο τεύχος» rail of **guides only** (never venues). Requires an explicit owner decision recorded as an ADR-002 amendment.

## Rollout

1. Tokens + fonts + favicon + `03-vytina` → `wrangler versions upload` (preview URL, production untouched).
2. Owner reviews before/after → promote.
3. Remaining guides, issue page, colophon.
4. **Venue microsites (later phase):** `site-pipeline` still uses Parchment `#E5DFD1` surface and the terracotta «SPOTTED BY NASTAZ GUIDE» badge (`hospitality-site-design` rule). Sync to ADR-003 tokens in a separate phase. Until then the network is visually split on purpose.

## Consequences

- One Greek-capable serif = identical rendering across devices.
- Global tokens affect every page, so preview first is mandatory.
- `nastaz-guide-brand.md` and the `hospitality-site-design` parent-surface rule must be updated when microsites sync.

## Decisions 2026-12-08 (owner-approved)

1. **K3 credits:** top of every guide shows `Κείμενο: Σύνταξη Nastaz Guide` and `Φωτογραφία: <author>, <license>` (both linked). No AI label under the title. AI-assisted disclosure lives on `/colophon/#pos-grafoume`.
   - Source of truth: `nastaz-guide-magazine/src/data/photo-credits.json`, verified against Wikimedia Commons (sha1 or visual match). Never fill an author by guess; no author → no photo line.
   - 6/7 verified. `geuseis_mainalou.jpg` = NOT FOUND → must be replaced or sourced before guide 06 publishes.
2. **K2 opening:** italic first sentence (`<em>`, render-only split at first `. ; ! …`). Drop-cap removed. Writer text never altered.
3. **ADR-002 amendment — home rail:** below the single issue cover, one rail «Μέσα στο Τεύχος NN» with **guides/villages only**, 4:5 cards, code `(NN-OO) Name`. **Never individual venues.** All other ADR-002 rules stand.
4. **K1 dek:** `leadHook` as one italic Literata line under the title.
5. **K4 CTA:** «Άνοιξε το τεύχος →» as underlined text link; filled terracotta round arrow and «NO. 01» badge removed.
