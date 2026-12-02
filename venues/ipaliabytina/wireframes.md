# Η Παλιά Βυτίνα — Wireframes v1 (low-fidelity)

Scope: public website, bilingual EL/EN, two eras (`winter` default / `summer`). Tokens: `design-tokens.md`.
Build target: Astro (static + islands), later deployed to Cloudflare.

Naming: `S` = section, `C` = component. Copy slots marked `[EL]` / `[EN]`.

---

## 0. Global shell

### Header `C.Header`
```
┌──────────────────────────────────────────────────────────────┐
│ [wordmark]        Μενού  Ιστορία  Ιδιωτική Τραπεζαρία  Κράτηση  │
│                                    [EL|EN]   [☎ Reserve]      │
└──────────────────────────────────────────────────────────────┘
```
- Transparent over hero; solid `--bg-page` after 80px scroll.
- Mobile: wordmark + hamburger → full-screen drawer, reserve CTA pinned bottom.
- Language switch is a **toggle, not a dropdown** (2 languages only). Persisted in `localStorage` + `<html lang>`.
- `Reserve` = primary CTA (tel: on mobile, `/reserve` on desktop).

### Footer `C.Footer`
```
┌──────────────────────────────────────────────────────────────┐
│ Η Παλιά Βυτίνα          Ώρες        Επικοινωνία   [map thumb] │
│ Επαρχιακή Οδός Βυτίνας  Πεμ–Κυρ     ☎ +30 697 223 3473        │
│ Βυτίνα 220 10           19:30–…      ✉ (add)                   │
│ Αρκαδία                 [χάρτης]     ig/fb (if any)            │
│ ──────────────────────────────────────────────────────────── │
│ © 2026 · [EL|EN] · Privacy                                   │
└──────────────────────────────────────────────────────────────┘
```

### Era switch `C.Era`
`<html data-era="winter|summer">` — set by date, overridable by query `?era=summer` for review.
No visible UI switch on the public site (it is a *seasonal skin*, not a user preference). Visible switch exists **only in admin preview**.

---

## 1. Home `/`

```
S1 HERO  (full-bleed image, dark overlay)
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│      «άλλη εποχή»  [EL]        "another era"  [EN]           │
│      Η Παλιά Βυτίνα                                          │
│      Το παλιό τραπέζι της Αρκαδίας                           │
│      [ Κράτηση τραπεζιού ]   [ Δες το μενού ]                │
│                                          ↓ scroll            │
└──────────────────────────────────────────────────────────────┘
```
- H1 = wordmark + line. Eyebrow = era line.
- One image only; if no shoot yet → use a **temporary atmospheric photo** flagged in code as `TODO:replace`.
- No autoplay video, no carousel.

```
S2 INTRO  (2-col: text 5/12 · image 7/12)
┌───────────────────────┬──────────────────────────────────────┐
│ [EL] Ένα σπίτι γεμάτο │ [photo: antiques / interior]          │
│ αντίκες, πέτρα και    │                                      │
│ ζεστό φως…            │                                      │
│ → Η ιστορία           │                                      │
└───────────────────────┴──────────────────────────────────────┘
```

```
S3 SIGNATURE DISHES  (3 cards)
┌──────────────┬──────────────┬──────────────┐
│ [img]        │ [img]        │ [img]        │
│ Αγριογούρουνο│ Κόκορας με   │ Συκώτι αρνιού│
│ με σύκα      │ χυλοπίτες    │ λεμονάτο     │
│ — €—         │ — €—         │ — €—         │
└──────────────┴──────────────┴──────────────┘
        [ Ολόκληρο το μενού → ]
```
- 3 items maximum; pulled from menu data (`menu.featured`).

```
S4 THE ROOM  (full width, image-led)
┌──────────────────────────────────────────────────────────────┐
│      [ full-bleed: table with antiques, warm lamps ]         │
│      overlay quote: «εστιατόριο από άλλη εποχή» — guest      │
└──────────────────────────────────────────────────────────────┘
```
- Quote must be an **anonymised aggregate** of guest language (no reviewer names).

```
S5 PRIVATE ROOM  (split, dark era emphasis)
┌─────────────────────────────┬────────────────────────────────┐
│ Ιδιωτική τραπεζαρία         │ [photo]                        │
│ Για 8–— άτομα…              │                                │
│ [ Ρώτησε για διαθεσιμότητα ]│                                │
└─────────────────────────────┴────────────────────────────────┘
```

```
S6 PRACTICAL  (3-col strip)
┌───────────────┬───────────────┬───────────────┐
│ Πού           │ Πότε          │ Τηλέφωνο      │
│ Επ. Οδός…     │ Πεμ–Κυρ 19:30 │ +30 697…      │
│ [χάρτης]      │               │ [Κράτηση]     │
└───────────────┴───────────────┴───────────────┘
```

```
S7 ERA TEASER  (seasonal, small)
winter → "Το τζάκι ανάβει"      summer → "Δροσιά στο βουνό"
```
- Content of this block changes with `data-era`. Copy in EL/EN.

---

## 2. Menu `/menu`

```
┌──────────────────────────────────────────────────────────────┐
│ Μενού                                                        │
│ Κατηγορίες: [Ορεκτικά][Σαλάτες][Κυρίως][Ψητά][Επιδόρπια]     │
│ ──────────────────────────────────────────────────────────── │
│ ΑΓΡΙΟΓΟΥΡΟΥΝΟ ΜΕ ΣΥΚΑ                                €—      │
│ χειροποίητος πουρές, σύκα Μαινάλου                           │
│ ──────────────────────────────────────────────────────────── │
│ ΚΟΚΟΡΑΣ ΜΕ ΧΥΛΟΠΙΤΕΣ                                 €—      │
│ …                                                            │
└──────────────────────────────────────────────────────────────┘
```
- Sticky category nav on desktop; horizontal scroll chips on mobile.
- Dish row: name (`--font-display`) · description (`--font-body`, muted) · price right-aligned mono.
- `allergens` + `vegetarian` flags as small tags.
- If a dish is unavailable (`available=false`) → hidden, not greyed.
- Include a short honest note block: **price transparency** (bread, cover) — directly answers the €10-bread complaint:
```
[EL] Στο τραπέζι: ψωμί & κουβέρ €— (αναφέρεται στο μενού)
```

---

## 3. Private dining / Events `/private`

```
S1 Hero (narrow): Ιδιωτική Τραπεζαρία
S2 What it is: χωρητικότητα, ελάχιστη κατανάλωση, τι περιλαμβάνει
S3 Two packages (cards): Μενού Α / Μενού Β  → price per person
S4 Gallery strip (4 imgs)
S5 Request form  ← island component
┌──────────────────────────────────────────────────────────────┐
│ Ημερομηνία [date]  Άτομα [number]  Ώρα [select]              │
│ Όνομα [text]  Τηλέφωνο [tel]  Email [email]                  │
│ Σχόλια [textarea]                                            │
│ [ Αποστολή αιτήματος ]                                       │
└──────────────────────────────────────────────────────────────┘
```
- Submission = **request, not confirmed booking**; success copy must say so.
- Endpoint: `POST /api/private-request` → stores + notifies owner.

---

## 4. Reservation `/reserve`

```
┌──────────────────────────────────────────────────────────────┐
│ Κράτηση                                                      │
│ Ημερομηνία [date]  Άτομα [1..12]  Ώρα [select]               │
│ Όνομα [text]  Τηλέφωνο [tel]                                 │
│ [ Αίτημα κράτησης ]        ή τηλεφωνικά: +30 697 223 3473    │
└──────────────────────────────────────────────────────────────┘
```
- Phase 1 (PoC): form → email/telegram notification, **no payment**.
- Phase 2: availability slots from `openingHours` + capacity table.
- Groups > 12 → redirect to `/private`.

---

## 5. Story `/story`

```
S1 Hero (portrait-ish image, narrow column)
S2 Narrative: ο χώρος, οι αντίκες, το βουνό, το τραπέζι
S3 Pantry strip: τοπικά υλικά (μυζήθρα, τρούφα Μαινάλου, Μοσχοφίλερο, αγριογούρουνο)
S4 Pull quotes (2, aggregate)
S5 CTA → /menu  /reserve
```
- Long-form prose, `--container-narrow`, `--lh-body`.
- This page carries SEO weight: one H1, semantic sections, schema.org `Restaurant`.

---

## 6. Contact / Find us `/contact`

Static map thumbnail + address block + phone + hours table + parking note.
No embedded Google Maps iframe in phase 1 (perf + consent); static image links out.

---

## 7. Responsive rules

| Breakpoint | Layout |
|---|---|
| `< 640` | single column, header drawer, section padding `--sp-6`, hero H1 `--fs-700` |
| `640–1024` | 2-col where noted, `--sp-8` section padding |
| `> 1024` | full grid, `--sp-9/10`, max `--container` |

## 8. Bilingual rules

- Routes: `/` (EL default) and `/en/`. Same slugs.
- Every string in `src/i18n/{el,en}.ts` — **no hardcoded copy** in components.
- `hreflang` pair on each page.
- Fonts must render Greek in both — verified in tokens.

## 9. Data contracts used by wireframe

| Section | Reads |
|---|---|
| S3 Home / Menu | `menu[]` (`id,name_el,name_en,desc_el,desc_en,price,category,available,tags,featured`) |
| Private form | `packages[]`, `POST /api/private-request` |
| Reserve | `openingHours`, `POST /api/reserve-request` |
| Footer/Practical | `venue` (address, phone, hours, geo) |
| Era teaser | era → one of two copy keys |

## 10. Admin preview (phase 2 sketch, not now)

```
┌─ Προτάσεις ──────────────────────────────────────────────────┐
│ Era: [winter ▾]   Segment: [local couple ▾]                  │
│ ┌─ πρόταση ────────────────────────────────────────────────┐ │
│ │ «Χειμωνιάτικο μενού — κόκορας, τρούφα, ρακoμέλο»         │ │
│ │ τεκμήριο: 46/60 5★ · 16 αναφορές αντίκες · 🤖            │ │
│ │ [ Απόρριψη ]                            [ Έγκριση ]      │ │
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

---

## 11. Build order (PoC)

1. `Layout` + tokens + i18n + era switch
2. Home (S1–S7) with placeholder imagery
3. Menu (data-driven, from JSON)
4. Reserve + Private request (islands + API)
5. Story, Contact
6. SEO/schema, sitemap, hreflang
7. Deploy to Cloudflare (Workers/Pages)
