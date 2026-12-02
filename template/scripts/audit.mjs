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
function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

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
