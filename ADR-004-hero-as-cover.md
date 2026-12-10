# ADR-004 — Hero as Magazine Cover (Color Block + Portrait Cover Card)

> **Status:** Accepted (2026-12-10) — **documentation only**. No layout code ships under this ADR yet; implementation begins on the owner's explicit GO.
> **Amends:** ADR-002 §1 (Home = one issue cover) and ADR-003 (visual brand) — it changes the **form** of the home hero, not the issue model and not the palette system.
> **Does not supersede:** ADR-002 (Issue > Guide > Spot), ADR-003 (Alabaster/Linen/Aubergine Ink, Literata + Inter, no faux bold), brand voice (Andro.gr + Kinfolk, anti-Wikipedia).

---

## Context

The owner's direction, restated in his own words over 2026-12-09/10:

1. The top of the home page must read as a **magazine cover**, not a photo banner: *«αν δεν καταλάβεις ότι έχει το εξώφυλλο ως περιοδικό δεν κάνουμε κάτι»*.
2. Only the **background colour** may change from issue to issue; **the schema and layout stay stable**.
3. The **editorial Σημείωμα Τεύχους stays a full portrait**, not a cropped banner.
4. The hero must stop the readability problem of text sitting on photographs.

### Measured problem with the current hero

| Metric | Current (ADR-003 live `46bf5d3e`) |
|---|---|
| Form | **Full-bleed photograph**, `sepia-[.12] contrast-[1.05]`, `object-bottom` |
| Text | Title over the photo |
| Slot width (desktop) | `container-editorial` = 72rem = **1152px**, minus 2rem padding → **1088px** |
| Pixels needed at DPR 2 | **2176px** |
| Portrait master available | `mainalo-winter-window.png` **864 × 1152** |
| Result | **0.79× — the photograph is upscaled and soft on desktop** |

This is arithmetic, not taste: a portrait master cannot fill a full-bleed desktop hero at 2×.

### Reference: the form that solves it (measured, `apartamentomagazine.com`, 2026-12-10)

DOM pulled live via the browser (curl is blocked by Cloudflare, HTTP 403).

```html
<h2><em>Apartamento</em> magazine issue #38</h2>
<figure class="image-block">  <img src="…COVER-MOCKUP-3D….png" alt="…COVER-MOCKUP"> </figure>
<p>Featuring: Dozie Kanu, Constance Debré, … Muller Van Severen.</p>
<a href="/product/apartamento-magazine-issue-38/" class="btn">OUT NOW</a>
```

| Measurement | Value |
|---|---|
| Colour band (`section.membership-section`) | **1425 × 585**, full width, `rgb(255,238,66)` |
| Active cover figure (desktop) | **585 × 585 = 41%** of the band width |
| Cover file | 1080 × 1080 **square** — a 3D mockup where the magazine stands **upright inside a square frame** |
| Body background | `rgb(255,255,255)` — the colour lives in the section, not the body |
| `figure.d-md-none` | the portrait cover is **hidden at ≥768px**; desktop uses a different figure |

**Semantics:** the hero does not show a photograph. It presents a **magazine issue as an object**, with issue number, contents («Featuring: …») and a single gate (`OUT NOW`).

### Why this form fixes the resolution problem

| Slot | CSS width | Needs 2× | We have 864 |
|---|---|---|---|
| Full-bleed hero (current) | 1088 | 2176 | **0.79× ❌** |
| Cover card at 41% | ~446 | ~892 | **0.97× ✅** |

A cover card at ~41% of the content width makes the 864px master **effectively 1:1 at 2×**. The portrait 3:4 → 4:5 crop loses **6%**, not 53%.

---

## Decision

### D1 — The home hero is a two-column cover: colour field + portrait cover card

- **Left column:** issue number (`ΤΕΥΧΟΣ 01`), the brand question «Πού πάμε;» (per locked rule), region name, a short contents block, and **one** CTA.
- **Right column:** the **cover card** — a portrait 4:5 block carrying the issue photograph.
- **Colour field:** fills the hero band behind both columns; it is a **per-issue token**, never a per-page hardcode.
- **Mobile:** the two columns stack; the cover card comes **first** (the object is the message).

### D2 — Only the colour changes per issue; the schema does not

- One token: `--issue-accent`, set via `[data-issue="NN"]` on the page root.
- Every issue reuses the **same** components, spacing, and type scale. Publishing Issue 02 means **one colour value**, not a new layout.
- The accent lives **only** in the hero band and in the issue's own atmosphere surfaces. It does **not** enter the guide body, the Colophon, the TopBar, or the Footer (Brand surfaces stay Alabaster/Linen per ADR-003).

### D3 — The cover card must carry cover typography, not only a photograph

This is the point that makes or breaks the semantic. A photograph inside a coloured box reads as *«a photo, coloured»*. To read as *«a cover»*, the card must show, **printed on the image**:

- the `nastaz guide` wordmark (masthead, top),
- `ΤΕΥΧΟΣ 01` (issue number),
- the region name (`ΟΡΕΙΝΗ ΑΡΚΑΔΙΑ`),
- optionally a one-line cover line.

Masthead and issue number sit in **Alabaster `#F7F5F0` over a bottom gradient** (locked rule: never black text on a hero photograph). The region name follows ADR-003 sentence-case/title rules; the cover keeps caps as the editorial signature.

### D4 — Σημείωμα Τεύχους is a full portrait, not a banner

The editorial note page renders the portrait master **whole** (3:4 or 4:5, `object-fit: contain`-like intent, no `object-bottom` crop). The cover card may crop to 4:5; the note may not.

### D5 — The CTA is a reading gate, not a shop gate

| | Apartamento | Nastaz Guide |
|---|---|---|
| CTA | `OUT NOW` | «Άνοιξε το τεύχος» |
| Target | `/product/apartamento-magazine-issue-38/` (shop) | `/issues/01/` (reading) |

The structure is borrowed; the commercial semantics are **explicitly rejected**. No cart, no price, no `product` route on the magazine.

### D6 — Contrast is a gate, not an opinion

The issue accent must be measured against the ink that sits on it. The Apartamento yellow works because its text is **black**; `--brand-ink #3B0A45` on yellow may fail AA. No accent enters `tokens.css` before a computed contrast check passes AA for body text and AAA for the cover masthead.

---

## Consequences

**Positive**

- Desktop hero becomes sharp (0.97× at 2×) instead of soft (0.79×).
- Text never sits on a photograph → the readability problem is removed structurally, not with gradients.
- The home reads as a **publication**, satisfying the owner's semantic requirement.
- Per-issue differentiation costs **one token**, so Issue 02 is cheap.

**Costs / risks**

- This is a **new layout**, not a colour tweak: `src/pages/index.astro` hero is rewritten; the `sepia` / `object-bottom` treatment is retired for the home hero.
- Two surfaces now show a portrait master (cover card + Σημείωμα). They must **not** show it twice in one scroll — the rail `(01-00)` currently uses `hero_mainalo`; which image occupies which slot is an open decision.
- Cover typography on the image needs a real **cover asset** (or a CSS overlay). If it is a CSS overlay, the masthead must remain legible over any photograph — it needs a gradient floor, not luck.
- The `d-md-none` trap: Apartamento serves **different figures** at mobile and desktop. If we imitate that, we need `<picture>` with two `getImage()` calls, not `<Image>` — extra weight, real work.

**Explicitly out of scope**

- No change to Issue, Guide, Spot, Print, Colophon, TopBar, Footer.
- No change to the ADR-003 palette (Alabaster, Linen, Aubergine Ink) — the accent is **additive**.
- No shop, no cart, no price.
- No code until owner GO.

---

## Open decisions (must be answered before implementation)

| # | Question |
|---|---|
| 1 | Cover card width: **41%** (Apartamento parity) or **~40%** (exact 1:1 at 2×)? |
| 2 | Cover asset: **pre-rendered cover image** (typography baked in) or **CSS overlay** on the master photograph? |
| 3 | Which slot keeps `hero_mainalo` — the rail `(01-00)` or the new cover card? |
| 4 | Issue 01 accent hex, measured and contrast-checked against `#181818` and `#3B0A45`. |
| 5 | Does the Σημείωμα full-portrait rule extend to every guide hero, or stay exclusive to the note? |

---

## References

- `ADR-002-issue-model.md` — Issue > Guide > Spot (unchanged)
- `ADR-003-brand-outlook.md` — palette + typography (unchanged)
- `apartamentomagazine.com` live DOM, measured 2026-12-10 (screenshots: `nastaz-guide-magazine/_research/apartamento/hero-band-1440.png`)
- Errata to record: an earlier vision-model reading described the Apartamento hero as *«photo right, text left»* and was mistaken for a photograph; the DOM shows a **cover mockup object**. Layout descriptions from a vision model are not evidence of semantics.
