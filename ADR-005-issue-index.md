# ADR-005 — The Village Index: curation beside the narrative

> **Status:** **ACCEPTED** (2026-12-12, owner decision, choice A) — this document replaces the earlier *PROPOSED* draft «The Issue Index: one typographic list at the foot of the issue». That shape is **withdrawn**, not amended.
> **Amends:** ADR-002 §`Forbidden patterns` — the blanket ban on naming businesses inside the magazine. It permits **one** index surface, in **one** form, described below.
> **Does not supersede:** ADR-002 (Issue > Guide > Spot), ADR-003 (Alabaster/Linen, Literata + Inter, no faux bold), ADR-004 (home hero as cover), the brand voice (Andro.gr + Kinfolk, anti-Wikipedia, no promotional CTA), R-029 (no directory routes).

---

## Context

The owner named the distinction that the earlier draft got wrong:

> *«Το άρθρο είναι η αφήγηση (επιλεγμένες στιγμές μιας διαδρομής), ενώ το Ευρετήριο είναι η επιμέλεια της περιοχής (όλα όσα αξίζουν σε αυτό το χωριό, ακόμα κι αν δεν χώρεσαν στη ροή του κειμένου).»*

If that is true, the index is **not derived from the guides** and is **not attached to an issue**. It is a second, independent document about the same place. That changes the object, the route and the maintenance obligation. The earlier draft assumed the opposite: it treated the index as a list of *the issue's stops*, which made it a glossary of the chapters.

---

## Decision

**The magazine carries exactly one index surface: `/evretirio/`, organised by village.**

It is editorial curation, not a directory: one typographic line per entry, one link out, no inventory. A chapter is one narrative path through a village; the index is the village.

| | Chapter (δοκίμιο) | Index (ευρετήριο) |
|---|---|---|
| Job | narrative | curation |
| Unit | scene | entry |
| Scope | the moments that made the trip | everything in the village worth a reader's time |
| Order | chronology of a day | category, then walking order |
| Grows by | writing | visiting |
| Lives | `/guides/<slug>/` | `/evretirio/` |

---

## Invariants — the predictions that make it hold

These four rules are what separate curation from a database. If any of them breaks, the distinction is gone even if nothing else changed.

### P1 — Containment is one-way, never two

**Every venue named in a chapter must appear in that village's index. The reverse is false.**

The article may visit five places out of twelve. The index lists twelve. But an article may not name a place the index omits — because then the index is not the village, it is a partial index of the office's memory.

> **Test:** extract venue names from every rendered chapter; assert each has a row in `/evretirio/`. Fails → the index is incomplete, not curated.

### P2 — One human-written line, or no entry

**An entry exists only if someone wrote its line.** No auto-imported rows. No `name + address` rows. No category word standing in for a sentence.

> **Test:** no entry has an empty `index_note`; no entry's note equals its category. If a row can be created from a scrape, it is a database row.

This is the anti-scaling rule. It is why the index cannot grow without an editor.

### P3 — No inventory fields, ever

**No rating, no review count, no price, no opening hours, no «ανοιχτό τώρα», no distance, no «δημοφιλές».**

Those fields are the directory. They are also the fields that go stale silently, and a stale operational fact damages trust more than a missing one. They live in the venue JSON and render on the microsite — one source of truth.

> **Test:** grep the index route for `rating`, `€`, `\d{1,2}:\d{2}`, `stars`, `reviews`. Any hit = ADR breached.

### P4 — Order carries meaning, never commerce

**Tier first: a place before a business. Then the editor. Then the file.**

```
1. TIER     Τόποι  →  Αξιοθέατο · Κληρονομιά · Ιστορία · Διαδρομή · Μοναστήρι · Φύση
            Μαγαζιά →  Φαγητό · Καφές · Ποτό · Κρασί · Αγορά · Δραστηριότητα · Διαμονή
2. `order`  optional number the editor writes, to lift an entry inside its tier
3. ARRAY    position in villages/<slug>.json decides the rest
```

> **Revised 2026-12-13, third revision (owner directive):** *«το schema πρέπει να έχει ένα semantic νόημα — βάλε πάντα πρώτο αξιοθέατο, ιστορία, κληρονομιά, μετά μαγαζιά»*.
>
> The history of this rule is worth keeping, because each revision fixed a real failure:
>
> | Revision | Rule | Why it failed |
> |---|---|---|
> | 1st | category → walking order | Δημητσάνα's Water Power Museum fell to **7th** because `Φαγητό` sorted first |
> | 2nd | array order only | Correct, but **meaningless**: the order depended on the accident of who typed which entry first |
> | **3rd** | **tier → editor → file** | The reader is in a village **to see it**, and eats while there. That is not taste, it is the reason for the trip |

A place's best reason to be visited cannot be buried under a shop, and cannot depend on the order someone happened to paste a row.

The tier map lives in **one file**, `src/lib/index-order.mjs`, and both the page and the audit import it. There is no second copy: render and gate cannot drift.

There are no tiers **of commercial standing**. All rows look identical — same type, same weight, same background. `Τόποι` before `Μαγαζιά` is a rule about **meaning**, not an upsell: a free hut and a paid taverna sit in whichever tier their category earns.

A stop has a CTA because a destination **exists** (`Δες περισσότερα ↗` when a microsite is live, `Στον χάρτη ↗` when it has coordinates, nothing otherwise) — never because someone paid.

> **Test (gate G9):** the rendered row order must equal `sortEntries(villages/<slug>.entries)`. No code path may sort by category name, entry name (that alphabetical tiebreak is how «Κληματαριά» once jumped ahead of «Λιαρόπουλος»), rating, price, or popularity.

---

## The falsification clause

A prediction that cannot fail is not a prediction.

> **If, on 2027-12-12, `/evretirio/` satisfies any of the following, this ADR has failed and the surface is a directory again:**
>
> 1. more than **40** entries exist for a single village, or
> 2. any entry carries a rating, price, opening hours or popularity signal, or
> 3. any row is ordered by anything other than category and walking order, or
> 4. the index renders a venue that no editor has visited.
>
> **Consequence:** delete the route, or write ADR-006 that says plainly what the magazine has become. Do not patch it quietly.

And the mirror clause on the narrative side:

> **If any chapter is edited to mention a venue for the purpose of populating the index, the distinction is dead.** At that moment the article serves the index instead of the reader, and the essay stops being an essay.

---

## Structural predictions (machine-checkable)

The invariants above are statements of intent. These five are the tests that decide whether the intent holds in **code**. `nastaz-guide-magazine/scripts/audit-evretirio.mjs` runs them; any FAIL means the index is still a projection of the essay, whatever the page looks like.

| # | Prediction | Test | Baseline 2026-12-12 |
|---|---|---|---|
| **Π1** | **The source is the village, not the chapter.** `src/content/villages/<slug>.json` exists and the index reads it. Deleting every guide leaves the index intact | collection exists and the index route imports it | **FAIL** — no `villages/`; `issues/[number].astro` builds rows from `jsonChapters[].venue_refs` |
| **Π2** | **The index is a superset.** Per village: entries ≥ venues named in the chapter, and ≥1 entry has `chapter_ref: null` (curated, not narrated) | set difference + count of non-narrated entries | **FAIL (vacuous)** — 10 named, 10 indexed, 0 non-narrated. A tie is a mirror |
| **Π3** | **Deletion resilience.** Removing a scene never removes an index row | mutate a guide, compare rows | **FAIL** — same objects; an edit deletes the row |
| **Π4** | **No clock.** A village entry carries no `time`; only a chapter has a clock | `entry.time` absent | **FAIL (source)** — rows carry `time: "07:15"`; the render hides it, the object is still a timeline |
| **Π5** | **Independence from sales.** The index renders when **entries** exist, never when microsites exist | build with all `linked_venue_slug` nulled | **FAIL** — `showIndex = linkedCount > 0` hides a curated issue that sold nothing |

## The curation checkpoint

The dated falsification clause above judges the *ceiling*. This judges the *floor*:

> **By 2027-03-12**, Vytina's index must carry **≥3 entries with `chapter_ref: null`**. If every entry is still narrated, ADR-005 has not taken effect even though the page renders — the index is a glossary with a new URL.

## Migration required for Π1–Π3

```
guides/*.json  →  venue_refs        the NARRATIVE timeline — keeps time, type, one scene
villages/*.json →  entries          the CURATION — no clock, optional chapter_ref
```

- The index reads `villages/*`.
- `venue_refs[].entry_id` points back, so a scene can link the entry inline.
- An entry with `chapter_ref: null` is a place the magazine visited but did not narrate. That is the whole point.

Nothing else changes. There is no second index and no directory.

---

## The surface

| | |
|---|---|
| **Route** | `/evretirio/` — one route, no per-village URL yet (see growth rule below) |
| **Nav label** | «Ευρετήριο» in the top bar — and only regions with at least one published village of ≥3 stops |
| **Grouping** | by **region → village**, never by issue. The issue is a provenance tag, not a container |
| **Contents block** | at the top, **not sticky**: region name, then each village with its stop count as an `#anchor` link. Part of the page, read once, then scroll |
| **Village header** | village name · `Τεύχος 01 · 12 στάσεις` · `Διάβασε το κεφάλαιο 01 →` · `Πάνω ↑` at the foot |
| **Row** | `category · name (serif) · one line · functional CTA · ♥` |
| **Background** | Alabaster `#F7F5F0`. No new near-white |
| **No grid** | No cards, no thumbnails, no grid at the end of chapters |

Why the village header carries the chapter link and the rows do not: the reader who wants the narrative gets one door; the reader who wants a place gets the place. The R&K bridge runs **guide → article**, never article → guide.

### Growth rule — when one page stops being one page

One route is correct while the reader can still see the whole shape in a glance. The contents block makes that true up to a point, and then it is not.

| Reader load | Shape |
|---|---|
| **≤ 4 villages in ≤ 2 regions** | one route, one contents block |
| **5+ villages, or 3+ regions** | each region gets its own URL `/evretirio/<region>/`, and `/evretirio/` becomes a region index |

**This is a trigger, not a wish.** The threshold is measured on the rendered contents block: when it wraps past one screen at 390 px, the page is no longer a page. At that point the region split happens in the same ADR — there is no second document for it, and no re-debate.

The nav follows the same rule: a region appears in the top bar **only when it has at least one published village with ≥3 stops**. No empty region, no «coming soon», ever.

---

## ♥ — an explicit reversal

The earlier draft banned save controls on a list row. **Reversed, deliberately.**

On a surface whose whole job is curation, saving is the reader's own bookmark — it is not a commercial signal, it is not a ranking input, and it does not appear on the row's CTA side. It stays **out** of the chapters.

---

## What is withdrawn from the earlier PROPOSED draft

| Withdrawn | Because |
|---|---|
| The index at the foot of `/issues/NN/` | It made the list a tail of the essay — the exact defect the owner named |
| Grouping by issue | The issue is a date; the village is a place. A second issue revisiting Vytina must not duplicate the village |
| `index_note` as a **guide** field | It becomes a **venue-index** field |
| Category filters with counts | At this scale, plain category headings. Counts are a database tell |
| «No save on a row» | Reversed above |

---

## Costs and risks

- **A coverage obligation now exists.** «Everything worth a reader's time» is a claim. A stale entry is worse than an absent one, so entries need a visit date and an owner.
- **Ten entries for Vytina is thin for a curation claim.** The index will look honest rather than impressive until it has been walked properly. Honest is the point.
- **The chapter loses its utility-SEO role.** «Τι να κάνω στη Βυτίνα» now lands on `/evretirio/`, not on the essay. That is a gain, not a loss: the index is built for that query and the essay is built for inspiration.
- **This is a real amendment of ADR-002.** It permits naming businesses inside the magazine. Any extension — a second index, merchant logos, price tiers, a «nearby» list, per-village routes — needs a new ADR.

## Explicitly out of scope

- No per-village evergreen route (`/vytina/`). Deferred until after Τεύχος 02, and it needs its own ADR.
- No change to the home cover (ADR-004), the guide layout, the microsites, or the print page.
- No new component named `Card` or `Grid`.
- No `coming soon` states.

---

## Implementation checklist

- [ ] `src/content/config.ts`: `index_note` moves from the guide to the venue-ref shape
- [ ] `src/pages/evretirio.astro`: village-grouped, typographic rows, functional CTAs
- [ ] `/issues/NN/`: the interim index block and its `ItemList` JSON-LD are removed
- [ ] Top nav: «Ευρετήριο» → `/evretirio/`
- [ ] Each village header links to its chapter
- [ ] `Στάσεις` block retired from chapters; inline text links added instead
- [ ] Gates: no `<img>` in rows · no `rounded-*` · no rating/price/hours · counts = rendered rows · P1 containment test passes

---

## References

- `ADR-002-issue-model.md` — Issue > Guide > Spot; the forbidden-pattern list this ADR narrows
- `ADR-003-brand-outlook.md` — palette + typography (unchanged)
- `ADR-004-hero-as-cover.md` — home hero (unchanged)
- `knowledge-base/industry-examples/editorial-directory-patterns.md` — measured evidence: Monocle, Roads & Kingdoms, Wallpaper*, Cereal
- Directive 2005/29/EC, Annex I §11 — no undisclosed paid editorial. There are no paid placements, so nothing to disclose
