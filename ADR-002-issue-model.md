# ADR-002 — The Issue Model: a dedication, not a journey

> **Status:** Accepted.
> **Supersedes:** portions of `STRATEGY.md` §1 (directory-first) and §8 ("not a magazine").
> **Companion:** `ADR-001-frame-skin.md` (the venue shell).

---

## Context

Up to `811848e`, the Tinekanes Guide pipeline produced a **venue-first directory**: `/` listed handpicked venues, and guides were a minor discovery surface. That model was correct while there were only two venues.

By `2026-12-04`, three facts had become clear:

1. **A directory is not a product; a story is.** A visitor to "Ορεινή Αρκαδία" wants an editor's recommendation, not a filter.
2. **The venue microsites are the monetization, not the discovery.** No visitor arrives looking for "a taverna". They arrive looking for "where to eat in Vytina".
3. **The unit of editorial work is a region, not a trip.** A trip is personal. A region is shared.

Therefore the primary entity of the product must change from **venue** to **issue** (an editorial dedication to a region). Venues remain, but their role changes: from listing to **footnote** — the site behind a spot, not the site you visit.

---

## Decision

**The Issue is the primary entity. The Region is the Issue's subject. The Guide is the Issue's chapter. The Spot is the Guide's reference. The Venue (microsite) is the Spot's footnote.**

```
ISSUE 01: Ορεινή Αρκαδία                    (the dedication)
  ├── GUIDE: Δημητσάνα                       (a chapter)
  ├── GUIDE: Στεμνίτσα                       (a chapter)
  ├── GUIDE: Βυτίνα                          (a chapter)
  │       ├── SPOT: Η Παλιά Βυτίνα      →     VENUE microsite  (a footnote)
  │       ├── SPOT: Ταβέρνα Παντελής    →     VENUE microsite  (a footnote)
  │       └── SPOT: Μονή Αιμυαλών      →     (pending — no microsite yet)
  ├── GUIDE: Λαγκάδια                        (a chapter)
  ├── GUIDE: Μαίναλο Trail                   (a chapter)
  └── ESSAY: Γεύσεις Μαινάλου                 (the pull-quote)
```

### Characteristics

| # | The Issue is… | What it means |
|---|---|---|
| **1** | **A region dedication** | One Issue = one place. Issue 01 = Ορεινή Αρκαδία. Issue 02 = e.g. Μάνη. Never "Σαββατοκύριακο στη Βυτίνα". |
| **2** | **A self-contained editorial** | The Issue is fully readable without any venue microsite. A visitor who never clicks a spot still gets value. |
| **3** | **Multi-chapter** | 5+ guides + essays + maps. The issue is not one page. |
| **4** | **Spatially bounded** | Villages, trails, food, history of the region — all in one Issue. Nothing is out of scope if it belongs to the region. |
| **5** | **Temporally versioned** | Issue 01 ships now. Issue 02 is a year's work. The product is an archive, not a feed. |
| **6** | **Venue-optional** | A spot may have a microsite or not. When the venue claims, the spot links. When it doesn't, the spot is text. |
| **7** | **Discoverable as itself** | `/` = Issue 01. `/issues/01/` = same content. The Issue has a URL, a hero, a cover, a spine. |

### The Venue's role changes

Before ADR-002, a venue's page was the destination. After ADR-002:

- A venue page is **a footnote** — the site that a spot links to.
- The visitor arrives at the venue page **because they read the issue**.
- The venue page therefore **inherits the issue's editorial trust** but keeps its skin (ADR-001).
- The venue may never be visited at all if the reader doesn't click the spot.

---

## The publishing flow

```
| Phase | Duration | Who acts | What happens |
|---|---|---|---|
| 01. Write | weeks | Editor | Five guides, one essay, photos. No venue sites yet. |
| 02. Publish | days | Deploy | Issue 01 is live. All spots are text (no links). |  
| 03. Attach | days per venue | Pipeline | Venue microsite built via `site-pipeline`. Spot gets `venueSlug`. |
| 04. Next | restart | Editor | Issue 02 begins. Process repeats. |
```

**Crucially:** a spot can exist without a venue microsite. This means Phase 02 can ship without waiting for any owner to claim.

---

## The product ladder

Each Issue is built on the Issue model. The **ladder** describes what can be added on top, per level:

| Level | Adds | Requires |
|---|---|---|
| **L1** | Issue 01, 5 guides, 1 essay | Editorial work |
| **L2** | `+ Save` button (`localStorage`) | L1 |
| **L3** | `+ /saved/` list, `+ /issues/` archive | L2 |
| **L4** | `+ Folder organization` ("Καλοκαίρι 2026"), `+ Bottom nav` | L3 |
| **L5** | `+ Auth, + Shared trip links` (Cloudflare D1) | L4 |

**Land at L2. Never pretend to be at L4.** The wireframe the owner saw (`Τα Ταξίδια μου` with folders) is **L4**. The path from here is L1 → L2 → L3 → L4.

---

## Consequences

### Positive

- **The product is defensible even before any venue is claimed.** Editorial is scarce; venue microsites are not. Issue 01 has value on day one.
- **The SEO model is clear.** One Issue = one page targeting `"Ορεινή Αρκαδία"`. Each guide targets `"Βυτίνα"`, `"Δημητσάνα"`, etc. Each spot targets `"Ταβέρνα Παντελής"`.
- **The pitch to a venue owner is stronger.** We don't say \"we listed you\". We say \"we wrote about your region, and your taverna is a footnote\".
- **The user can start before the venues claim.** Phase 02 precedes Phase 03.

### Negative

- **Editorial work is the bottleneck.** Five guides takes weeks, not hours. A directory can grow by volume; an Issue cannot.
- **The product looks like a magazine.** That's a feature but it costs that we cannot ship \"quickly\".
- **Venue claims are no longer the primary KPI.** The primary KPI becomes \"did the issue get read?\"
- **The Frame+Skin split (ADR-001) still governs venue pages** — but they no longer anchor the product.

### Neutral

- **The `site-pipeline` still exists** as a **venue page factory**. Its role is now Phase 03 (attach). It does not need to change, but its output is a footnote, not a destination.
- **The `directory-site` from 811848e** is superseded. Its `index.astro` becomes `/issues/01/` and its `/arkadia/vytina/` becomes `/guides/vytina/`. The route structure migrates, content stays.

---

## Alternatives considered

| Alternative | Rejected because |
|---|---|
| **Directory-first (pre-ADR)** | Not defensible before scale; genre already crowded (TripAdvisor, Google). |
| **Trip-first (editor's journey)** | Not shareable as a product. A trip is personal; a region is shared. |
| **Magazine-only (no venue pages)** | Loses the business model. The venue microsite is the monetization; removing it makes the magazine unmonetizable. |
| **Two sites (magazine + directory)** | Fragments attention. Combined, they tell one story. |

---

## Checklist to prove the model holds

- [ ] `src/content/issues/01-orini-arkadia.md` exists with `number: 1`, `region: "Ορεινή Αρκαδία"`, `hero`, `subtitle`
- [ ] `src/content/guides/` contains 5+ entries, all with `issue: "01-orini-arkadia"`
- [ ] `/` renders Issue 01 cover + chapter list
- [ ] `/issues/01/` renders the same content with stable URL
- [ ] `/guides/[slug]/` renders each chapter with `spots[]` and `venueSlug?: string`
- [ ] A spot with `venueSlug` links to the external `site-pipeline` microsite (not a local page)
- [ ] A spot without `venueSlug` renders as text (no broken link, no empty CTA)
- [ ] `ADR-001` is unchanged; venue pages keep their Frame + Skin

---

## Open questions (deferred)

1. **What if a venue claims but the issue is not yet published?** Keep it unlinked until the issue ships. The issue is what justifies the venue.
2. **Does every Issue need a hero image?** Yes. The cover is the argument.
3. **Who writes the editorial?** Editor-only at MVP. Community editors are deferred to ADR-003 if ever considered.

---

*This ADR is append-only. A future change is ADR-003, never an edit to this file.*
