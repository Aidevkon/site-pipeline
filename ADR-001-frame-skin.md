# ADR-001 — Frame + Skin (one shell, many venue themes)

| Field | Value |
|---|---|
| **Status** | Accepted (pilot) |
| **Date** | 2026-12-04 |
| **Deciders** | Owner (Aidevkon) + Agent Zero |
| **Supersedes** | nothing |
| **Superseded by** | nothing (yet) |
| **Related** | `STRATEGY.md`, `tinekanes-brand.md`, `AGENTS.md` |

---

## 1. Context

We are building a **directory** for the Greek countryside where every verified venue gets its own branded page. Two tendencies pull in opposite directions:

1. **The directory must feel like one product.** If each venue page looks like a different site, the visitor loses trust the moment they click through from `/` to a venue.
2. **The venue must feel like it owns its page.** The owner will only claim it if it looks like *them*, not like us. A taverna in Vytina does not want a Swiss-editorial shell if its identity is warm, dark, and traditional.

We have also learned — the hard way, three times — that letting each surface define its own CSS system produces drift: the shell redesign and the venue theme diverged in font scale, semantic tokens, and even which element owns the page background. The result was a **visual discontinuity** (a white top bar over a dark body, and a footer that failed contrast) that no individual stylesheet looked wrong on its own (commit `2ddadaf`).

We need one decision that resolves both tensions and prevents the drift from returning.

---

## 2. Decision

**Split the product into two layers. Every page composes from the same Frame, and each venue skins that Frame through a single `data-brand` attribute.**

```
┌──────────────────────────────────────────────┐
│  FRAME  (owned by Tinekanes)                 │
│  ─────────────────────────────────────────   │
│  • top bar         • footer                  │
│  • breadcrumb      • JSON-LD (Restaurant)    │
│  • layout grid     • type scale (global)     │
│  • spacing rules   • @layer order            │
│  • nav toggle      • accessibility baseline  │
└──────────────────────────────────────────────┘
              ▲
              │  composes one
              │
┌──────────────────────────────────────────────┐
│  SKIN  (owned by the venue, via data-brand)  │
│  ─────────────────────────────────────────   │
│  • palette (--bg-page, --text-primary, etc.) │
│  • display font + body font                  │
│  • hero, signature, menu, story images       │
│  • microcopy / voice                         │
│  • era (winter/summer)                       │
└──────────────────────────────────────────────┘
```

### Implementation

| Piece | Lives in | Role |
|---|---|---|
| `tokens.css` (`@layer tokens`) | `tinekanes-shell/src/` | Declares the global `--tk-*` contract (surface, ink, muted, sign, borders, gutters, font stacks, type scale) |
| `shell.css` (`@layer shell`) | `tinekanes-shell/src/` | Owns `.tk-topbar`, `.tk-breadcrumb`, `.tk-footer`, `.tk-venue`, `.tk-venue__nav`, `.tk-venue__next-place` — each with its **own** background and its **own** tokens |
| `ShellTopBar.astro` | `tinekanes-shell/src/` | Thin bar (`TINEKANES GUIDE` + lang toggle). Always present |
| `ShellFooter.astro` | `tinekanes-shell/src/` | Tagline + credit line. Always present |
| `VenueFrame.astro` | `tinekanes-shell/src/` | `<div class="tk-venue" data-brand data-verified>` — the venue's slot. Switches nav vs. next-place CTA |
| `VenueAnchorNav.astro` | `tinekanes-shell/src/` | Verified-only in-page anchors (Menu, Story, Info). Hidden when `data-verified="false"` |
| `template/src/styles/tokens.css` | `template/` | Per-venue measured palette + fonts (the skin) |
| `template/src/tinekanes/*` | `template/` | Copy of the shell package (kept in sync via `scaffold.mjs`) |
| `directory-site/src/tinekanes/*` | `directory-site/` | Same copy — the directory renders the same Frame |

### The two-surface rule (the fix that made this concrete)

- **`body` = `var(--tk-surface)`** (the shell's off-white).
- **`.tk-venue` = `var(--bg-page)`** (the venue's own background).
- **`.tk-breadcrumb` and `.tk-footer` also declare `background: var(--tk-surface)`** — never transparent, never inherited from `body`.

Before this rule, `body` carried the *venue* background and the shell regions were transparent. The result was a white top bar over a dark body and a footer that failed contrast — visually broken, and visible in Playwright computed styles only by contrast, not by class name (commit `2ddadaf`).

### `data-brand`

`data-brand="<slug>"` on the `<body>` or `.tk-venue` wrapper is the *only* switch. It carries:

- which venue's tokens apply (palette, fonts, era)
- whether the page is verified (in-page nav vs next-place CTA)

It does **not** carry layout, spacing, header, footer, or JSON-LD. Those are Frame the venue cannot change.

### `data-verified`

`data-verified="true" | "false"` on `.tk-venue` is the *only* switch that changes the in-page navigation contract:

| State | In-page anchors | Next-place CTA |
|---|---|---|
| `false` (unverified) | hidden | visible |
| `true` (verified) | visible | hidden |

The owner-to-be sees `Επόμενη στάση →` and a claim CTA. Once claimed, the same page shows `Μενού · Η Ιστορία · Πληροφορίες` instead. This is the (Claim > cold sales) bet from `STRATEGY.md` §1, expressed structurally.

---

## 3. Consequences

### Positive (what this decision buys us)

| # | Gain |
|---|---|
| 1 | **One product, many skins.** The visitor always knows they are inside Tinekanes; the owner always knows their page is theirs |
| 2 | **Scale at near-zero cost.** A new venue is one JSON + one palette + one copy of `template/`; the shell does not change |
| 3 | **Drift is prevented by construction.** If a shell change breaks the venue, the fix belongs in one place (`tinekanes-shell/src/`), not in N venue folders |
| 4 | **Auditable claim flow.** `data-verified` is a single attribute; the swap of CTA is a single CSS rule; the audit can prove which state a page is in |
| 5 | **SEO is guaranteed.** JSON-LD lives in the Frame; every venue gets `Restaurant` schema, hours, rating aggregate, `sameAs`. No venue can accidentally drop it |
| 6 | **Contrast is verifiable once, reused everywhere.** The Frame owns the text tokens and the backgrounds; contrast can be audited once per pair, not per page |
| 7 | **The claim pitch is structural.** The site the owner is asked to claim is visibly the same Frame as every other venue; the skin is what makes it theirs |

### Negative (what this decision costs us)

| # | Cost |
|---|---|
| 1 | **A custom venue design must fit the Frame.** A venue that wants a radically different layout (e.g. a 3-column editorial spread) cannot get it without fracturing the model. This is intentional; it is also a boundary we will be asked to break |
| 2 | **The `directory-site` and `template` both carry a copy of `tinekanes-shell`.** Any change must be re-copied (today via `scaffold.mjs` and a manual copy in `directory-site`). This is duplicate state and it must be enforced by a script or it will drift |
| 3 | **Verification lives in CSS, not in JS.** `data-verified` toggling is CSS-only. That is a feature (zero JS) but it means a JS-only environment can render the wrong CTA if the attribute is not set server-side. Acceptable for Astro |
| 4 | **The shell package is not yet an npm package.** It is copied files. Until it becomes `@tinekanes/shell` on a registry or a workspace dependency, the copy is the contract |

### Neutral

- The `--tk-*` namespace is Tinekanes-only. If a future product (e.g. a separate editorial site) reuses the shell, prefix collisions are avoided by keeping `--tk-*` reserved for the shell and `--<product>-*` for others.
- `@layer` order is `reset, tokens, base, shell, venue` — established in `shell.css`. Any new layer must be added *between* `base` and `venue` if it must be overridable by the skin, or *after* `venue` only if it must win unconditionally. Today nothing needs to.

---

## 4. Alternatives considered

### A. Each surface has its own CSS system (status quo before this ADR)

**Rejected.** This is what produced the `2ddadaf` bug. The shell had no contract with the venue; `body` background was set by the venue theme; `tk-breadcrumb` and `tk-footer` were transparent and inherited the wrong colour. The fix was not possible without a contract.

### B. Full theming — every venue can override every selector

**Rejected.** A venue could override `.tk-topbar` and remove the Tinekanes brand. That destroys the (Frame > custom build) bet: the visitor loses recognisability, the claim pitch loses its reference, and the directory stops feeling like one product.

### C. Custom microsite per verified venue (agency model)

**Rejected.** Each venue would have to be designed and maintained individually. This is the opposite of scale. It is the model of a *consultant*, not a *platform*.

### D. One CSS system, no venue skin

**Rejected.** A taverna in Vytina cannot share the visual identity of a hideaway in the Mani. The skin is the entire point of the claim: "this page is *yours*, and it looks like *you*."

### E. CSS-in-JS or a component library per venue

**Rejected.** This violates the zero-JS rule (`hospitality-site-design` prime directive #3) and the honesty rule: the prompt is not "build a React app"; it is "read the menu, book a table". Components are `.astro`, not `.tsx`.

### F. Single global stylesheet, one class per surface

**Partially accepted.** `shell.css` *is* a single stylesheet with one class per surface (`.tk-topbar`, `.tk-breadcrumb`, etc.). What is rejected is the idea that a *venue* may add new selectors to that stylesheet. The class list is the contract; the venue only provides token values through `data-brand`.

---

## 5. Implementation checklist (so the next agent can verify this decision still holds)

Run these checks before declaring the ADR implemented:

1. **`grep -c 'tk-topbar\|site-header' dist-all/**/index.html`** — every venue page and the directory root must show `tk-topbar`, zero `site-header`.
2. **`grep -c 'background: var(--tk-surface)' dist-all/_astro/*.css`** — every built CSS must carry the two-surface rule.
3. **Playwright computed styles** on `/` and on each venue: `body` background ≈ `#F8F8F6`, `.tk-venue` background ≈ venue palette, `.tk-breadcrumb` / `.tk-footer` background = shell surface.
4. **Contrast** per state: text on shell ≥ 4.5:1, text on venue ≥ 4.5:1, buttons ≥ 4.5:1.
5. **`data-brand` present** on every venue `.tk-venue` — if missing, the page is using `:root` defaults and is silently unskinned.
6. **`data-verified` present** on every venue `.tk-venue` — if missing, the CTA/nav swap is undefined.

---

## 6. References

- `STRATEGY.md` — the product thesis this ADR implements.
- `tinekanes-brand.md` — the visual identity (Swiss Editorial palette, fonts, voice).
- `AGENTS.md` — the pipeline contract (what `scaffold.mjs`, `template/`, and `tinekanes-shell/` own).
- Commit `665edd0` — the first shell redesign (Phase D).
- Commit `2ddadaf` — the two-surface fix that made the shell enforceable.
- Commit `b258b10` — confirmation that the Frame is exercised by both venues, not one.

---

## 7. Open questions this ADR does not answer

These are intentionally left to the next ADR (`ADR-002`):

1. **When does `tinekanes-shell` become an npm package?** At 3 venues? At 2 prefectures? When the directory-site and template drift once more?
2. **How do verified venues get a custom domain?** The page lives under `/<prefecture>/<destination>/<slug>/` in the shared asset folder. A custom domain is a Cloudflare route, not an ADR — but the *claim contract* may need updating.
3. **What happens to a guide page that is a venue's own story?** The guide is currently in the Frame (directory site). It should be. But a verified venue's "story" page is venue content. The boundary is correct today; it will be tested.

---

*If this ADR is wrong, the fix is a new ADR, not an edit to this one. ADRs are append-only.*
