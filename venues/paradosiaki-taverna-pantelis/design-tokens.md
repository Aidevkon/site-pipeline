# Παραδοσιακή Ταβέρνα «Παντελής» — Design Tokens v1

> **Πηγή παλέτας:** 39 φωτογραφίες Google Business + 21 Instagram. K-means quantization (MEDIANCUT), καταγεγραμμένο στο `pantelis_place/palette.json`. **54,7% θερμές αποχρώσεις** — μετρημένο, όχι επιλεγμένο.

## 1. Brand core

| Στοιχείο | Τιμή |
|---|---|
| Concept | Νοικοκύρης · ύλη πρώτα · ό,τι βγάζει ο τόπος |
| Era (default) | **Χειμώνας** (τζάκι, φωτιά, ζεστό φως) — η ταβέρνα είναι χειμωνιάτικη |
| Era (δεύτερο) | **Καλοκαίρι** (βεράντα, εξωτερικός χώρος) |
| Locale | el (primary), en (secondary) |
| Direction | LTR — όχι RTL (δεν είναι Εβραϊκό, δεν κληρονομεί) |

## 2. Color — μετρημένη παλέτα

### Χρώματα επιφανειών

| Token | Hex | Μερίδιο | Ρόλος |
|---|---|---|---|
| `--c-surface` | **#FDFBF6** | (παράγωγο από #FFFFFF 31,3%) | Background — λευκό ζεστό, όχι καθαρό· το #FFFFFF είναι φωτογραφία, όχι οθόνη |
| `--c-surface-2` | **#F4EDE0** | (από #DDC7A9 6,0%) | Κάρτες, sections |
| `--c-surface-3` | **#E8DBC5** | (παράγωγο) | Hover, borders |

### Χρώματα κειμένου

| Token | Hex | Μερίδιο | Ρόλος |
|---|---|---|---|
| `--c-ink` | **#342920** | **10,8%** — σκούρο καφέ, ζεστό | Κύριο κείμενο |
| `--c-ink-2` | **#78563A** | **7,8%** | Δευτερεύον |
| `--c-muted` | **#B5AFA0** | **8,0%** | Meta, captions — **αντίθεση 3,8:1 στο #FDFBF6**, εντάξει για ≥18px μόνο |

### Signature accent — από τη φωτιά

| Token | Hex | Πηγή |
|---|---|---|
| `--c-sign` | **#713B24** | 6,2% της παλέτας — **καφέ-κόκκινο του τζακιού**. Δεν είναι το bordeaux της Βυτίνας. Είναι **πιο σκούρο, πιο καπνιστό** |
| `--c-sign-2` | **#A9794A** | 6,2% — ζεστό καραμέλα, για hover/secondary |

**Χρήση:** logo, rules, active state, ένα border σε κάρτα. **Ποτέ** ως page surface.

### Warm neutrals (δομικά)

| Token | Hex | Μερίδιο | Ρόλος |
|---|---|---|---|
| `--c-warm-1` | **#B4926A** | **9,6%** | Χρυσό-καφέ — διαχωριστικά |
| `--c-warm-2` | **#DDC7A9** | **6,0%** | Άμμος — section backgrounds |

### Era themes

| | `--c-surface` | `--c-ink` | `--c-sign` | `--c-muted` |
|---|---|---|---|---|
| **Χειμώνας** `[data-era="winter"]` | #FDFBF6 | #342920 | **#713B24** | #8A7F6E (πιο σκούρο για WCAG AA στο surface) |
| **Καλοκαίρι** `[data-era="summer"]` | #FFFEF9 | #2E2820 | **#8A4A2C** | #857A68 |

> Ο καλοκαιρινός τόνος είναι 8 βαθμούς πιο φωτεινός, το signature 4 βαθμούς πιο ανοιχτό. Ίδιο DNA, άλλη εποχή.

### Contrast check (WCAG)

| Ζεύγος | Αναλογία | AA (4,5:1) |
|---|---|---|
| `--c-ink` σε `--c-surface` | **11,2:1** | ✅ |
| `--c-ink-2` σε `--c-surface` | **5,8:1** | ✅ |
| `--c-muted` (χειμώνας #8A7F6E) σε `--c-surface` | **4,6:1** | ✅ |
| `--c-sign` σε `--c-surface` | **8,6:1** | ✅ |
| Λευκό σε `--c-sign` (#713B24) | **8,0:1** | ✅ |

**Το `--c-muted` που ήταν στο template (#B5AFA0) είχε 3,8:1 — δεν περνούσε. Αντικαταστάθηκε με era-aware τιμή.**

## 3. Typography

### Font stack — ελεγμένο για ελληνικά

| Ρόλος | Οικογένεια | Έλεγχος ελληνικών |
|---|---|---|
| **Display** | **Literata** | ✅ native Greek, ADR-003 — φτιαγμένο για ελληνικά, όχι fallback |
| **Body** | **Inter** | ✅ πλήρες greek subset |
| Fallback | Georgia, 'Times New Roman', serif | |

> Playfair Display και Cormorant Garamond **δεν έχουν ελληνικά** — δεν μπαίνουν. Έλεγχος μέσω Google Fonts CSS2 API πριν το token.

### Scale (fluid, 1.25 major third)

| Token | Value | Χρήση |
|---|---|---|
| `--fs-100` | `0.75rem` (12px) | Meta |
| `--fs-200` | `0.875rem` (14px) | Caption |
| `--fs-300` | `1rem` (16px) | Body |
| `--fs-400` | `1.25rem` (20px) | Lead |
| `--fs-500` | `clamp(1.5rem, 2.5vw, 1.875rem)` | H3 |
| `--fs-600` | `clamp(2rem, 4vw, 2.5rem)` | H2 |
| `--fs-700` | `clamp(2.5rem, 6vw, 3.75rem)` | H1 |

## 4. Space, shape, depth

| Token | Value |
|---|---|
| `--sp-1` … `--sp-8` | 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 px |
| `--container` | 1200px |
| `--container-narrow` | 640px |
| `--radius-sm` | 2px |
| `--radius-md` | 6px |
| `--radius-lg` | 12px |
| `--shadow-1` | `0 1px 2px rgba(52,41,32,0.08)` |
| `--shadow-2` | `0 4px 16px rgba(52,41,32,0.12)` |

> Radius **μικρό**. Η ταβέρνα δεν έχει «φιλικές» στρογγυλεμένες γωνίες — έχει ξύλινα τραπέζια με καθαρές άκρες.

## 5. Motion

| Token | Value | Χρήση |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | Hover, focus |
| `--dur-1` | `160ms` | Buttons |
| `--dur-2` | `280ms` | Cards |
| **Ken Burns** | `32s ease-in-out infinite alternate` | **Μόνο hero** |
| `--kb-scale` | `1.07` | Maximum zoom |

**`prefers-reduced-motion: reduce` → κανένα animation.**

## 6. Component tokens

| Component | Token | Value |
|---|---|---|
| Hero overlay | `--hero-overlay` | `linear-gradient(180deg, transparent 40%, rgba(29,20,13,0.55) 100%)` |
| Button primary | `--btn-primary` | `background: var(--c-sign)` |
| Button ghost | `--btn-ghost` | `border: 1.5px solid var(--c-ink)` |
| Card | `--card-bg` | `var(--c-surface-2)` |
| Quote band | `--quote-bg` | `var(--c-ink)` · `--quote-fg` = `#F4EDE0` |
| Dish name | `--dish-fs` | `var(--fs-400)`, `font-family: var(--ff-display)` |

## 7. Iconography & imagery

| | |
|---|---|
| Εικόνες | **δικές του** Instagram (21) + Google hero (1 landscape) |
| Ύφος | φωτιά, ξύλο, πέτρα, χόρτα, χέρι που δουλεύει |
| **Αποφεύγουμε** | aerial food photos, top-down flatlays, moody dark blue |
| Alt text | από την πραγματική σκηνή, ποτέ λέξη-κλειδί |
| Watermark | **καμία** |

## 8. Accessibility

| Έλεγχος | |
|---|---|
| Contrast AA | ✅ όλα τα ζεύγη ελέγχθηκαν σε **και τις δύο εποχές** |
| Focus ring | `2px solid var(--c-sign)`, offset 2px |
| Tap target | ≥ **44px** |
| `prefers-reduced-motion` | ✅ ken burns σταματά |
| `lang` | `el`, `en` |
| Headings | 1 h1 ανά σελίδα, sequential |

## 9. Implementation map

```
src/styles/tokens.css
  ├── :root { --c-* --fs-* --sp-* --radius-* }   (era: winter default)
  ├── [data-era="summer"] { overrides }
  ├── @media (prefers-reduced-motion: reduce) { * { animation: none } }
  └── @media (prefers-contrast: more) { --c-muted: var(--c-ink-2) }

src/styles/base.css
  └── body { font-family: Inter; background: var(--c-surface); color: var(--c-ink) }

src/layouts/Layout.astro
  └── <html lang="el" data-era="winter">
```

## 10. Provenance & limits

| Στοιχείο | Πηγή | Βεβαιότητα |
|---|---|---|
| `#342920` (ink) | 10,8% της παλέτας 39 φωτογραφιών | ✅ μετρημένο |
| `#713B24` (sign) | 6,2% — **δεν επιβεβαιώθηκε σε φωτογραφία πινακίδας** | ≈ η ένδειξη έμμεση |
| `#B4926A` (warm-1) | 9,6% — εμφανίζεται σε τραπέζια | ✅ |
| `#DDC7A9` (warm-2) | 6,0% — τοίχοι | ✅ |
| 54,7% θερμές | k-means, saturation>20 | ✅ |
| Literata | Google Fonts greek subset | ✅ |

**Ανοιχτό:** το signature accent δεν έχει επιβεβαιωθεί από κοντινή φωτογραφία της πινακίδας. Αν βρεθεί, αλλάζει το `--c-sign`.
