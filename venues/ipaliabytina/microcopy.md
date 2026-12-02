# Η Παλιά Βυτίνα — Microcopy v1 (EL / EN)

Rules that govern every string below:

1. **Voice:** host, not sommelier — Guide + Friend archetype (`brand-direction.md` §2).
2. **Plain over clever.** If a guest is on a phone in the car on the way up, the string must work at a glance.
3. **Never hide a charge.** Any extra is stated before the decision, not after.
4. **No adjectives stacking.** One word of character, one word of fact.
5. **Greek is written first, English is a translation** — never machine-shaped.
6. **Buttons are verbs of the guest's intent**, not system verbs (`Κράτηση`, not `Υποβολή`).
7. Every string has a **stable key** so Astro i18n and the SKOS taxonomy stay in sync.

---

## 1. Global navigation

| key | EL | EN |
|---|---|---|
| nav.home | Αρχική | Home |
| nav.menu | Μενού | Menu |
| nav.private | Ιδιωτική τραπεζαρία | Private dining |
| nav.reserve | Κράτηση | Reserve |
| nav.story | Η ιστορία | Our story |
| nav.contact | Επικοινωνία | Contact |
| nav.lang | EN | ΕΛ |
| nav.open_menu | Μενού | Menu |
| nav.close | Κλείσιμο | Close |

---

## 2. Hero

| key | EL | EN |
|---|---|---|
| hero.eyebrow | Βυτίνα · Αρκαδία | Vytina · Arcadia |
| hero.h1 | **Το παλιό τραπέζι της Αρκαδίας** | The old table of Arcadia |
| hero.sub | Αντίκες, φωτιά και η κουζίνα του βουνού — όπως ήταν. | Antiques, fire and mountain cooking — as it was. |
| hero.cta_primary | **Κράτηση τραπεζιού** | Reserve a table |
| hero.cta_secondary | Δες το μενού | See the menu |
| hero.meta_hours | Ανοιχτά καθημερινά · 12:00–23:00 | Open daily · 12:00–23:00 |
| home.dishes_h2 | Τρία πιάτα που λένε την ιστορία. | Three dishes that tell the story. |
| home.quote | «εστιατόριο από άλλη εποχή» | “a restaurant from another era” |
| hero.meta_rating | ★ 4,7 στο Google · 1.671 κριτικές | ★ 4.7 on Google · 1,671 reviews |

---

## 3. Booking form

| key | EL | EN |
|---|---|---|
| book.title | **Κράτηση τραπεζιού** | Reserve a table |
| book.intro | Πες μας πότε και πόσοι — θα σου απαντήσουμε τηλεφωνικά ή με email. | Tell us when and how many — we'll confirm by phone or email. |
| book.field.name | Όνομα | Name |
| book.field.phone | Τηλέφωνο | Phone |
| book.field.email | Email *(προαιρετικό)* | Email *(optional)* |
| book.field.date | Ημερομηνία | Date |
| book.field.time | Ώρα | Time |
| book.field.guests | Άτομα | Guests |
| book.field.notes | Κάτι που πρέπει να ξέρουμε; | Anything we should know? |
| book.placeholder.notes | Αλλεργίες, καρότσι, τραπέζι δίπλα στο τζάκι… | Allergies, pushchair, table by the fire… |
| book.help.time | Οι ώρες κουζίνας τελειώνουν 22:30. | The kitchen closes at 22:30. |
| book.help.guests | Για πάνω από 8 άτομα δες την **ιδιωτική τραπεζαρία**. | For more than 8 guests see **private dining**. |
| book.cta | **Στείλε αίτημα** | Send request |
| book.cta_loading | Στέλνουμε… | Sending… |
| book.or_call | Ή τηλεφώνησε: **27450 22190** | Or call: **+30 27450 22190** |

---

## 4. Validation & errors

Calm, specific, never blaming.

| key | EL | EN |
|---|---|---|
| err.required | Χρειαζόμαστε αυτό το πεδίο. | We need this field. |
| err.phone | Το τηλέφωνο δεν φαίνεται σωστό. | That phone number doesn't look right. |
| err.email | Το email δεν φαίνεται σωστό. | That email doesn't look right. |
| err.date_past | Διάλεξε ημερομηνία από σήμερα και μετά. | Please pick today or later. |
| err.guests_range | Από 1 έως 8 άτομα εδώ. | From 1 to 8 guests here. |
| err.network | Κάτι δεν πήγε καλά. Δοκίμασε ξανά ή τηλεφώνησέ μας στο 27450 22190. | Something went wrong. Try again or call us on +30 27450 22190. |
| err.server | Το αίτημα δεν πέρασε. Το κρατήσαμε όμως — θα σε πάρουμε εμείς. | The request didn't go through, but we kept it — we'll call you. |
| err.404.title | Αυτή η σελίδα δεν υπάρχει. | This page doesn't exist. |
| err.404.body | Μάλλον παλιός σύνδεσμος. Το τραπέζι όμως είναι εδώ. | Probably an old link. The table is still here. |
| err.404.cta | Πίσω στην αρχική | Back home |

---

## 5. Success & confirmation

| key | EL | EN |
|---|---|---|
| ok.title | **Ευχαριστούμε, {name}.** | **Thank you, {name}.** |
| ok.body | Λάβαμε το αίτημα για **{guests} άτομα, {date} στις {time}**. Θα το επιβεβαιώσουμε τηλεφωνικά. | We received your request for **{guests} guests on {date} at {time}**. We'll confirm by phone. |
| ok.expectation | Το φαγητό βγαίνει με τη σειρά της κουζίνας — μη βιάζεσαι. | Food comes out at the kitchen's pace — no need to rush. |
| ok.price_note | Στο τραπέζι: ψωμί & κουβέρ **{price}€/άτομο**, ενημερωμένα πριν την παραγγελία. | At the table: bread & cover **€{price} per person**, stated before you order. |
| ok.cta | Δες το μενού | See the menu |

---

## 6. Menu page

| key | EL | EN |
|---|---|---|
| menu.title | **Μενού** | **Menu** |
| menu.intro | Ό,τι φέρνει η εποχή στο βουνό. Ρώτα τον σερβιτόρο τι έχει σήμερα. | What the season brings to the mountain. Ask what's on today. |
| menu.eyebrow | Μενού | Menu |
| menu.soon | Έρχεται σύντομα. | Coming soon. |
| menu.filter.all | Όλα | All |
| menu.filter.starters | Ορεκτικά | Starters |
| menu.filter.mains | Κυρίως | Mains |
| menu.filter.fire | Στη φωτιά | From the fire |
| menu.filter.sweet | Γλυκά | Sweets |
| menu.filter.wine | Κρασί | Wine |
| menu.label.local | Ντόπιο | Local |
| menu.label.seasonal | Εποχιακό | Seasonal |
| menu.label.vegetarian | Χωρίς κρέας | Vegetarian |
| menu.note.allergens | Για αλλεργίες, ρώτησέ μας πριν παραγγείλεις. | For allergies, ask us before ordering. |
| menu.note.prices | Τιμές σε ευρώ, με ΦΠΑ. | Prices in euro, VAT included. |
| menu.empty | Αυτή η κατηγορία είναι άδεια σήμερα. | This category is empty today. |

---

## 7. Price transparency block

Placed on the menu page **and** in the booking confirmation.

| key | EL | EN |
|---|---|---|
| price.title | Τι χρεώνεται στο τραπέζι | What's charged at the table |
| menu.price_range | €20–35 το άτομο, χωρίς κρυφές χρεώσεις. | €20–35 per person, no hidden charges. |
| menu.price_title | Τι χρεώνεται στο τραπέζι | What's charged at the table |
| menu.price_note | Δεν υπάρχουν κρυφές χρεώσεις. Ό,τι βλέπεις εδώ, το βλέπεις και στον λογαριασμό. | No hidden charges. What you see here is what you see on the bill. |
| price.bread | Ψωμί & κουβέρ | Bread & cover |
| price.per_person | ανά άτομο | per person |
| price.note | Δεν υπάρχουν κρυφές χρεώσεις. Ό,τι βλέπεις εδώ, το βλέπεις και στον λογαριασμό. | No hidden charges. What you see here is what you see on the bill. |

---

## 8. Private dining

| key | EL | EN |
|---|---|---|
| private.title | **Ιδιωτική τραπεζαρία** | **Private dining** |
| private.eyebrow | Ιδιωτική τραπεζαρία | Private dining |
| private.h2 | Ένα δωμάτιο για 8–20 άτομα. | A room for 8–20 guests. |
| private.p1 | Δικό σας τραπέζι, δικό σας σερβίρισμα. Για εταιρικά, βαφτίσια, γενέθλια — πες μας την περίσταση. | Your table, your service. For company dinners, christenings, birthdays — tell us the occasion. |
| private.intro | Ένα δωμάτιο με αντίκες, για 8–20 άτομα. Δικό σας τραπέζι, δικό σας σερβίρισμα. | A room of antiques, for 8–20 guests. Your table, your service. |
| private.capacity | 8–20 άτομα | 8–20 guests |
| private.min_spend | Ελάχιστη κατανάλωση: {amount}€ | Minimum spend: €{amount} |
| private.cta | **Ρώτησε για διαθεσιμότητα** | Ask about availability |
| private.note | Για εταιρικά, βαφτίσια, γενέθλια — πες μας την περίσταση. | For company dinners, christenings, birthdays — tell us the occasion. |

---

## 9. Story page

| key | EL | EN |
|---|---|---|
| story.eyebrow | Η ιστορία | Our story |
| story.h2 | Ένα σπίτι γεμάτο αντίκες, πέτρα και ζεστό φως. | A house full of antiques, stone and warm light. |
| story.h1 | **Εδώ τα πράγματα έμειναν όπως ήταν** | Here, things stayed as they were |
| story.p1 | Οι αντίκες δεν είναι διακόσμηση. Είναι το ίδιο το δωμάτιο που κρατήσαμε όπως το βρήκαμε. | The antiques aren't decoration. They are the room itself, kept as we found it. |
| story.p2 | Η κουζίνα κοιτάει το βουνό: αγριογούρουνο, κόκορας με χυλοπίτες, μυζήθρα και τρούφα Μαινάλου. | The kitchen looks to the mountain: wild boar, rooster with hilopites, myzithra and Mainalo truffle. |
| story.p3 | Δεν βιαζόμαστε. Ούτε εμείς, ούτε το φαγητό. | We don't rush. Neither do we, nor the food. |

---

## 10. Era teaser (S7)

Seasonal band, driven by `[data-era]`.

| key | EL | EN |
|---|---|---|
| era.winter.title | Το τζάκι άναψε. | The fire is lit. |
| era.eyebrow | Χειμώνας στη Βυτίνα | Winter in Vytina |
| era.line | Το τζάκι άναψε. | The fire is lit. |
| era.winter.body | Χειμώνας στη Βυτίνα: κόκορας με χυλοπίτες, Μοσχοφίλερο, ζεστό δωμάτιο. | Winter in Vytina: rooster with hilopites, Moschofilero, a warm room. |
| era.summer.title | Καλοκαίρι στο βουνό. | Summer on the mountain. |
| era.summer.body | Δροσιά, χόρτα του βουνού, τραπέζι μετά το μονοπάτι. | Cool air, mountain greens, a table after the trail. |
| era.switch_winter | Δες τον χειμώνα | See winter |
| era.switch_summer | Δες το καλοκαίρι | See summer |

---

## 11. Contact & footer

| key | EL | EN |
|---|---|---|
| contact.title | **Επικοινωνία** | **Contact** |
| contact.where | Πού | Where |
| contact.when | Πότε | When |
| contact.phone | Τηλέφωνο | Phone |
| contact.address | Επαρχιακή Οδός Βυτίνας, Βυτίνα 220 10, Αρκαδία | Vytina Provincial Road, Vytina 220 10, Arcadia |
| contact.address_label | Διεύθυνση | Address |
| contact.phone_label | Τηλέφωνο | Phone |
| contact.hours_label | Ώρες | Hours |
| contact.hours | Καθημερινά 12:00–23:00 | Daily 12:00–23:00 |
| contact.directions | Οδηγίες χάρτη | Get directions |
| footer.tagline | Το παλιό τραπέζι της Αρκαδίας | The old table of Arcadia |
| footer.social | Ακολούθησέ μας | Follow us |
| footer.instagram | Instagram | Instagram |
| footer.facebook | Facebook | Facebook |
| footer.disambiguation | Η Παλιά Βυτίνα · Βυτίνα Αρκαδίας · Επαρχιακή Οδός Βυτίνας | Η Παλιά Βυτίνα · Vytina, Arcadia · Vytina Provincial Road |
| contact.email | Email | Email |
| footer.legal | © {year} Η Παλιά Βυτίνα | © {year} Η Παλιά Βυτίνα |
| footer.privacy | Απόρρητο | Privacy |
| footer.credit | Φωτογραφίες: ο χώρος μας | Photos: our own room |

---

## 12. Empty / loading / offline states

| key | EL | EN |
|---|---|---|
| state.loading | Φορτώνουμε… | Loading… |
| state.empty_menu | Δεν υπάρχουν πιάτα εδώ αυτή τη στιγμή. | No dishes here right now. |
| state.empty_images | Οι φωτογραφίες έρχονται. | Photos are on their way. |
| state.offline | Χάθηκε η σύνδεση. Δοκίμασε ξανά. | Connection lost. Try again. |
| state.slow | Αργεί λίγο — η κουζίνα δουλεύει. | A little slow — the kitchen is working. |

---

## 13. Email subject lines

| key | EL | EN |
|---|---|---|
| email.confirm.subject | Η κράτησή σου στην Η Παλιά Βυτίνα | Your booking at Η Παλιά Βυτίνα |
| email.reply.subject | Απάντηση στο αίτημά σου | Reply to your request |
| email.thanks.subject | Ευχαριστούμε για την επίσκεψη | Thank you for visiting |
| email.private.subject | Ιδιωτική τραπεζαρία — διαθεσιμότητα | Private dining — availability |

---

## 14. Copy rules checklist (for future edits)

| Check | Rule |
|---|---|
| Button | Starts with a verb the guest would say out loud |
| Error | Says what happened **and** what to do next |
| Money | Any charge appears **before** the action that triggers it |
| Numbers | Greek: comma decimal (`4,7`) · English: dot (`4.7`) |
| Names | Venue always «Η Παλιά Βυτίνα» — never «Παλιά Βυτίνα» alone in a heading |
| Length | Hero sub ≤ 90 chars · button ≤ 22 chars · error ≤ 120 chars |
| Tone | No exclamation marks in the hero; at most one per page elsewhere |
| Forbidden | luxury, exclusive, premium, fine dining, experience, must-visit |

---

## 15. Wiring notes

- Keys map 1:1 to Astro's i18n dictionary: `src/i18n/el.ts`, `src/i18n/en.ts`.
- Menu labels (`menu.label.*`) map to SKOS concepts in `taxonomy.skos.json` (`tag.local`, `tag.seasonal`, `tag.vegetarian`).
- Era teaser strings are selected by `eraKey()` from the current `[data-era]` attribute, not by date alone (the owner can override).
- Prices (`price.bread`, `private.min_spend`) come from one config object — never hardcoded in two places.
