#!/usr/bin/env node
/**
 * Site audit for a hospitality build.
 * Checks the BUILT output in dist/: content truth, headings, alt text,
 * contrast in every era, JS payload, i18n leakage, locale coverage.
 * Exit 1 on any FAIL so it can gate a deploy.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const report = [];
const add = (id, status, detail) => report.push({ id, status, detail });

/* ---------- WCAG contrast helpers (used by brand + era checks) ---------- */
function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

if (!existsSync(DIST)) {
  console.error('dist/ not found — run `npm run build` first');
  process.exit(2);
}

/* ---------- collect html ---------- */
function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const pages = walk(DIST).map((p) => ({ path: p, rel: p.slice(DIST.length + 1), html: readFileSync(p, 'utf8') }));

/* ---------- 1. raw i18n keys ---------- */
const elKeys = Object.keys(JSON.parse(readFileSync(join(ROOT, 'src/i18n/el.json'), 'utf8')));
const prefixes = [...new Set(elKeys.map((k) => k.split('.')[0]))];
const keyRe = new RegExp(`\\b(${prefixes.join('|')})\\.[a-z0-9_]+(?:\\.[a-z0-9_]+)*\\b`, 'g');
const ASSET_EXT = /\.(css|js|mjs|jpg|jpeg|png|svg|webp|avif|woff2?|ico|json|html)$/i;
let leaks = [];
for (const p of pages) {
  const m = (p.html.replace(/<script[\s\S]*?<\/script>/g, '').match(keyRe) ?? [])
    .filter((hit) => !ASSET_EXT.test(hit));
  if (m.length) leaks.push(`${p.rel}: ${[...new Set(m)].slice(0, 4).join(', ')}`);
}
add('i18n.leaks', leaks.length ? 'FAIL' : 'PASS', leaks.length ? leaks.join(' | ') : 'no raw keys in rendered HTML');

/* ---------- 1b. foreign venue facts (cross-venue leakage) ---------- */
try {
  const { checkLeaks } = await import(join(ROOT, 'scripts/lib/leak-guard.mjs'));
  const slugMatch = readFileSync(join(ROOT, 'src/data/venue.ts'), 'utf8').match(/slug:\s*"([^"]+)"/);
  const venueSlug = slugMatch?.[1] ?? 'unknown';
  const found = [];
  for (const p of pages) {
    for (const msg of checkLeaks(p.html, { slug: venueSlug })) {
      found.push(`${p.rel}: ${msg}`);
    }
  }
  add('content.no-foreign-facts', found.length ? 'FAIL' : 'PASS',
    found.length ? found.slice(0, 3).join(' | ') : 'no other venue\'s facts in this build');
} catch {
  add('content.no-foreign-facts', 'n/a', 'leak-guard not available to the template');
}

/* ---------- 2. heading order ---------- */
for (const p of pages) {
  const levels = [...p.html.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
  const h1 = levels.filter((l) => l === 1).length;
  let skip = null;
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] - levels[i - 1] > 1) skip = `h${levels[i - 1]}→h${levels[i]}`;
  }
  add(`headings ${p.rel}`, h1 === 1 && !skip ? 'PASS' : 'FAIL', h1 === 1 ? (skip ? `skip ${skip}` : 'one h1, sequential') : `${h1} h1 elements`);
}

/* ---------- 3. duplicated alt == nearby heading ---------- */
let dupAlt = [];
for (const p of pages) {
  const alts = [...p.html.matchAll(/alt="([^"]{3,})"/g)].map((m) => m[1].trim());
  const texts = [...p.html.matchAll(/<h[1-6][^>]*>([^<]{3,})<\/h[1-6]>/g)].map((m) => m[1].trim());
  for (const a of alts) if (texts.some((t) => t === a)) dupAlt.push(`${p.rel}: "${a}"`);
}
add('a11y.dup-alt', dupAlt.length ? 'FAIL' : 'PASS', dupAlt.length ? [...new Set(dupAlt)].join(' | ') : 'no alt duplicates a heading');

/* ---------- 4. lang / dir ---------- */
for (const p of pages) {
  const tag = p.html.match(/<html[^>]*>/)?.[0] ?? '';
  const ok = /\blang="[a-z]{2}"/.test(tag) && /\bdir="(ltr|rtl)"/.test(tag);
  add(`lang/dir ${p.rel}`, ok ? 'PASS' : 'FAIL', ok ? tag : 'missing lang or dir');
}

/* ---------- 4b. booking is a phone call, not a dead form ---------- */
// phone lives in venue.ts, generated from venues/<slug>.json — accept both
// quote styles so a JSON.stringify output and a hand edit both parse.
const venueSrc = readFileSync(join(ROOT, 'src/data/venue.ts'), 'utf8');
const phoneRaw = venueSrc.match(/phone:\s*['"]([^'"]+)['"]/)?.[1] ?? '';
const expectedTel = 'tel:' + phoneRaw.replace(/[^+\d]/g, '');
const telHrefs = new Set();
let reserveLinks = [];
let forms = [];
for (const p of pages) {
  for (const m of p.html.matchAll(/href="(tel:[^"]+)"/g)) telHrefs.add(m[1]);
  if (/href="\/reserve"/.test(p.html)) reserveLinks.push(p.rel);
  if (/<form\b/.test(p.html)) forms.push(p.rel);
}
add('book.tel-format', telHrefs.size === 0 ? 'n/a' : [...telHrefs].every((h) => h === expectedTel) ? 'PASS' : 'FAIL',
  telHrefs.size ? `[${[...telHrefs].join(', ')}] expected ${expectedTel}` : 'no tel: links found');
add('book.no-dead-reserve-link', reserveLinks.length ? 'FAIL' : 'PASS',
  reserveLinks.length ? `links to /reserve on: ${[...new Set(reserveLinks)].join(', ')} (CTA should dial)` : 'all booking CTAs dial directly');
add('book.no-unbacked-form', forms.length ? 'FAIL' : 'PASS',
  forms.length ? `forms without an endpoint on: ${[...new Set(forms)].join(', ')}` : 'no form pretends to submit');

/* ---------- 4c. no price placeholders in public output ---------- */
const placeholders = [];
for (const p of pages) {
  const hits = [...p.html.matchAll(/(€\s*—|€\s*-|\bTBD\b|\bTODO\b|lorem ipsum)/gi)].map((m) => m[1]);
  if (hits.length) placeholders.push(`${p.rel}: ${[...new Set(hits)].join(', ')}`);
}
add('content.no-placeholders', placeholders.length ? 'FAIL' : 'PASS',
  placeholders.length ? placeholders.join(' | ') : 'no price placeholders or TODOs in rendered HTML');

/* ---------- coming-soon / unfinished sections ---------- */
// A visible "coming soon" is a claim about an unfinished page. It must be an
// audit failure, not a design choice: two separate runs shipped it while every
// file-level grep reported zero, because the phrase is split across spans.
const soonRe = /(Έρχεται\s*σύντομα|Coming\s*soon|TBD|Lorem\s+ipsum)/i;
const soon = pages.filter((p) => soonRe.test(p.html));
add('content.no-coming-soon', soon.length ? 'FAIL' : 'PASS',
  soon.length ? soon.map((p) => p.rel).join(', ') + ' — remove the section instead of announcing it' : 'no unfinished sections in rendered text');

/* ---------- 4d. directory rules (schema + AGENTS.md Business & Directory Rules) ---------- */
// venue.meta.json is written by scaffold.mjs. It is the audit's window into
// directory state (verified, reviews, refresh lifecycle) without coupling the
// template to the raw venue file. Missing meta => warn, never a hard pass.
let meta = null;
try {
  meta = JSON.parse(readFileSync(join(ROOT, 'src/data/venue.meta.json'), 'utf8'));
} catch {
  add('dir.meta-present', 'WARN', 'src/data/venue.meta.json missing — directory rules cannot run');
}

if (meta) {
  // A-033: quotes may render only when consent === true. If the meta has any
  // non-consented quote while the HTML carries the quote marker, fail hard.
  const quoteSectionRe = /data-reviews-quotes="([0-9]+)"/;
  const quoteAttr = pages.map((p) => p.html.match(quoteSectionRe)?.[1]).find(Boolean);
  const renderedQuotes = quoteAttr ? Number(quoteAttr) : 0;
  const consentedQuotes = (meta.reviews?.quotes ?? []).filter((qq) => qq?.consent === true).length;
  const nonConsented = (meta.reviews?.quotes ?? []).filter((qq) => qq?.consent !== true).length;
  if (nonConsented > 0 && renderedQuotes > consentedQuotes) {
    add('care.quotes-consent', 'FAIL', `${renderedQuotes} quotes rendered but only ${consentedQuotes} consented (${nonConsented} blocked)`);
  } else {
    add('care.quotes-consent', 'PASS', `${renderedQuotes} quotes rendered, ${consentedQuotes} consented, ${nonConsented} blocked by consent flag`);
  }

  // W-002: aggregate is a snapshot. Warn past 180 days (winter/summer era switch),
  // not the 30-day marketing default. A stale review bar erodes trust silently.
  const fetchedAt = meta.reviews?.aggregate?.fetched_at;
  if (!fetchedAt) {
    add('care.reviews-freshness', 'WARN', 'reviews.aggregate.fetched_at missing — cannot compute staleness');
  } else {
    const age = (Date.now() - new Date(fetchedAt + 'T00:00:00Z').getTime()) / 86400000;
    add('care.reviews-freshness', age <= 180 ? 'PASS' : 'WARN',
      `aggregate fetched ${age.toFixed(0)}d ago (threshold 180d)`);
  }

  // A-034: verified=true requires verified_meta with phone_callback evidence.
  if (meta.verified === true) {
    const vm = meta.verified_meta ?? {};
    const ok = vm.verified_at && vm.method && vm.verified_by && vm.evidence;
    add('care.verified-meta', ok ? 'PASS' : 'FAIL',
      ok ? `verified via ${vm.method} on ${vm.verified_at}` : 'verified=true but verified_meta incomplete (need verified_at, method, verified_by, evidence)');
  } else {
    add('care.verified-meta', 'PASS', 'unverified listing — verified_meta not required');
  }

  // W-003 (now hard): state A must hide the internal nav. State B may show it.
  // The internal nav is the venue in-page anchor nav (VenueAnchorNav,
  // class tk-venue__nav); the shell top bar nav (tk-topbar__menu) is the
  // editorial shell and stays in both states.
  const hasInternalNav = pages.some((p) => /class="tk-venue__nav"/.test(p.html));
  if (meta.verified === false && hasInternalNav) {
    add('dir.state-a-nav', 'FAIL', 'unverified listing exposes internal nav — Header must hide <nav> when directory.verified is false (AGENTS.md §Verified badge)');
  } else {
    add('dir.state-a-nav', 'PASS', meta.verified ? 'verified: internal nav allowed' : 'unverified: internal nav correctly hidden');
  }

  // A-036: state A must expose the Next Place cross-link; state B must not.
  const hasNextPlace = pages.some((p) => /tk-venue__next-place/.test(p.html));
  if (meta.verified === false && !hasNextPlace) {
    add('dir.state-a-crosslink', 'FAIL', 'unverified listing missing NextPlaceCta (traffic must not leave the directory)');
  } else if (meta.verified === true && hasNextPlace) {
    add('dir.state-a-crosslink', 'FAIL', 'verified listing renders NextPlaceCta (leaks paid traffic to competitors)');
  } else {
    add('dir.state-a-crosslink', 'PASS', meta.verified ? 'verified: no cross-link (correct)' : 'unverified: cross-link present (correct)');
  }

  // A-037: state B must show the verified badge, state A must not.
  const hasBadge = pages.some((p) => /class="verified-badge"/.test(p.html));
  if (meta.verified === true && !hasBadge) {
    add('dir.verified-badge', 'FAIL', 'verified: true but no VerifiedBadge rendered');
  } else if (meta.verified === false && hasBadge) {
    add('dir.verified-badge', 'FAIL', 'unverified listing shows the VerifiedBadge — it must be earned');
  } else {
    add('dir.verified-badge', 'PASS', meta.verified ? 'verified: badge present' : 'unverified: badge absent (correct)');
  }

  // A-035 (Phase B, now FAIL): the built site must live at
  // /<prefecture>/<destination>/<slug>/ under the central directory host and
  // ship a _redirects file for the legacy flat URL.
  const expectedSegs = [meta.prefecture, meta.destination, meta.slug].filter(Boolean);
  const CENTRAL_HOST = (process.env.SITE_URL || 'https://site-pipeline.akntinidis.workers.dev').replace(/^https?:\/\//,'').replace(/\/$/,'');
  if (expectedSegs.length === 3) {
    const expectedBase = `/${expectedSegs.join('/')}/`;
    const cfgPath = join(ROOT, 'astro.config.mjs');
    const cfg = existsSync(cfgPath) ? readFileSync(cfgPath, 'utf8') : '';
    const hasBase = cfg.includes(`base: '${expectedBase}'`);
    const hasCentral = cfg.includes(CENTRAL_HOST);
    const redirectsPath = join(ROOT, 'public/_redirects');
    const redirects = existsSync(redirectsPath) ? readFileSync(redirectsPath, 'utf8') : '';
    const hasLegacyRedirect = redirects.includes(expectedBase) && /301/.test(redirects) && redirects.includes(`/${meta.slug}`);

    if (!hasCentral) {
      add('dir.url-hierarchy', 'FAIL', `astro.config.mjs site is not the central directory host (${CENTRAL_HOST}) — Phase B requires one shared domain`);
    } else if (!hasBase) {
      add('dir.url-hierarchy', 'FAIL', `astro.config.mjs missing base: '${expectedBase}' — internal links would resolve outside the directory`);
    } else if (!hasLegacyRedirect) {
      add('dir.url-hierarchy', 'FAIL', `public/_redirects missing 301 from /${meta.slug}/* to ${expectedBase} — old links would 404`);
    } else {
      add('dir.url-hierarchy', 'PASS', `base ${expectedBase} · site ${CENTRAL_HOST} · legacy 301 present`);
    }
  } else {
    add('dir.url-hierarchy', 'FAIL', 'meta missing prefecture/destination/slug — cannot verify URL hierarchy');
  }
}

/* ---------- 4e. brand surface & CTA contract (Nastaz Guide network) ---------- */
// The venue microsite is one node in the Nastaz Guide network, so the page
// SURFACE belongs to the parent: Alabaster #F7F5F0 (ADR-003). The venue's own
// palette is expressed in accent roles only (brand, focus, signature rule,
// hero overlay). Two classes of bug this catches:
//   - scaffold regenerating tokens.css without the parent brand tokens, so
//     the body falls back to the shell off-white and the CTA goes transparent;
//   - a hand edit that replaces the alabaster surface with the venue palette.
const tokensCss = readFileSync(join(ROOT, 'src/styles/tokens.css'), 'utf8');
const hasAlabaster = /--c-alabaster\s*:\s*#f7f5f0/i.test(tokensCss);
const hasBrandInk = /--c-brand-ink\s*:\s*#3b0a45/i.test(tokensCss);
add('brand.alabaster-surface', hasAlabaster && hasBrandInk ? 'PASS' : 'FAIL',
  hasAlabaster && hasBrandInk ? 'parent brand tokens present (--c-alabaster #F7F5F0, --c-brand-ink #3B0A45)'
    : `parent brand tokens missing (alabaster=${hasAlabaster}, brand-ink=${hasBrandInk}) — scaffold must emit them`);

// CTA contrast (owner decision 2026-12-08): the primary CTA is BORDERED, not
// filled. On the alabaster page it is transparent with a brand-ink ring and a
// brand-ink label; inside the hero the ring and label flip to cream because the
// photo overlay is dark and brand-ink would vanish there. Two contracts, both
// checked, plus the failure modes seen before (a stray fill, or ink-on-ink).
const globalCss = readFileSync(join(ROOT, 'src/styles/global.css'), 'utf8');
const btnRule = globalCss.match(/\.btn-primary\s*\{([^}]*)\}/)?.[1] ?? '';
const isBordered = /background\s*:\s*transparent/i.test(btnRule);
const inkRing = /border-color\s*:\s*var\(--c-brand-ink\)/i.test(btnRule);
const inkLabel = /color\s*:\s*var\(--c-brand-ink\)/i.test(btnRule);
const rInk = ratio('#3b0a45', '#f7f5f0');
const rounded = /\.btn\s*\{([^}]*)\}/.exec(globalCss)?.[1] ?? '';
const hasRadius = /border-radius\s*:\s*var\(--radius-btn\)/i.test(rounded);

const heroCss = readFileSync(join(ROOT, 'src/pages/index.astro'), 'utf8');
const heroBtn = heroCss.match(/\.hero-cta \.btn-primary\{([^}]*)\}/)?.[1] ?? '';
const heroCream = /color\s*:\s*var\(--c-cream\)/i.test(heroBtn) && /border-color\s*:\s*var\(--c-cream\)/i.test(heroBtn);

if (isBordered && inkRing && inkLabel && hasRadius && heroCream && rInk >= 4.5) {
  add('brand.cta-contrast', 'PASS',
    `${rInk.toFixed(2)}:1 brand-ink label on alabaster · bordered (transparent fill) · rounded · hero flips to cream on the dark overlay`);
} else {
  add('brand.cta-contrast', 'FAIL',
    `.btn-primary must be bordered: background:transparent + border-color/color:var(--c-brand-ink) (found fill=${!isBordered}, ring=${inkRing}, label=${inkLabel}), .btn needs border-radius:var(--radius-btn) (found ${hasRadius}), and .hero-cta .btn-primary must use var(--c-cream) (found ${heroCream})`);
}

// Greek typography: a venue NAME is not a word in prose. It must use the Greek
// guillemets «», never typewriter "" quotes, in every locale. The quote is a
// typographic mark, so it appears in title, h1, breadcrumb and quote at once —
// one typewriter quote in the source leaks four times on the page.
// R-026: a typewriter or smart double quote next to Greek letters is a leak
// in EVERY visible string, not only in <title> and <h1>. A venue name may sit
// inside a CTA, a next-stop link or a quote — the previous scope missed all
// three, and a real «Παντελής» pair shipped as ”Παντελής” inside a CTA.
// Scope is now: extract visible text, then flag any " “ ” whose ±60-char window
// contains Greek. English copy keeps its straight quotes; Greek prose does not.
const GREEK = /[\u0370-\u03ff\u1f00-\u1fff]/;
let guillemetIssues = [];
for (const p of pages) {
  const title = p.html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const h1 = p.html.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1] ?? '';
  for (const [field, val] of [['title', title], ['h1', h1]]) {
    if (/["“”]/.test(val)) guillemetIssues.push(`${p.rel} ${field}: straight/smart quotes in «${val.slice(0, 60)}»`);
  }
  // visible text: strip scripts, styles and tags, collapse whitespace
  const vis = p.html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ');
  for (const m of vis.matchAll(/["“”]/g)) {
    const win = vis.slice(Math.max(0, m.index - 60), m.index + 60);
    if (!GREEK.test(win)) continue;
    const ctx = win.trim().slice(0, 80);
    guillemetIssues.push(`${p.rel}: ${m[0]} in Greek text → …${ctx}…`);
  }
}
add('content.greek-guillemets', guillemetIssues.length ? 'FAIL' : 'PASS',
  guillemetIssues.length ? guillemetIssues.slice(0, 3).join(' | ') : 'Greek text uses «» only (title, h1, and all visible prose)');

/* ---------- 5. JS payload ---------- */
let js = 0;
for (const e of readdirSync(join(DIST, '_astro')) ) {
  if (e.endsWith('.js')) js += statSync(join(DIST, '_astro', e)).size;
}
add('perf.js-payload', js < 30000 ? 'PASS' : 'FAIL', `${(js / 1024).toFixed(1)} kB shipped JS`);

/* ---------- 6. locale coverage ---------- */
const locales = ['el', 'en'];
const enPages = pages.filter((p) => p.rel.startsWith('en/')).length;
add('i18n.locale-coverage', enPages >= pages.length - 1 ? 'PASS' : 'WARN', `${enPages} EN pages of ${pages.length} total (EL-only pages exist)`);

/* ---------- 7. contrast per era ---------- */
function parseTokens(css) {
  const root = {};
  const eras = {};
  const block = (sel) => {
    const re = new RegExp(`${sel.replace(/[[\]="^$*.+?(){}|\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`, 'g');
    return [...css.matchAll(re)].map((m) => m[1]).join(';');
  };
  const decls = (s) => [...s.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]);
  for (const [k, v] of decls(block(':root'))) root[k] = v;
  for (const era of ['winter', 'summer']) {
    eras[era] = { ...root };
    for (const [k, v] of decls(block(`[data-era="${era}"]`))) eras[era][k] = v;
  }
  return eras;
}
function hexOf(value, scope, depth = 0) {
  if (depth > 8) return null;
  const v = String(value).trim();
  const varMatch = v.match(/^var\(--([\w-]+)\)$/);
  if (varMatch) return hexOf(scope[varMatch[1]], scope, depth + 1);
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(v)) return ('#' + v.slice(1).split('').map((c) => c + c).join('')).toLowerCase();
  return null;
}
const css = readFileSync(join(ROOT, 'src/styles/tokens.css'), 'utf8');
const eras = parseTokens(css);
const pairs = [
  ['text-primary', 'bg-page', 4.5],
  ['text-muted', 'bg-page', 4.5],
  ['text-primary', 'bg-surface', 4.5],
  ['text-muted', 'bg-surface', 4.5],
  ['focus-ring', 'bg-page', 3.0],
  ['accent-strong', 'bg-page', 3.0],
];
for (const [era, scope] of Object.entries(eras)) {
  for (const [fg, bg, min] of pairs) {
    const a = hexOf(scope[fg], scope), b = hexOf(scope[bg], scope);
    if (!a || !b) { add(`contrast ${era}.${fg}/${bg}`, 'n/a', 'unresolvable colour'); continue; }
    const r = ratio(a, b);
    add(`contrast ${era}.${fg}/${bg}`, r >= min ? 'PASS' : 'FAIL', `${r.toFixed(2)}:1 (min ${min}) ${a} on ${b}`);
  }
}

/* ---------- print ---------- */
const icons = { PASS: '✅', FAIL: '❌', WARN: '⚠️ ', 'n/a': '⚪' };
console.log('\n  HOSPITALITY SITE AUDIT\n  ' + '─'.repeat(72));
for (const r of report) console.log(`  ${icons[r.status] ?? '·'} ${r.id.padEnd(34)} ${r.detail}`);
const fails = report.filter((r) => r.status === 'FAIL');
console.log('  ' + '─'.repeat(72));
console.log(`  ${report.filter((r) => r.status === 'PASS').length} pass · ${fails.length} fail · ${report.filter((r) => r.status === 'WARN').length} warn\n`);
process.exit(fails.length ? 1 : 0);
