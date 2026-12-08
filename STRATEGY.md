# NASTAZ GUIDE — Strategy & Positioning

> **Status:** Draft for alignment. Every line is a claim we must be able to defend.
> **Companion:** `ADR-001-frame-skin.md` (the architecture decision that implements this strategy).

---

## 1. What it is (one sentence)

**An editorial travel magazine with business footnotes:** each issue is a complete dedication to one region — the villages, food, trails, and history — and every hand-picked venue inside it may be claimed and given a site that looks like it owns it, while the platform quietly owns the frame.

**See `ADR-002-issue-model.md` for the full issue model.** The Issue is the primary entity; the Venue is the footnote.

That sentence contains four deliberate bets. If any one of them is wrong, the product is wrong:

| Bet | What it says | If wrong, then |
|---|---|---|
| **Issue > directory** | A visitor arrives for a region's dedication, not to filter venues | We become a worse TripAdvisor |
| **Editorial > aggregation** | One trusted voice beats 10,000 reviews | We become a worse blog |
| **Frame > custom build** | A venue doesn't need a custom site builder; it needs a good one already built for it | We become a cheap agency |
| **Claim > cold sales** | The venue site exists before the owner says yes; the pitch is "this is already yours" | We become a SaaS with churn |

---

## 2. Who it's for

### The guest (primary audience)

A traveler who is inspired by our handpicked destinations and experiences. They have already decided on the region. They are now planning decisions on **how and why** — what to see, where to eat, where to sleep, what to do. They are not browsing. They are executing.

**They need:** the right answer in one click. **They do not need:** more choice.

### The venue owner (secondary audience)

A taverna, guesthouse, small hotel, or hidden gem with 4.5+ stars on Google, 200+ reviews, good food, and **no website** or a 2012 WordPress that nobody maintains. They know they need a web presence. They don't want a project. They want someone else to have already done it.

**They need:** a site that looks like them. **They do not need:** a CMS, a dashboard, or a monthly bill before they trust us.

### Who it is NOT for

- Chains, franchises, and venues that already have a strong in-house brand team.
- Athens / Thessaloniki city center — **except** specific themed tributes (our model wins on **regional** trust, not urban density).
- Luxury resorts with existing booking engines and photo budgets — **except** specific themed tributes. They mostly don't need us.
- Anyone who wants us to be an OTA. We are not an OTA.

---

## 3. Why it wins

**The gap in the market:**

- TripAdvisor is a review aggregator — it has volume but no editorial voice.
- Greek travel blogs are personal — they have voice but no coverage.
- Restaurant websites are either non-existent or broken.
- Google Business is a listing, not a destination.

**What nobody has built:**

> **A single, trusted, editorial-quality directory for the Greek countryside, where every listed venue has a real site, and every site shares the same frame.**

This is defensible for three reasons:

| Defensibility | Why |
|---|---|
| **Data moat (eventually)** | Verified venues with owner-confirmed menus, photos, hours. Anyone can scrape Google; nobody can scrape a claim |
| **Editorial trust** | One voice, one standard, one filter. The value is the standard, not the volume |
| **Frame leverage** | Every new venue costs near-zero to add (it reuses the same scaffold). This is how we scale |

**Where it does NOT win:**

- Against Airbnb for lodging.
- Against Google for "where is X" lookup.
- Against TripAdvisor for raw review volume.

**Where it wins:** against everything for "I'm going to Vytina this weekend — where do I eat tonight?"

---

## 4. Positioning statement

> **For travelers inspired by handpicked destinations, Nastaz Guide is a magazine where each issue is a complete dedication to one region — the villages, food, trails, and history — and where the venues we write about are given real websites, hand-built, and offered to their owners free until claimed. Unlike TripAdvisor, we publish fewer places, and the ones we publish have a site.**

**Short form (for bios, footers, pitch):**

> **Nastaz Guide — Editorial in the frame, honest in the skin.**

---

## 5. Product principles (what we will and won't do)

1. **Intent > taxonomy.** Homepage answers "where do I eat tonight", not "browse all categories". Filter pills represent actions, not database columns.
2. **One frame, many skins.** Every venue shares layout, spacing, navigation, and JSON-LD. Only palette, typography, imagery, and voice change per venue. This is the (Frame + Skin) split — see ADR-001.
3. **Claim before promise.** A venue page is built from public data. If the owner hasn't claimed it, the page says so, shows the next-place CTA, and never pretends to be official. When the owner claims, the page becomes theirs.
4. **Pilot-first.** No empty states. No "coming soon". No page publishes until it has a venue, a guide, or a real claim.
5. **Seasonality is a parameter, not a footnote.** Who the guest is changes with the season. Our competitors change with the season. Our directory must reflect that.
6. **No SaaS aesthetics.** No gradients, no glass, no bento. Hairlines, condensed type, red badges. The visual language is editorial.
7. **No invented metrics.** If we don't know the price, we don't print a price. If we don't have the menu, we say so. The honesty is the moat.

---

## 6. Business model (direction, not commitment)

**MVP (now):**

- Free directory. The value is editorial trust.
- Claim flow: verified venues get a free "their site" upgrade.
- No transaction fees. No ads. No listing fees yet.

**Later (pilot proves demand):**

- Paid claim: "get your site verified, get a dashboard, get your own domain" — priced per year, per venue.
- Regional sponsorships (a prefecture or destination sponsor).
- Editorial partnerships (bookings, reservations, activity operators).

**What we will NOT do (anti-goals):**

- We will not become a booking engine. We are a directory, not an OTA.
- We will not sell ranking. Editorial ranking is the product.
- We will not display advertising inside a venue page. The venue page is the venue's, not ours.
- We will not accept unverified venues into the directory, even for a fee.

---

## 7. Success metrics (what we measure, and why)

| Metric | What it proves | Target (pilot) |
|---|---|---|
| "Find the right answer" rate | UX validity — did the visitor reach a venue page from `/` in ≤ 2 clicks? | > 60% |
| Claim rate | Business model validity — did a venue owner claim after seeing their page? | > 20% of contacted venues |
| Return visit rate | Editorial trust — do visitors come back per trip? | > 30% |
| Region coverage | Defensibility — how many destinations per prefecture are covered? | 5 destinations in Arkadia |
| Verified share | Quality bar — % of listed venues that are claimed | > 40% |
| Time-to-publish | Scale leverage — how long does a new venue take to publish? | < 30 minutes |

**Anti-metrics (things we deliberately do NOT optimize):**

- Total venues. Fewer, better.
- Total page views. One right answer > ten wrong ones.
- Ad revenue. We don't have ads.

---

## 8. What we are NOT (for anyone who reads this and wants to argue)

| We are not | Why it matters |
|---|---|
| A website builder | We don't sell the tool; we sell the result |
| A booking platform | We don't handle payments, availability, or commissions |
| A TripAdvisor clone | We don't aggregate reviews at scale; we curate venues |
| A generic directory | We don't list everything; we list what passes the bar |
| A SaaS dashboard | The venue owner gets a site, not a login screen |
| A blog or travelogue | We are a **magazine of regions**, not a personal journey. A trip is personal; a region is shared |

---

## 9. Open strategic questions (deliberately unresolved)

These are not bugs; they are decisions we haven't needed to make yet. They will be answered in `PROGRESS.md` when the time comes.

1. **When does the directory stop being free?** After 10 verified venues? After 3 prefectures? After a paid sponsor?
2. **Do verified venues get their own domain?** Probably yes, at a paid tier. Not decided.
3. **Who owns a guide page — the editor or the community?** Currently editor-only. Open to guest editors at scale, never to automatic generation.
4. **How do we handle a venue that refuses to claim?** Keep it listed, mark it unverified forever, or remove it after N months of silence? Current stance: keep it, it is still useful to the guest.
5. **What happens when a venue closes?** Remove the page, redirect the slug to the destination page, keep the data in `_archive/` for research. Not decided operationally.
6. **Who actually pays?** (added 2026-12-08, owner-approved). The microsite model in §6 came from instinct, not evidence, and a countryside taverna without a website is often the customer least willing to pay. The real asset may be the **factory** (research → KB → Writer → checks → site in hours), not the microsites. Candidate payers, all **unverified hypotheses**:

   | # | Payer | What they buy | Anti-goal check (§6) |
   |---|---|---|---|
   | A | **Guesthouses / Airbnb hosts** in the region | A co-branded «guide for my guests» (QR in room, check-in message link) | OK, no ranking sold. **Strongest candidate:** the host already has the «where do we eat?» problem |
   | B | **Municipalities, Region, tourism bodies** | Destination content; an issue as a dedication | Risk to independence; requires explicit «in partnership with» label. Slow decisions |
   | C | **Readers** | Print/PDF issue, subscription, newsletter | Clean. Greek market small → likely complementary |
   | D | **Affiliate** (stays, activities, PDO products) | Commission per booking/sale | Not an OTA, but must be disclosed and **never** influence selection |
   | E | **Brands** (Mantinia wineries, honey, producers, car rental) | Sponsored section or issue | Only with a visible «sponsor» label |
   | F | **Venues** (current §6 model) | Microsite, domain, upkeep | OK. Treat as **upsell**, not core revenue |
   | G | **Other publishers / bodies** (B2B) | The factory itself, white-label | Long-term; needs proven quality first |

   Out of scope: travel packages (stay + food bookings) require a Greek travel-agency licence.

   Structural options, all compatible with ADR-002 (Issue > Guide > Spot): (1) magazine + microsites (today); (2) magazine + **«Guest edition» skin for accommodations** (same guide, host logo + QR, no new content code) — test first; (3) magazine as showcase for selling the factory to municipalities and brands. Microsites survive in every option as an extra product.

   > **⚠️ Research required before any decision (no code for any model until done).** None of A–G is backed by data yet: no prices, market sizes, or funding programmes were researched. Next step: (a) desk research — a `researcher` sub-agent gathers pricing of guest-guide products for hosts, open LEADER/ESPA destination-promotion programmes for Arkadia/Gortynia, and affiliate terms for stays/activities/PDO products, with cited sources; (b) ~2 weeks of conversations — 3 hosts in Vytina/Dimitsana («would you give this guide to your guests? pay €X/year for your name on it?»), the 2 pilot tavernas («is it correct? would you pay to keep it current?»), 1 municipality («is there a destination-promotion budget, and how is it awarded?»), plus reader signals (analytics, saves, prints). The most frequent «yes» picks the model; then §6 is rewritten by the owner.

---

## 10. One-paragraph summary (for the pitch deck, for the investor, for the parent who asks)

> **Nastaz Guide is a magazine of handpicked regions. Each issue is a complete dedication — the villages, the food, the trails, the history — and inside it, the hand-picked venues may be claimed and given a site that looks like it owns it. The magazine justifies the venue; the venue monetizes the magazine. The business model is simple: once we prove editorial trust, verified venues pay for their own domain and dashboard. The competitive moat is not coverage; it is the standard we publish under.**

---

## 11. The Issue model (summary — see ADR-002)

Each issue is a complete editorial dedication to **one region** — Issue 01 is Ορεινή Αρκαδία. The Issue contains 5+ guides (villages, trails, essays), each with `spots[]`. A spot may have a `venueSlug?: string` that links to an external venue microsite (built by `site-pipeline` per ADR-001).

The Issue ships **before** the venues claim. The venue attaches later, as a footnote.

**The product ladder:** L1 (Issue 01) → L2 (+Save) → L3 (+/saved/ list +/issues/ archive) → L4 (+folders + bottom nav) → L5 (+auth + shared trips). Land at L2. Never pretend to be at L4.

**The publishing flow:** Write (weeks) → Publish (days) → Attach venues (days per venue) → Next issue (restart).

See `ADR-002-issue-model.md` for the full decision.

---

*This document is the strategy. The architecture that implements it is in `ADR-001-frame-skin.md` (venue shell) and `ADR-002-issue-model.md` (issue model). Do not edit the strategy without updating all three.*
