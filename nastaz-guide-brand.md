# Nastaz Guide — Brand Contract v1

> **⚠️ Superseded (2026-12-08, ADR-003 phase 2 complete).** The visual brand everywhere — magazine **and** venue microsites — is **`ADR-003-brand-outlook.md`**: Alabaster `#F7F5F0`, Linen `#EFECE6`, Literata (400/500) + Inter, brand-ink `#3B0A45`, no terracotta, no GFS Didot, no Sofia Sans, no faux bold. Where this file disagrees with ADR-003, **ADR-003 wins**. All values below are **historical**.

**Scope.** This file governs the **directory shell**: the homepage `/`, the prefecture/destination indexes, and the editorial guides. It does **not** replace a venue's own tokens. Each venue keeps its own measured palette and voice; the shell supplies the frame around it.

**Source of truth.** Tokens defined here are the only tokens the shell may use. A change here requires a contrast re-check and a re-read of the Override Rules section.

---

## 1. Brand core

| | |
|---|---|
| **Name** | Nastaz Guide |
| **Positioning** | Ο ήσυχος οδηγός για την ελληνική περιφέρεια. Editorial, όχι marketplace. |
| **Reference peers** | Monocle · Kinfolk · Cereal Magazine · Wallpaper City Guides |
| **Anti-peer** | Tripadvisor, Booking, Yelp, generic travel aggregators |
| **Promise** | Δείχνουμε λίγα, με λόγο. Κάθε λήμμα είναι επιλογή, όχι αποτέλεσμα αναζήτησης. |
| **What it is** | Πλαίσιο που κάνει κάθε επιλεγμένο venue να ξεχωρίζει |
| **What it is not** | Κατάλογος με αστέρια, ranking, ή «best of» λίστες |

---

## 2. Colour — Modern Swiss Editorial

High-contrast, light, crisp. The signature colour is **editorial red** — reserved for numbers, small badges, active filters, primary CTA. Never as a page surface.

| Token | Hex | Role | Contrast measured | Notes |
|---|---|---|---|---|
| `--c-surface` | `#F8F8F6` | Page base | — | Καθαρό, φωτεινό off-white |
| `--c-surface-2` | `#FFFFFF` | Elevated cards | — | Καθαρό λευκό, όχι «σχεδόν» |
| `--c-border` | `#E4E4E0` | 1px dividers | — | Δομικό, όχι prominence |
| `--c-ink` | `#121212` | Body, headings | **17.62** on surface (AAA) | Βαθύ μαύρο, μέγιστη ευκρίνεια |
| `--c-muted` | `#666660` | Eyebrow, meta | **5.43** on surface (AA) | Μόνο για meta, ποτέ μόνο |
| `--c-sign` | `#D92B2B` | `ΝΟ. 01` badge, `01/02/03` numbers, active filter, CTA | **4.56** on surface (AA) | Κοφτό editorial κόκκινο |
| `--c-sign-ink` | `#FFFFFF` | Text on red | **4.85** on sign (AA) | Μόνο filled surfaces |

**Rules**
- `#D92B2B` appears **only** in: `ΝΟ. 01` badge, list numbers, active filter underline, primary CTA. **Nowhere else.**
- Text on sign = white (`#FFFFFF`), contrast 4.85 — AA.
- Muted is never the only carrier of information.
- Border is structure, not prominence.

**Whitespace first, dividers second.** Ο οδηγός χωρίζει ενότητες με χώρο. 1px `--c-border` μόνο όπου υπάρχει πραγματική διάκριση.

---

## 3. Typography — Greek-verified stack

**Current stack (not locked — visual brand is open, pending a new brand ADR, 2026-12-07):** three fonts, all verified via Google Fonts metadata API for Greek coverage. Any replacement must pass the same Greek-coverage check.

| Role | Family | Weights | Greek | Rationale |
|---|---|---|---|---|
| **Display** | **Sofia Sans Extra Condensed** | 700, 800 | ✅ | Bold condensed uppercase για editorial τίτλους όπως `ΠΟΥ ΠΑΜΕ ΜΕΤΑ;` / `ΒΥΤΙΝΑ` |
| **Body / UI** | **Manrope** | 400, 500, 600, 700 | ✅ | Clean, σύγχρονο, humanist mobile reading |
| **Mono / Data** | **JetBrains Mono** | 500, 600 | ✅ | Tabular numbers για badges, counts, timestamps, hours |

**Rejected for Greek reasons:**
- **Oswald**, **Plus Jakarta Sans**, **Playfair Display**, **Cormorant Garamond**, **Spectral** — κανένα δεν έχει Greek subset
- **Literal Serif** — ασφαλές αλλά όχι τώρα Swiss

**Type scale — mobile-first with fluid clamps (`clamp(min, preferred, max)`):**

| Token | Size | Usage |
|---|---|---|
| `--fs-100` | 0.75rem / 12px | Eyebrows, badges (mono) |
| `--fs-200` | 0.8125rem / 13px | Meta, tabs, secondary |
| `--fs-300` | 0.9375rem / 15px | Body small |
| `--fs-400` | clamp(1rem, 1.125rem) | Body |
| `--fs-500` | clamp(1.25rem, 1.5rem) | Section heads, list titles |
| `--fs-600` | clamp(1.75rem, 2.5rem) | Hero card title |
| `--fs-700` | clamp(2.5rem, 4.5rem) | Medium display |
| `--fs-800` | clamp(3.5rem, 6rem) | Homepage `ΠΟΥ ΠΑΜΕ ΜΕΤΑ;` |

**Tracking:**
- `--tracking-display: -0.02em` (condensed uppercase needs tight)
- `--tracking-eyebrow: 0.14em` (small uppercase meta)

**Line-height:**
- `--lh-tight: 0.95` (display uppercase)
- `--lh-snug: 1.1` (headings)
- `--lh-body: 1.55` (reading)

**Rules**
- **Uppercase**: ONLY display fonts (`Sofia Sans Extra Condensed`), and ONLY for hero/section numerics/eyebrows. Never uppercase for Greek body text (loses accents).
- **Sentence case** για body, list titles, paragraphs.
- **No uppercase Greek** with tonos: χρησιμοποιούμε `normalize('NFD').replace(/\p{M}/gu, '')` πριν το `toUpperCase()` για όλα τα eyebrows.
- **Every font must prove Greek** before it enters the token file. Validation: fetch `https://fonts.googleapis.com/css2?family=<name>&display=swap` with a real browser User-Agent and count `greek` blocks. Zero = reject.
- **Display** = `font-family: var(--font-display); text-transform: uppercase; letter-spacing: -0.02em; line-height: 0.95`.
- **Data / counts / timestamps** = `font-family: var(--font-mono); font-variant-numeric: tabular-nums`.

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

## 5. Layout — Modern Swiss numbered mobile homepage

Ο **Phase D** χτίζει πλέον numbered Swiss editorial — όχι carousels, όχι pills. **Zero empty states.**

**Mobile homepage — δομή (top-to-bottom):**

```
┌──────────────────────────────────────┐
│ NASTAZ GUIDE           [menu]     │ ← sticky 56px, 1px border-bottom
├──────────────────────────────────────┤
│ ΤΕΥΧΟΣ 01 · ΑΡΚΑΔΙΑ                  │ ← eyebrow (mono, uppercase)
│ ┌──────────────────────────────────┐ │
│ │ ΠΟΥ ΠΑΜΕ ΜΕΤΑ;                   │ │ ← display 800, 56-96px, uppercase
│ └──────────────────────────────────┘ │
│ Πού να φας, πού να μείνεις,          │ ← deck (body, 36ch max)
│ πώς να περπατήσεις.                  │
├──────────────────────────────────────┤
│ Όλα 1 │ Φαγητό 1                   │ ← filter tabs, active = red underline
├──────────────────────────────────────┤
│ [ΦΩΤΟ: Βυτίνα 16:9 ή 4:3]  [ΝΟ. 01] │ ← hero-feature card
│ Αρκαδία                              │ ← kicker (mono)
│ ΒΥΤΙΝΑ                               │ ← display 28-40px uppercase
│ Πού να φας, πού να μείνεις...        │ ← deck (muted)
├──────────────────────────────────────┤
│ Στάσεις                                │ ← section-head (display 500)
├──────────────────────────────────────┤
│ 02 [thumb] Βυτίνα · Φαγητό           │ ← numbered-item
│           Η ΠΑΛΙΑ ΒΥΤΙΝΑ             │   display 20-24px
│           4.2★ · 1273 κριτικές       │   body 13px
├──────────────────────────────────────┤
│ Οδηγοί                                 │
├──────────────────────────────────────┤
│ 03 [thumb] Βυτίνα · Elati · Δημητσάνα│
│           ΒΥΤΙΝΑ, ΑΡΚΑΔΙΑ: ΟΔΗΓΟΣ... │
├──────────────────────────────────────┤
│ Nastaz Guide                      │ ← footer
│ Ο οδηγός για όσα αξίζει...           │
│ © 2026 · Nastazio                    │
└──────────────────────────────────────┘
```

**Zero empty states — Pilot-First:**
- **Category pills/tabs**: εμφανίζονται ΜΟΝΟ αν ≥ 1 venue ανά κατηγορία. 1 κατηγορία → 1 tab «Όλα 1» + label. 2+ → tabs με counts.
- **Prefecture picker**: floor to plain label όταν 1 prefecture.
- **Hero**: χρησιμοποιεί destination αν 1 destination, αλλιώς prefecture, αλλιώς «Ο οδηγός».
- **Numbered list**: **ΠΑΝΤΑ rendered** όταν venues.length ≥ 1, **ΠΟΤΕ** «coming soon».

**Desktop ≥1024px:**
- Hero-feature: 16:9 πλήρους πλάτους
- Cover title: `clamp(4.5rem, 6vw, 8rem)`
- Numbered list thumb: 96×96

**Components — historical only (R-029):**

The directory site these belonged to was deleted under ADR-002; the root is now a `302` to the magazine. Kept as a record of the abandoned pattern, not as a build target.

- `FilterTabs.astro` — dynamic tabs
- `HeroFeatureCard.astro` — big lead card με `ΝΟ. 01` badge + 4:3 image
- `NumberedList.astro` — `02, 03, ...` numbered items με thumbnail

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
| Header wordmark | **Shell** | The site header inside a venue page shows the **venue name**, not «Nastaz Guide». |
| Footer attribution | **Shell** | Footer **always** shows a breadcrumb: `Αρκαδία / Βυτίνα / <venue>` plus a subtle `Nastaz Guide` line. |
| Photo treatment | **Venue** | No grain, no filter, no overlay from shell |
| Scroll-reveal motion | **Venue** | Shell's motion rules do not apply inside the venue |

### The reverse: what the venue may **not** do

- It may not remove the breadcrumb in the footer. The breadcrumb is a trust marker — it tells the guest they are on a directory, not a standalone site.
- It may not remove the `Nastaz Guide` line from the footer. It is the only visible link back to the guide.
- It may not use an animation that breaks the shell's `prefers-reduced-motion` contract if the page has a `Nastaz Guide` line at the bottom (i.e. it must respect reduced motion too).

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

## 10. Contrast verification — measured, Modern Swiss

Όλα τα ratios υπολογίστηκαν με WCAG 2.1 relative luminance (script: `python3 -c` στο repo).

| Pair | Ratio | AA (4.5) | AAA (7.0) |
|---|---|---|---|
| **ink `#121212` on surface `#F8F8F6`** | **17.62** | ✅ | ✅ |
| ink on surface-2 `#FFFFFF` | 18.73 | ✅ | ✅ |
| **sign `#D92B2B` on surface** | **4.56** | ✅ | — |
| **sign-ink `#FFFFFF` on sign** | **4.85** | ✅ | — |
| **muted `#666660` on surface** | **5.43** | ✅ | — |
| muted on surface-2 | 5.78 | ✅ | — |
| border on surface | 1.20 | — | — |

**Allowed / forbidden**
- **Muted** (`5.43`) is AA for **normal text** — but never the sole carrier of information. Always paired with a label.
- **Sign as text on surface** (`4.56`) is AA by a hair — works for `ΝΟ. 01` badges and small list numbers. **Not** used as a body text colour for paragraphs.
- **Sign as fill** (`4.85` with white text) is AA for CTA buttons and badges — OK.
- **Border** (`1.20`) is decorative only; no text on it.

**Verification command:**
```bash
python3 - <<'PY'
def lum(h):
    h = h.lstrip('#'); r,g,b = [int(h[i:i+2],16)/255 for i in (0,2,4)]
    ch = lambda v: v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4
    r,g,b = ch(r),ch(g),ch(b)
    return 0.2126*r + 0.7152*g + 0.0722*b
def cr(c1,c2):
    l1,l2 = lum(c1), lum(c2)
    if l1<l2: l1,l2 = l2,l1
    return (l1+0.05)/(l2+0.05)
for name,a,b in [('ink/surface','#121212','#F8F8F6'),('sign/surface','#D92B2B','#F8F8F6'),('white/sign','#FFFFFF','#D92B2B'),('muted/surface','#666660','#F8F8F6')]:
    print(f'{name:20s} {cr(a,b):5.2f}')
PY
```

---

## 11. What exists today, what changes

| | Today | After this file |
|---|---|---|
| Shell tokens | Vytina's palette (measured for the venue) | Warm Parchment (this file) |
| Shell fonts | Literata + Inter (ADR-003) | Literata + Source Sans 3 |
| Venue tokens | Vytina's palette by inherit | **Unchanged** — each venue keeps its own `design-tokens.md` |
| Footer on venue pages | Venue brand only | Venue brand + breadcrumb + `Nastaz Guide` line |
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

## 14. Palette cross-check — historical note

**Superseded (v2.0).** Η παλέτα της v1.2 (Warm Parchment) απορρίφθηκε μετά την απόφαση Modern Swiss Editorial. Το `#FCF8F0` parchment αντικαταστάθηκε από `#F8F8F6` surface.

Η ουσία της απόφασης: το Warm Parchment ήταν** «ζεστό βιβλίο του 2026»**, το Modern Swiss είναι **«περιοδικό του μέλλοντος»** — light, crisp, high-contrast. Και τα δύο είναι editorial, αλλά μόνο το δεύτερο ταιριάζει με numbered Swiss lists.

**Τι κρατάμε από το Dribbble reference (`#F0F0E8`, `#101010`, `#303030`):**
- High-contrast, editorial restraint: ✅ κρατήθηκε
- No gradients, no glass, no bento: ✅ κρατήθηκε
- **Αλλαγή:** η signature έγινε `#D92B2B` (editorial red) αντί χωρίς signature. Το Warm Parchment δεν είχε signature στο Dribbble.

---

## 15. Follow-up tasks (this contract does not implement them)

1. Rename `template/src/styles/tokens.css` → shell tokens (this file) + per-venue override block.
2. Rebuild each venue with shell tokens kept out of its page: verify by inspecting computed styles, not just by reading files.
3. Add the footer breadcrumb `Αρκαδία / Βυτίνα / <venue>` plus the `Nastaz Guide` line to `template/src/components/Footer.astro`.
4. Build the `/` homepage from §5 and §13 — needs `dir.homepage` audit rules.
5. Build `/arkadia/` and `/arkadia/vytina/` index pages from §13.5.
6. Re-run contrast verification (§10) if any token changes.

Nothing in this list is written yet. The contract comes first.

---

**Status:** contract v1.2 — editorial voice + pilot-first + Dribbble cross-check, 2026-12-03.
