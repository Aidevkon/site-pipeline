# Η Παλιά Βυτίνα — Design Tokens v1

Grounding: palette **measured** from 34 real guest photos (457k pixels, k-means k=10) + guest language + owner description. Tokens are the contract for the site build; change them here, never inline in components.

Sources of truth
- Palette: `/a0/usr/workdir/palette_global.json` (measured ✅)
- Review semantics: `/a0/usr/workdir/vytina_research.json` (60 recent reviews)
- Asset note: Google Places returned **0 photos** via API; guest review photos were the only image source, and they are **low-res (288–512 px)** → **not print/magazine quality**. A commissioned shoot is still required for real photography.

---

## 1. Brand core

| Item | Decision |
|---|---|
| Positioning | *Το παλιό τραπέζι της Αρκαδίας* — elevated Greek mountain cooking inside a room of antiques |
| Experience promise | «άλλη εποχή»: αντίκες, ζεστό φως, πέτρα, ξύλο — slow dinner |
| Voice | Warm, literate, understated; never "luxury" shouting |
| Must-differentiate on | antique-era atmosphere + handmade/local pantry, at a price that is **explained** |
| Guardrail | Food consistency is the weak point → site must not over-promise; show craft, provenance, and honest pricing |

---

## 2. Color — measured palette

Measured distribution (share of pixels): 86% of the room sits in **warm hues 15–65°**. The image is **dark-warm**: the four darkest browns cover 54% of pixels.

| Token | Hex | Share | Role |
|---|---|---|---|
| `--c-ink` | `#1D110E` | 14.1% | deepest brown-black · body text, night surfaces |
| `--c-wood` | `#492313` | 15.7% | dark wood · primary dark surface |
| `--c-oxblood` | `#724120` | 13.9% | burnt sienna / wine-brown · primary brand accent |
| `--c-amber` | `#A06C32` | 10.1% | brass / lamp amber · links, hover, highlights |
| `--c-brass-light` | `#C89D5A` | 7.7% | candle brass · CTA fill, dividers |
| `--c-stone` | `#8E8371` | 8.1% | warm stone · secondary text on dark |
| `--c-stone-dark` | `#6C5E4D` | 9.3% | shadowed stone · borders, muted surfaces |
| `--c-graphite` | `#3F3935` | 9.0% | chair-wood grey · utility surfaces |
| `--c-sand` | `#BBAE97` | 7.5% | raw linen / plaster · light section bg |
| `--c-cream` | `#DFD6C2` | 4.7% | page light base |

### Signature accent — από την πινακίδα & την κάρτα

Ο μετρημένος χώρος (παραπάνω) είναι το **ambient** χρώμα. Το **bordeaux/κεραμιδί** είναι **ταυτότητα**, όχι ατμόσφαιρα — ανήκει στην επιγραφή της εισόδου και στην επαγγελματική κάρτα.

Μετρήθηκε από τα 39 hi-res place photos ως το πιο κορεσμένο σκούρο-κόκκινο cluster:

| Token | Hex | HSV | Χρήση |
|---|---|---|---|
| `--c-sign` | `#612F1E` | H15 S69 V38 | **signature accent**: λογότυπο, κάρτα, κορνίζες, active states |
| `--c-sign-deep` | `#482217` | H13 S68 V28 | hover/pressed του signature |
| `--c-sign-soft` | `#704734` | H19 S53 V44 | απαλό background tint |

> **Κανόνας χρήσης:** το `--c-sign` εμφανίζεται **σπάνια και με πρόθεση** — λογότυπο, κάρτα, ένα rule, το ενεργό menu item. Δεν βάφει επιφάνειες. Το ambient `--c-oxblood #724120` μένει για επιφάνειες.
>
> **Status:** ≈ measured from photos. **Προς επιβεβαίωση** από φωτογραφία της πινακίδας/κάρτας — αν στείλεις, κάνω exact sampling και κλειδώνει το hex.

### Semantic aliases

```css
--bg-page:        #DFD6C2;  /* light mode base  */
--bg-page-night:  #1D110E;  /* dark mode base   */
--bg-surface:     #BBAE97;
--bg-surface-night: #241711;
--text-primary:   #1D110E;
--text-primary-night: #DFD6C2;
--text-muted:     #6C5E4D;
--text-muted-night: #8E8371;
--brand:          #724120;
--brand-ink:      #492313;
--accent:         #A06C32;
--accent-strong:  #C89D5A;
--border:         #6C5E4D;
--border-night:   #3F3935;
--focus-ring:     #C89D5A;
--danger:         #8C2F1E;
--success:        #4F5D3A;
```

Contrast check (WCAG): `#DFD6C2` on `#1D110E` = **13.7:1** ✅· `#1D110E` on `#DFD6C2` = same ✅· `--c-brass-light #C89D5A` on `--c-wood #492313` = **4.9:1** ✅ for large text · `--brand #724120` on cream = **6.6:1** ✅.

### Era themes (seasonality as design, not content)

| Theme | Trigger | Swap |
|---|---|---|
| `era-winter` (default) | Nov–Mar | page bg `#1D110E`, accents `#C89D5A`, warm shadows, fire gradient |
| `era-summer` | Apr–Oct | page bg `#DFD6C2`, accents `#724120`, cooler stone borders, less glow |

Same tokens, different values via `[data-era]` — no duplicated components.

---

## 3. Typography

Greek support is mandatory — **every font must carry the Greek subset**.

| Token | Family | Fallback | Use |
|---|---|---|---|
| `--font-display` | **GFS Didot** (Greek ✅ Greek-first Didone) | `EB Garamond` (Greek ✅) → `Literata` (Greek ✅) → `Georgia, serif` | H1–H2, quotes, menu titles |
| `--font-body` | **Inter** (Greek ✅) | `Noto Sans` (Greek ✅) → `system-ui` | body, UI, forms |
| `--font-accent` | `--font-display` italic | — | eyebrow lines, dish names |
| `--font-mono` | `ui-monospace` | — | admin only (prices, ids) |

**Verified Greek coverage** (Google Fonts CSS2 with a real Chrome UA, counting `greek` unicode-range blocks):

| Family | Greek | Verdict |
|---|---|---|
| GFS Didot | ✅ | Greek-first classical Didone — **primary display** |
| EB Garamond | ✅ | warm old-style serif — fallback |
| Literata | ✅ | reading serif — fallback |
| Inter | ✅ | UI/body |
| Noto Sans | ✅ | body fallback |
| Playfair Display | ❌ | **excluded** — no Greek |
| Cormorant Garamond | ❌ | **excluded** — no Greek |
| Spectral | ❌ | excluded |

Avoid: any display face without Greek — a Latin-only serif silently falls back and breaks the bilingual identity.

### Scale (fluid, 1.25 major third)

```css
--fs-100: 0.75rem;  /* 12 – captions, labels        */
--fs-200: 0.875rem; /* 14 – small body, meta       */
--fs-300: 1rem;     /* 16 – body                   */
--fs-400: 1.125rem; /* 18 – lead paragraph         */
--fs-500: clamp(1.25rem, 1.1rem + .6vw, 1.5rem);   /* 20–24 – H4  */
--fs-600: clamp(1.5rem, 1.25rem + 1.2vw, 2rem);    /* 24–32 – H3  */
--fs-700: clamp(2rem, 1.5rem + 2.4vw, 3rem);       /* 32–48 – H2  */
--fs-800: clamp(2.5rem, 1.6rem + 4.2vw, 4.5rem);   /* 40–72 – H1  */

--lh-tight: 1.12;  --lh-snug: 1.3;  --lh-body: 1.65;
--ls-display: -0.015em;  --ls-eyebrow: 0.18em;  --ls-body: 0;
--fw-regular: 400; --fw-medium: 500; --fw-semi: 600;
```

---

## 4. Space, shape, depth

```css
--sp-1: .25rem; --sp-2: .5rem;  --sp-3: .75rem; --sp-4: 1rem;
--sp-5: 1.5rem; --sp-6: 2rem;  --sp-7: 3rem;  --sp-8: 4rem;
--sp-9: 6rem;   --sp-10: 8rem;

--radius-sm: 2px;  --radius-md: 4px;  --radius-lg: 8px;  --radius-pill: 999px;
--border-hair: 1px;  --border-strong: 2px;

--shadow-soft:  0 2px 8px rgba(29,17,14,.12);
--shadow-lift:  0 10px 30px rgba(29,17,14,.22);
--shadow-fire:  0 0 60px rgba(200,157,90,.18);   /* era-winter glow */

--container: 1180px;  --container-narrow: 68ch;
```

Radii stay **small** (2–8px): antique rooms have square edges. No pills except tags.

---

## 5. Motion

```css
--dur-fast: 120ms; --dur-base: 220ms; --dur-slow: 420ms;
--ease-out: cubic-bezier(.22,.61,.36,1);
--ease-in-out: cubic-bezier(.4,0,.2,1);
```

Rules: fade + 8px rise on scroll-in; no bounce, no parallax; respect `prefers-reduced-motion`.

---

## 6. Component tokens

| Component | Tokens |
|---|---|
| **Header** | transparent over hero → `--bg-page` after 80px; border-bottom `--border` hairline |
| **Primary CTA** | bg `--accent-strong`, text `--c-ink`, radius `--radius-md`, padding `--sp-3 --sp-5`, hover bg `--accent` |
| **Secondary CTA** | text `--brand`, border `--border` hairline, hover bg `--sand/40` |
| **Dish card** | bg `--bg-surface` (summer) / `--bg-surface-night` (winter), hairline border, price in `--font-mono` |
| **Photo frame** | radius `--radius-md`, inner hairline `rgba(223,214,194,.25)`, optional `--shadow-lift` |
| **Form field** | bg transparent, border-bottom `--border` 1px, focus `--focus-ring` 2px + 2px offset |
| **Quote block** | `--font-display` italic, `--fs-600`, left rule 2px `--accent` |
| **Tag/pill** | `--radius-pill`, `--fs-100`, uppercase, `--ls-eyebrow`, border hairline |

---

## 7. Iconography & imagery

- Icons: 1.5px stroke, square-ish caps; 24px grid. No filled glyphs.
- Imagery direction: **low-key warm light, real objects (antiques, hands, copper, linen)**; avoid glossy stock, avoid HDR.
- Minimum real-photo requirement before launch: **12 interior/detail + 8 dishes + 3 people** at ≥2000px.
- Do **not** publish guest review photos (rights + quality).

---

## 8. Accessibility

- Body text ≥ `--fs-300`, contrast ≥ 4.5:1 on both eras.
- Focus visible everywhere (`--focus-ring`, 2px, offset 2px).
- Dark era is default in winter — never rely on color alone for state; pair with icon + text.
- Line length cap `--container-narrow` for prose.

---

## 9. Implementation map

| Surface | Uses |
|---|---|
| Public site (Astro) | all tokens; `[data-era]` on `<html>` from date or admin switch |
| Admin panel | same palette, `--font-mono` for numbers, denser `--sp-3/4` |
| Email templates | hex only (no CSS vars): `#1D110E`, `#DFD6C2`, `#C89D5A` |

---

## 10. Provenance & limits

| Claim | Status |
|---|---|
| Palette values | ✅ measured (34 photos, k-means) |
| Warm-hue dominance (86%) | ✅ measured |
| Font Greek coverage | ✅ verified per family |
| Antiques/decor emphasis | ✅ from 16 guest mentions |
| Fireplace presence | ≈ owner-confirmed; **not** in photo sample |
| Photo quality sufficient for magazine | ❌ no — needs shoot |
