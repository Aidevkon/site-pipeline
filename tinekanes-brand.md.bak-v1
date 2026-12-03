# Tinekanes Guide — Brand Contract v1

**Scope.** This file governs the **directory shell**: the homepage `/`, the prefecture/destination indexes, and the editorial guides. It does **not** replace a venue's own tokens. Each venue keeps its own measured palette and voice; the shell supplies the frame around it.

**Source of truth.** Tokens defined here are the only tokens the shell may use. A change here requires a contrast re-check and a re-read of the Override Rules section.

---

## 1. Brand core

| | |
|---|---|
| **Name** | Tinekanes Guide |
| **Positioning** | Ο ήσυχος οδηγός για την ελληνική περιφέρεια. Editorial, όχι marketplace. |
| **Reference peers** | Monocle · Kinfolk · Cereal Magazine · Wallpaper City Guides |
| **Anti-peer** | Tripadvisor, Booking, Yelp, generic travel aggregators |
| **Promise** | Δείχνουμε λίγα, με λόγο. Κάθε λήμμα είναι επιλογή, όχι αποτέλεσμα αναζήτησης. |
| **What it is** | Πλαίσιο που κάνει κάθε επιλεγμένο venue να ξεχωρίζει |
| **What it is not** | Κατάλογος με αστέρια, ranking, ή «best of» λίστες |

---

## 2. Colour — Warm Parchment

Measured palette, WCAG-verified. Signature accent is reserved; everything else is paper.

| Token | Hex | Role | Contrast | Notes |
|---|---|---|---|---|
| `--tk-parchment` | `#FCF8F0` | Page base | — | Χαρτί οδηγού, όχι λευκό |
| `--tk-ink` | `#1E1B16` | Body text, night surfaces | 16.20 on parchment (AAA) | Ζεστό μαύρο, όχι #000 |
| `--tk-signature` | `#8B3A1E` | Links, active states, one card border, one underline | 7.28 on parchment (AAA) | Bordeaux, όχι terracotta AI |
| `--tk-sand` | `#D4C8B2` | Dividers, muted surfaces, disabled | — | Άμμος, όχι γκρι |
| `--tk-stone` | `#6E6557` | Secondary text, meta, timestamps | 5.41 on parchment (AA) | Χαμηλότερο contrast, μόνο δευτερεύον |
| `--tk-paper` | `#F5EEE2` | Elevated surface (cards on parchment) | 14.88 vs ink (AAA) | Ελαφρώς πιο σκούρο από parchment |

**Rules**
- Signature (`#8B3A1E`) appears **at most once per viewport section**. One underline, one active link, one card border. Never as a background fill for large areas.
- Text on signature = parchment (`#FCF8F0`), contrast 7.28 — AA/AAA.
- Text on sand = ink (`#1E1B16`), contrast 10.38 — AAA.
- Stone is **never** the only carrier of information; always paired with a label.

**Structural whitespace first, rules second.** Ο οδηγός χωρίζει ενότητες με χώρο, όχι με γραμμές. Χρησιμοποίησε 1px `--tk-sand` μόνο όπου υπάρχει πραγματική διάκριση (π.χ. table rows).

---

## 3. Typography

**Decision (changed from user's brief):** Ο χρήστης ζήτησε **Literata + Instrument Sans** ή fallback **Literata + Plus Jakarta Sans**. Και τα δύο sans **δεν έχουν Greek subset** (επαληθεύτηκε στο Google Fonts CSS2 API με browser UA: `greek=0`). Για τον ελληνικό οδηγό χρειαζόμαστε sans με πλήρη ελληνικά.

**Chosen pair: Literata + Source Sans 3** — humanist sans, distinctive, ζεστό «βιβλίο», όχι SaaS-Inter.

| Role | Family | Weight scale | Fallback | Greek |
|---|---|---|---|---|
| **Display** | **Literata** | 400, 600, 700 | Georgia, serif | ✅ 3 blocks |
| **Body / UI** | **Source Sans 3** | 400, 600 | -apple-system, Segoe UI, sans-serif | ✅ 3 blocks |
| **Data** (ημερομηνίες, νούμερα, counts) | **Source Sans 3** `font-variant-numeric: tabular-nums` | 400 | — | ✅ |

**Never**
- Playfair Display, Cormorant Garamond, Spectral, Manrope, Inter for display (Inter has Greek but is the SaaS tell — use only as a last resort fallback).
- Instrument Sans, Plus Jakarta Sans (no Greek).

**Type scale** (modular, base 16px = 1rem, ratio 1.25 for UI, 1.333 for editorial):

| Token | Size | Line-height | Usage |
|---|---|---|---|
| `--tk-text-xs` | 0.75rem / 12px | 1.5 | Meta, labels (rare) |
| `--tk-text-sm` | 0.875rem / 14px | 1.55 | Secondary, captions |
| `--tk-text-base` | 1rem / 16px | 1.65 | Body |
| `--tk-text-lg` | 1.125rem / 18px | 1.6 | Lede |
| `--tk-text-xl` | 1.5rem / 24px | 1.3 | H3 |
| `--tk-text-2xl` | 2rem / 32px | 1.2 | H2 |
| `--tk-text-3xl` | 2.6rem / 42px | 1.15 | Page H1 (guide) |
| `--tk-text-4xl` | 3.5rem / 56px | 1.05 | Homepage headline |

**Measure:** body ≤ 68ch · lede ≤ 60ch · display headline ≤ 22ch.

**Rules**
- No all-caps labels. Sentence case everywhere.
- No accent on one word inside a headline (a frontend-design anti-slop rule — we cite it).
- No eyebrow labels above headings.
- Display = Literata. Never Literata for body. Never Source Sans for display > 32px.
- Greek text uses the same tokens as Latin; if a new font is proposed, it must show ≥ 1 `greek` unicode-range block via Google Fonts CSS2 API before merge.

---

## 4. Voice and microcopy

**Voice:** ήσυχος, παρατηρητικός οδηγός. Editorial, χωρίς ελιτισμό, χωρίς αρνητικές συγκρίσεις.

**Λέμε «αυτό είναι εδώ» — όχι «αυτό είναι το καλύτερο».**

| Do | Don't |
|---|---|
| «Πού θα φας καλά στη Βυτίνα — χωρίς να ρωτήσεις.» | «Οι 5 καλύτερες ταβέρνες της Βυτίνας» |
| «Βυτίνα: στάσεις, φαγητό και διαδρομές.» | «Τα 10 must-see της Βυτίνας» |
| «Δύο ταβέρνες στη Βυτίνα. Και οι δύο έχουν λόγο.» | «Δύο ταβέρνες προτείνουμε, οι άλλες όχι.» |
| «Αν είσαι εδώ, δες και αυτό.» | «Top rated by our editors» |

**Negative rules (venue-safe):**
- Ποτέ δεν συγκρίνουμε αρνητικά δύο venues στον ίδιο προορισμό — δημιουργεί εχθρούς στους ιδιοκτήτες.
- Δεν λέμε «το καλύτερο» — λέμε «αυτό που ψάχνεις». Ο χρήστης αποφασίζει.
- Δεν κάνουμε ranking, δεν βάζουμε αστέρια εκτός αν είναι aggregated από Google και αναφέρεται ρητά.

**Punctuation and tone:**
- Sentence case for headings. Title case only for proper nouns.
- No exclamation marks. Ever.
- Greek quotes: « » (ελληνικά εισαγωγικά), όχι " " ή “ ”.
- Dates: `3 Δεκεμβρίου 2026` σε body, `2026-12-03` σε metadata.
- Numbers: `1.919` με τελεία χιλιάδων (ελληνικό format).
- Phone: `+30 2795 022683` — πάντα με πρόθεμα.
- Em dash `—` όταν χρειάζεται, χωρίς κενά γύρω του σε ελληνικά.

---

## 5. Layout — the 4-level mobile homepage

Derived from the mobile UX pattern the user selected (SKYSCANNER-shaped hierarchy, Warm Parchment dress). Desktop expands the same order; it never re-orders.

### Mobile `/` (top to bottom)

```
┌─────────────────────────────────────────┐
│  TINEKANES GUIDE            [menu icon]  │  ← 1. Wordmark left, nav icon right
├─────────────────────────────────────────┤
│                                          │
│  ┌────────┐ ┌────────┐ ┌────────┐       │  ← 2. Three category tiles
│  │ Φαγητό │ │Yachting│ │Δραστηρ.│       │     (icon + label, equal size)
│  └────────┘ └────────┘ └────────┘       │
│                                          │
│  ┌───────────────┐ ┌───────────────┐    │  ← 3. Two action cards
│  │ Όλοι οι νομοί │ │ Οι οδηγοί μας │    │     (single line + arrow)
│  └───────────────┘ └───────────────┘    │
│                                          │
│  ┌───────────────────────────────────┐  │  ← 4. Picker bar
│  │ Επίλεξε νομό ή τόπο            ›  │  │     (opens destination picker)
│  └───────────────────────────────────┘  │
│                                          │
│  Τόποι που αξίζει να πας            →   │  ← 5. Snap-scroll carousel
│  ┌──────┐ ┌──────┐ ┌──────┐              │     (destination cards,
│  │  card│ │ card │ │ card │   →          │      horizontal swipe)
│  └──────┘ └──────┘ └──────┘              │
│                                          │
│  Στάσεις που ξεχωρίσαμε             →   │  ← 6. Second carousel
│  ┌──────┐ ┌──────┐ ┌──────┐              │     (venue cards)
│  │  card│ │ card │ │ card │   →          │
│  └──────┘ └──────┘ └──────┘              │
│                                          │
│  Τελευταίοι οδηγοί                  →   │  ← 7. Guide carousel
│  ┌──────────────────┐                    │     (larger editorial cards)
│  │  guide article   │                    │
│  └──────────────────┘                    │
│                                          │
│ ─────────────────────────────────────── │
│  © 2026 Tinekanes Guide                 │
└─────────────────────────────────────────┘
```

**Desktop ≥ 1024px:** same vertical order. Categories become a single inline row (Φαγητό · Yachting · Δραστηριότητες) under the wordmark. Action cards become inline buttons. Pickers stay full-width but max 640px, centered. Carousels become 4-column grids, no horizontal scroll — arrows become links to a full index page.

**Rules**
- No hero image on `/`. The homepage is a *navigator*, not a landing page.
- Cards: 1px `--tk-sand` border, no shadow. Radius 2px (not 8, not rounded-card). No hover lift.
- Carousels: native CSS `scroll-snap-type: x mandatory`, each card `scroll-snap-align: start`. **No JS.**
- Arrow `→` on carousel headings is a **link to the full list page**, not decoration.
- Every card is one tap target. No nested CTAs.

---

## 6. Paths above categories

URL hierarchy is fixed by `AGENTS.md`: `/<prefecture>/<destination>/<slug>/`. The brand must **never** override that with a category segment.

- Category (φαγητό/yachting/δραστηριότητες) is a **data attribute** on the card, never a URL. Filtering goes `/<prefecture>/<destination>/?c=food` (query string), or an index page with a section heading, not `…/food/…`.
- A guide lives at `/<prefecture>/guides/<slug>/` — cross-destination, per prefecture. A guide **references** venues by slug; it never embeds their pages.

---

## 7. Override rules — shell vs venue

The single hardest question. Two brands touch one page. This section is the contract.

### Visual scope on a venue page

A venue page (`/<prefecture>/<destination>/<slug>/`) belongs to **the venue**. The shell does **not** paint it.

| Element | Owner | Rule |
|---|---|---|
| Background | **Venue** | Venue supplies `--v-bg`; not `--tk-parchment` |
| Body ink | **Venue** | Venue supplies `--v-ink`; not `--tk-ink` |
| Signature accent | **Venue** | Venue supplies `--v-signature`; not `--tk-signature` |
| Display font | **Venue** can override | Default: same as shell (Literata). A venue may choose its own Greek-covered display font. **Must still prove Greek** via §3 rule. |
| Header wordmark | **Shell** | The site header inside a venue page shows the **venue name**, not «Tinekanes Guide». |
| Footer attribution | **Shell** | Footer **always** shows a breadcrumb: `Αρκαδία / Βυτίνα / <venue>` plus a subtle `Tinekanes Guide` line. |
| Photo treatment | **Venue** | No grain, no filter, no overlay from shell |
| Scroll-reveal motion | **Venue** | Shell's motion rules do not apply inside the venue |

### The reverse: what the venue may **not** do

- It may not remove the breadcrumb in the footer. The breadcrumb is a trust marker — it tells the guest they are on a directory, not a standalone site.
- It may not remove the `Tinekanes Guide` line from the footer. It is the only visible link back to the guide.
- It may not use an animation that breaks the shell's `prefers-reduced-motion` contract if the page has a `Tinekanes Guide` line at the bottom (i.e. it must respect reduced motion too).

### What the shell may **not** do

- It may not paint a venue page. Ever.
- It may not inject its own CTA (newsletter, alert bar, cookie wall) into a venue page.
- It may not override a venue's display font — only propose it.

### Index pages (`/`, `/<prefecture>/`, `/<prefecture>/<destination>/`)

Fully **shell**. No venue tokens. Any card that links to a venue inherits the shell's frame and **only one** venue token: the venue's signature colour, as a 1px border on the card. **Never** as text colour, never as fill.

### Guides (`/<prefecture>/guides/<slug>/`)

Fully **shell**. Photos inside a guide are editorial (licensed stock or commissioned) and are treated as article content, never as venue photography.

---

## 8. Motion (restrained)

- One orchestrated moment per page: the guide hero or the homepage scroll reveal, not both.
- Respect `prefers-reduced-motion` — always.
- The only non-user-triggered motion permitted is the hero ~~ken-burns~~→ **static image** on homepage (we removed it in Phase C; keep it gone). Venue pages may animate their own hero; the shell does not.
- Hover transitions allowed for colour and underline only. No transform, no shadow, no lift.

---

## 9. Anti-slop checklist (must all pass)

- [ ] No gradient text, no glassmorphism, no bento grids, no eyebrow labels, no all-caps tracked labels
- [ ] No `#F4F1EA` cream + `#D97757` terracotta pairing (Anthropic's own tells)
- [ ] No numbered markers (01/02/03) unless the content is a sequence
- [ ] No `→` appended to button label as decoration (allowed only as a real link on a carousel heading)
- [ ] No middle-dot meta strings (`A · B · C`) unless the data is a real tuple
- [ ] No monospace for small data labels
- [ ] No accent on a single word inside a headline
- [ ] No testimonial cards with avatars
- [ ] No "trusted by" logo strip
- [ ] Border radius ≤ 4px anywhere
- [ ] Every font in the token file shows ≥ 1 `greek` unicode-range block via Google Fonts CSS2 API (with browser UA)

---

## 10. Contrast verification (measured)

Re-run any time a token changes. Numbers below are `relative luminance` ratios computed for this exact palette.

| Pair | Ratio | AA | AAA |
|---|---|---|---|
| ink on parchment | 16.20 | ✅ | ✅ |
| signature on parchment | 7.28 | ✅ | ✅ |
| parchment on ink | 16.20 | ✅ | ✅ |
| parchment on signature (CTA fill) | 7.28 | ✅ | ✅ |
| stone on parchment (secondary) | 5.41 | ✅ | ✗ |
| ink on paper | 14.88 | ✅ | ✅ |
| ink on sand | 10.38 | ✅ | ✅ |
| signature on sand | 4.67 | ✅ | ✗ |

Stone and signature-on-sand are AA only. Use them for secondary text and non-critical decoration, never as the only signal.

---

## 11. What exists today, what changes

| | Today | After this file |
|---|---|---|
| Shell tokens | Vytina's palette (measured for the venue) | Warm Parchment (this file) |
| Shell fonts | GFS Didot + Inter | Literata + Source Sans 3 |
| Venue tokens | Vytina's palette by inherit | **Unchanged** — each venue keeps its own `design-tokens.md` |
| Footer on venue pages | Venue brand only | Venue brand + breadcrumb + `Tinekanes Guide` line |
| Homepage | 404 | 4-level mobile navigator (§5) |
| Guides | 1 editorial page | Same shell, still per prefecture, unchanged structurally |

**Every change above is additive except the shell's own tokens.** Venue files are not rewritten by this contract.

---

## 12. Editorial voice — the Nastazio persona

**Who writes.** The byline is **Nastazio**, a real person who travels and eats. Not a newsroom, not «η σύνταξη», not an AI. Voice can be imitated but never faked: the anecdote, the opinions, the small frustrations and the enthusiasm all belong to him.

**Why a persona, not an in-house voice.** Reviewers and owners recognise a human. A manufactured editorial team cannot say «μου έφερε ο Παντελής ένα πιάτο που δεν είχα ζητήσει» with any credibility. If the pipeline produces text without a person behind it, either it ships without a byline or it doesn't ship.

### 12.1 Voice pillars

| Pillar | What it means | What it sounds like |
|---|---|---|
| **First person** | Ιδιοκτήτης της εμπειρίας, όχι απόμακρος κριτικός | «Πήγαμε το Σάββατο», «ζήτησα», «δεν ήξερα τι να περιμένω» |
| **Warmth without sentimentality** | Ζεστός, όχι μελό. Αγάπη για τον τόπο χωρίς εθνική ρητορεία | «Η Βυτίνα δεν είναι γραφική με την τουριστική έννοια. Είναι απλώς ένα μέρος που δουλεύει.» |
| **Anti-snob, anti-ranking** | Δεν συγκρίνει αρνητικά. Δεν λέει «το καλύτερο». Δεν βάζει αστέρια | «Και οι δύο ταβέρνες έχουν λόγο. Εσείς διαλέγετε.» |
| **Concrete, not adjective-driven** | Λεπτομέρειες αντί για επίθετα | Όχι «πανέμορφο», αλλά «η θέα από το μπαλκόνι δείχνει τα βουνά μέχρι τα Γρεβενά» |
| **Light self-deprecation** | Δεν παίρνει τον εαυτό του πολύ στα σοβαρά. Ελληνικό χιούμορ, όχι Gen-Z slang | «Δεν είμαι ούτε κριτικός, ούτε σεφ — γι' αυτό πήγα τρεις φορές.» |
| **Greek first, English carefully** | Ελληνικά ρέουν. Αγγλικοί όροι μόνο όταν δεν υπάρχει ελληνικός | «terroir», «fine dining» — όχι «brunch», «delulu», «rizz» |
| **No invented facts** | Αν δεν πήγε, δεν γράφει. Αν δεν δοκίμασε, δεν λέει | «Δεν δοκίμασα το γλυκό. Επιστρέφω για αυτό.» |

### 12.2 Rhythm — how Nastazio writes

- **Μακριές, ρέουσες προτάσεις με παρενθέσεις.** Οι παρενθέσεις είναι σχόλια του συγγραφέα στον εαυτό του: «(δεν ρώτησα πόσο κοστίζει. Λάθος.)».
- **Παράγραφος = μια σκέψη.** 3-5 προτάσεις, όχι 8.
- **Εναλλαγή ρυθμού:** μια μακριά πρόταση, μετά 2-3 κοφτές. Ο ρυθμός χτίζει την ένταση.
- **Σημεία στίξης:** ελληνικό ερωτηματικό `;`, ελληνικές παύλες `—` χωρίς κενά, ελληνικά εισαγωγικά « ».
- **Απαγορευμένο:** emoji, caps, θαυμαστικά, «must-see», «top 10», «hidden gem», «authentic experience», «local secret».

### 12.3 Structure of a guide or a venue entry

| Beat | Length | What it does |
|---|---|---|
| **Hook** | 1-2 προτάσεις | Μια συγκεκριμένη στιγμή, όχι γενική εισαγωγή |
| **Context** | 1 παράγραφος | Πού είναι, γιατί πήγε, τι έψαχνε |
| **The experience** | 2-3 παράγραφοι | Το φαγητό, ο χώρος, οι άνθρωποι — με λεπτομέρειες |
| **What to order / do** | 1 παράγραφος ή λίστα | Συγκεκριμένες προτάσεις, ρητά χωρίς «το καλύτερο» |
| **Practical** | 1 παράγραφος | Ώρες, τιμές, πώς πας |
| **How I'd come back** | 1-2 προτάσεις | Σε ποια εποχή, με ποιον, για ποιο λόγο |

**Length:** 600-1.200 λέξεις για guide section · 200-300 λέξεις για venue entry. **Ποτέ παραπάνω.** Ο Andro γράφει 1.500, αλλά έχει lifestyle audience. Εμείς έχουμε ταξιδιώτη που αποφασίζει.

### 12.4 Microcopy voice (site chrome)

Τα μικρά κείμενα (buttons, labels, footers) ακολουθούν τον ίδιο τόνο:

| Do | Don't |
|---|---|
| «Πήγαινε» (imperative, ένα ρήμα) | «Κάντε κλικ εδώ για να πάτε» |
| «Δεν βρήκαμε κάτι. Δοκίμασε αργότερα.» | «No results found.» |
| «Δες τη διαδρομή» | «View route on Google Maps» |
| «Ένας οδηγός, όχι ένας κατάλογος.» | «Discover hidden gems!» |

**Όχι πληθυντικό ευγενείας στο UI** — «πάτησε» «δες», όχι «πατήστε» «δείτε». Είναι οικείο, όχι εταιρικό. Εξαίρεση: στο byline και στις προσωπικές αφηγήσεις χρησιμοποιείται πληθυντικός ευγενείας (π.χ. «δοκιμάστε και θα δείτε»), γιατί μιλάμε σε έναν ταξιδιώτη που δεν γνωρίζουμε.

---

## 13. Pilot-first — zero empty states

**The homepage must never show an empty shelf.** A directory with two venues cannot look like a marketplace with two hundred categories. It must look like **τεύχος #01** of a magazine.

### 13.1 Build from data, not from a template

Every picker, pill, filter, carousel and index page is generated from the active `venues/*.json` files, not hardcoded.

| UI element | Rule |
|---|---|
| **Category pills** (Φαγητό · Yachting · Δραστηριότητες) | Rendered only if at least one active venue has that category. One category → plain text label, not pill. |
| **Prefecture picker** | Rendered only if at least one active venue has a prefecture. One prefecture → plain «Αρκαδία» headline, not a picker. |
| **Destination carousel** | Rendered only if at least one active venue has a destination. |
| **Venue carousel** | Rendered only if at least one active venue exists. |
| **Guide carousel** | Rendered only if at least one active guide has `_go: true`. |
| **Empty state** | Never. If a section has no data, the section does not exist in the DOM. |

No «Σύντομα», no «Coming soon», no greyed placeholders, no «Yachting — 0 venues».

### 13.2 The magazine-cover fallback

When only one prefecture, one category, one destination exists, the homepage is a magazine cover for that issue:

- Header states the issue: `Τεύχος #01 — Βυτίνα, Αρκαδία`
- Hero copy is the guide opening line, not a generic claim
- The two action cards become `Όλο το τεύχος` and `Όλοι οι οδηγοί`
- Carousels render only if more than one item; a single card is rendered inline, not as a carousel

A one-venue guide is a valid guide. The design must look finished at n=1.

### 13.3 Auto-expansion

When a new `venues/<slug>.json` is committed:

1. The build re-counts categories, prefectures, destinations and guides.
2. Elements that previously failed the ≥ 1 check now render.
3. Elements that previously rendered as plain text become pickers, pills, or carousels.
4. No code change is needed. The build is the source of UI truth.

Rule: if adding a JSON file requires editing a page template, the page is wrong.

### 13.4 Audit rules (to be added to `audit.mjs`)

| Rule | Contract |
|---|---|
| `dir.homepage.no-empty` | No DOM node with class `.tk-empty` or text `Σύντομα` / `Coming soon` |
| `dir.homepage.data-driven` | Every category pill or prefecture picker has at least one corresponding venue |
| `dir.homepage.magazine-fallback` | When `venue_count < 2`, the homepage must render the magazine-cover layout |
| `dir.homepage.auto-expand` | Adding a fixture venue in a new prefecture must produce a prefecture picker without touching any `.astro` file |

### 13.5 Index pages follow the same rule

- `/arkadia/` lists only destinations that have at least one venue.
- `/arkadia/vytina/` lists only venues with `publishable: true` and `_go: true`.
- Guides appear in `/arkadia/guides/` only when `_go: true`.

A destination page with zero venues does not exist as a file.

---

## 14. Palette cross-check — Dribbble reference

A Dribbble screenshot the user selected was measured by histogram (top colour 31.66% cream):

| Reference | Hex | Match in our palette |
|---|---|---|
| Background | `#F0F0E8` | vs `--tk-parchment` `#FCF8F0` — same family, ours is warmer |
| Ink | `#101010` | vs `--tk-ink` `#1E1B16` — ours is warmer and keeps AA |
| Neutral divider | `#E0E0D8` | vs `--tk-sand` `#D4C8B2` — ours is warmer, on purpose |
| Signature | none | We add `#8B3A1E` because a guide needs one accent |

**Δεν αλλάζουμε το Warm Parchment.** Το Dribbble reference επιβεβαιώνει ότι η κατεύθυνση (cream + near-black + no gradient) είναι σωστή. Η δική μας παλέτα είναι η ίδια ιδέα, ζεστότερη — ταιριάζει στην ελληνική ύπαιθρο. Το `#F0F0E8` είναι ουδέτερο· το `#FCF8F0` είναι χαρτί που θυμάται ήλιο.

---

## 15. Follow-up tasks (this contract does not implement them)

1. Rename `template/src/styles/tokens.css` → shell tokens (this file) + per-venue override block.
2. Rebuild each venue with shell tokens kept out of its page: verify by inspecting computed styles, not just by reading files.
3. Add the footer breadcrumb `Αρκαδία / Βυτίνα / <venue>` plus the `Tinekanes Guide` line to `template/src/components/Footer.astro`.
4. Build the `/` homepage from §5 and §13 — needs `dir.homepage` audit rules.
5. Build `/arkadia/` and `/arkadia/vytina/` index pages from §13.5.
6. Re-run contrast verification (§10) if any token changes.

Nothing in this list is written yet. The contract comes first.

---

**Status:** contract v1.2 — editorial voice + pilot-first + Dribbble cross-check, 2026-12-03.
