# Παραδοσιακή Ταβέρνα «Παντελής» — Wireframes v1

Scope: public website, EL first (EN later), single era (`winter` the room with the fireplace).
Tokens: `design-tokens.md` (measured, 54.7% warm over 39 photos).
Build target: Astro static, zero JS, deployed to Cloudflare.

Naming: `S` = section. Copy slots use the venue's own microcopy keys.

**Data contract for every screen below:** every visible fact comes from
`venues/paradosiaki-taverna-pantelis.json` or from the venue's own artifacts
(`microcopy.md`, `taxonomy.skos.json`, `design-tokens.md`). Nothing is invented
on the wireframe; placeholders are marked `[key]`.

---

## 0. Global shell

### Header `Header.astro`
```
┌──────────────────────────────────────────────────────────────────────┐
│ Παραδοσιακή Ταβέρνα «Παντελής»   Μενού  Ιστορία  Ιδιωτικά  Επικοινωνία │
│                                              [EL|EN]   [☎ Κράτηση]      │
└──────────────────────────────────────────────────────────────────────┘
```
- Filled CTA = phone (`tel:+302795022683`). **No form.**
- Sticky on scroll; solid after 80 px over hero.
- Mobile: wordmark + hamburger drawer; reserve CTA pinned bottom.

### Footer `Footer.astro`
```
┌──────────────────────────────────────────────────────────────────────┐
│ Παραδοσιακή Ταβέρνα «Παντελής»   Ώρες         Επικοινωνία             │
│ Παντελής · Βυτίνα               [hours]        ☎ 2795 022683          │
│ Αρκαδία                         [humanHours]   ✉ tavernapanteli@…      │
│ ──────────────────────────────────────────────────────────────────   │
│ © [year] · [EL|EN] · instagram.com/tavernapantelis                    │
└──────────────────────────────────────────────────────────────────────┘
```

### Era `data-era="winter"`
Only one era exists. The fireplace is the room.

---

## 1. Home `/`

```
S1 HERO (full-bleed, Ken Burns 32s CSS, prefers-reduced-motion honoured)
┌──────────────────────────────────────────────────────────────────────┐
│                                                                      │
│   [hero.eyebrow]                                                     │
│   Παραδοσιακή Ταβέρνα «Παντελής»                                     │
│   [hero.sub]                                                         │
│   [ ☎ Κράτηση τραπεζιού ]   [ Δες το μενού ]                          │
│   [hero.meta_hours] · 4,5★ · 1.919 κριτικές                          │
└──────────────────────────────────────────────────────────────────────┘
```
- One image, `<Image />` WebP, `fetchpriority="high"`.
- Hero copy from `venue.json` + `microcopy.md`.

```
S2 STORY (2-col, image right)
┌──────────────────────────┬───────────────────────────────────────────┐
│ [story.eyebrow]          │ [story-photo · τζάκι]                     │
│ [story.h2]               │                                           │
│ [story.p1]               │                                           │
│ → Η ιστορία              │                                           │
└──────────────────────────┴───────────────────────────────────────────┘
```

```
S3 «Τα τρία του Παντελή» (3 dish cards)
┌────────────────┬────────────────┬────────────────┐
│ [dish1 img]    │ [dish2 img]    │ [dish3 img]    │
│ Κόκκορας με    │ Γιουβετσάκι    │ Χειροποίητα    │
│ χυλοπίτες      │ προβατίνας     │ μπιφτέκια      │
└────────────────┴────────────────┴────────────────┘
            [ Ολόκληρο το μενού → ]
```
- Exactly **N = number of `dish*.jpg` the venue ships** (currently 3).
- Never hardcoded in the template (runbook R-020).

```
S4 QUOTE BAND (decorative)
┌──────────────────────────────────────────────────────────────────────┐
│ «[home.quote]»                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

```
S5 PRIVATE (2-col reverse, image left)
┌──────────────────────────┬───────────────────────────────────────────┐
│ [private-photo]          │ [private.eyebrow]                         │
│                          │ [private.h2]                              │
│                          │ [private.p1]                              │
│                          │ [ Ιδιωτικά → ]                            │
└──────────────────────────┴───────────────────────────────────────────┘
```

```
S6 VISIT (3-col info)
┌───────────────────┬───────────────────┬───────────────────────────┐
│ Πού               │ Πότε              │ Τηλέφωνο                 │
│ [contact.address] │ [hours]           │ ☎ 2795 022683             │
│ [ οδηγίες ]       │                   │ [ ☎ Κράτηση ]             │
└───────────────────┴───────────────────┴───────────────────────────┘
```

```
S7 ERA BAND
┌──────────────────────────────────────────────────────────────────────┐
│ [era.eyebrow]                                                        │
│ [era.line]                                                           │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. Menu `/menu`

```
┌──────────────────────────────────────────────────────────────────────┐
│ Μενού                                                                │
│ [menu.intro]                                                         │
├──────────────────────────────────────────────────────────────────────┤
│ Τα τρία του Παντελή                                                  │
│   Κόκκορας με χυλοπίτες      (χειροποίητες χυλοπίτες)                │
│   Γιουβετσάκι προβατίνας     (με μους φέτας)                         │
│   Χειροποίητα μπιφτέκια       (κρέας της ώρας)                       │
├──────────────────────────────────────────────────────────────────────┤
│ Ορεκτικά                                                              │
│   … [from taxonomy.skos.json · 6 dishes]                             │
├──────────────────────────────────────────────────────────────────────┤
│ Κυρίως                                                                │
│   … [from taxonomy · 8 dishes]                                       │
├──────────────────────────────────────────────────────────────────────┤
│ Γλυκά                                                                 │
│   … [from taxonomy · 1 dish]                                         │
└──────────────────────────────────────────────────────────────────────┘
```
- **No prices.** The menu note states: «ακολουθεί την παράδοση και τις εποχές της Αρκαδίας».
- Section ids and dish ids come from `taxonomy.skos.json`; no hardcoded dish ids.

---

## 3. Story `/story`

```
┌─────────────────────┬────────────────────────────────────────────────┐
│ [story-photo]       │ Ένα σπίτι με τζάκι                             │
│                     │ [story.full_p1]                                │
│                     │ [story.full_p2]                                │
│                     │ Δείτε το μενού →                               │
└─────────────────────┴────────────────────────────────────────────────┘
```

---

## 4. Private `/private`

```
┌──────────────────────────────────────────────────────────────────────┐
│ Ιδιωτικές εκδηλώσεις                                                 │
│ Χωρητικότητα:  [private.capacity]                                    │
│ Αφορμές:       [private.occasions]                                   │
│ [ ☎ Καλέστε για κράτηση ]                                            │
└──────────────────────────────────────────────────────────────────────┘
```
- Capacity first, then occasions, then one CTA. No form.

---

## 5. Contact `/contact`

```
┌───────────────────────┬─────────────────────────────────────────────┐
│ Πού                   │ Πότε                                        │
│ [address]             │ [hours table]                               │
│ [ οδηγίες χάρτη ]     │                                             │
├───────────────────────┼─────────────────────────────────────────────┤
│ Τηλέφωνο              │ Instagram                                   │
│ ☎ 2795 022683         │ @tavernapantelis                            │
│                       │ (link)                                      │
└───────────────────────┴─────────────────────────────────────────────┘
```

---

## 6. Reserve `/reserve` — phone-first, no form

```
┌──────────────────────────────────────────────────────────────────────┐
│ Κράτηση τραπεζιού                                                    │
│ Η κράτηση γίνεται τηλεφωνικά, από εσάς σε εμάς.                      │
│ ☎ 2795 022683                                                        │
│                                                                      │
│ Ώρες: [hours]                                                        │
│ Τι χρειαζόμαστε όταν καλέσετε: ημέρα, ώρα, άτομα, τηλέφωνο.         │
└──────────────────────────────────────────────────────────────────────┘
```
- `tel:` link, no `<form>`, no fields, nothing that implies online booking.

---

## 7. English stub `/en`

Same shell, `hasEn=true`, translated hero + nav only. Everything else deep-links back to EL with a banner: «Πλήρης αγγλική έκδοση σύντομα». **Not invented copy** — marked as a translation gap.

---

## 8. Booking flow

```mermaid
flowchart TD
    A[Home / Menu / Private / Contact] --> B{Πώς θέλει να κλείσει;}
    B -->|Τηλέφωνο| C[☎ tel:+302795022683]
    B -->|Instagram DM| D[instagram.com/tavernapantelis]
    C --> E[Κράτηση επιβεβαιωμένη από τον ιδιοκτήτη]
    D --> E
    E --> F[Επισκέπτεται τη σελίδα /contact για οδηγίες]
    F --> G[Φτάνει στην ταβέρνα]
    G --> H[Βλέπει το τζάκι και το μενού της εποχής]
```

---

## 9. Build order

1. Shell (Header + Footer + tokens)
2. Home `/` (hero + story + heroes + quote + private + visit + era)
3. Menu `/menu` (4 taxonomy sections, no prices)
4. Story `/story`
5. Private `/private`
6. Contact `/contact`
7. Reserve `/reserve` (phone-first)
8. EN `/en` (stub)
9. 404

---

## 10. Approve

When the wireframe is right:

```bash
node scripts/readiness.mjs venues/paradosiaki-taverna-pantelis.json --approve-wireframe
```

Writes `wireframe-approved.json` next to this file with the SHA-256 hash of the
current wireframes.md. Editing the wireframe invalidates the approval — that is
intentional, so no build runs against a stale layout.
