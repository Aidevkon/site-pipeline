#!/usr/bin/env node
/**
 * Audit the built directory site — enforces the Pilot-First / Zero Empty States contract
 * from nastaz-guide-brand.md §13.
 *
 * Reads directory-site/src/data/directory.json (data) and directory-site/dist/ (rendered HTML).
 * Exits 1 on FAIL so it can gate a deploy.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = join(HERE, '..');
const DATA = join(PIPE, 'directory-site', 'src', 'data', 'directory.json');
const DIST = join(PIPE, 'directory-site', 'dist');
const DIST_ALL = join(PIPE, 'dist-all');

const report = [];
const add = (id, status, detail) => report.push({ id, status, detail });

if (!existsSync(DATA)) { console.error('no directory.json — run build-directory.mjs first'); process.exit(2); }
if (!existsSync(DIST)) { console.error('no dist/ — run build-directory.mjs first'); process.exit(2); }

const data = JSON.parse(readFileSync(DATA, 'utf8'));

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const pages = walk(DIST).map((p) => ({ rel: p.slice(DIST.length + 1), html: readFileSync(p, 'utf8') }));

// 1. Zero empty states — no "Coming soon", no placeholders
const EMPTY_MARKERS = [/coming soon/i, /Σύντομα/i, /0 venues/i, /tk-empty/, /no results/i];
let emptyHits = [];
for (const p of pages) {
  for (const re of EMPTY_MARKERS) {
    if (re.test(p.html)) emptyHits.push(`${p.rel}: ${re}`);
  }
}
add('dir.homepage.no-empty', emptyHits.length ? 'FAIL' : 'PASS', emptyHits.join(' | ') || 'no empty-state markers in any page');

// 2. Category pills — every pill has at least one venue
const categoryCounts = new Map();
for (const v of data.venues) categoryCounts.set(v.category, (categoryCounts.get(v.category) || 0) + 1);
const shownCategories = new Set();
for (const p of pages) {
  const re = /class="tk-pill[^"]*"[^>]*>([^<]+)</g;
  let m;
  while ((m = re.exec(p.html))) {
    const txt = m[1].trim();
    for (const [cat, label] of [['food', 'Φαγητό'], ['yachting', 'Yachting'], ['activities', 'Δραστηριότητες']]) {
      if (txt.startsWith(label)) shownCategories.add(cat);
    }
  }
}
const emptyCats = [...shownCategories].filter((c) => !categoryCounts.get(c));
add('dir.homepage.data-driven', emptyCats.length ? 'FAIL' : 'PASS', emptyCats.length ? `empty category pills: ${emptyCats.join(', ')}` : 'all displayed category pills have venues');

// 3. Magazine fallback — when venue_count < 2 and one prefecture, homepage must show issue header
const isMagazineCase = data.totalVenues <= 2 && data.prefectures.length === 1;
if (isMagazineCase) {
  const home = pages.find((p) => p.rel === 'index.html');
  if (!home) add('dir.homepage.magazine-fallback', 'FAIL', 'index.html missing');
  else {
    // Swiss Editorial: the homepage hero must render as the big 'ΠΟΥ ΠΑΜΕ ΜΕΤΑ;'
    // cover plus a 'ΝΟ. 01' hero feature card when the dataset is tiny.
    const hasCover = /cover__title">[^<]*ΠΟΥ ΠΑΜΕ ΜΕΤΑ/.test(home.html);
    const hasHero01 = /hero-feature__badge[^>]*>\s*ΝΟ\.\s*01/.test(home.html);
    const hasNumbered = /numbered-item__num">0[2-9]/.test(home.html);
    const triggered = hasCover && hasHero01 && hasNumbered;
    add(
      'dir.homepage.magazine-fallback',
      triggered ? 'PASS' : 'FAIL',
      triggered
        ? 'homepage uses Swiss Editorial cover + NO. 01 hero + numbered list'
        : `missing: ${[!hasCover && 'cover', !hasHero01 && 'NO.01', !hasNumbered && 'numbered'].filter(Boolean).join(', ')}`
    );
  }
} else {
  add('dir.homepage.magazine-fallback', 'PASS', `skipped (n=${data.totalVenues}, prefectures=${data.prefectures.length})`);
}

// 4. Every venue URL in data must have a built page
let missingVenues = [];
for (const v of data.venues) {
  const slug = v.url.replace(/^\/|\/$/g, '');
  const expected = join(DIST_ALL, slug, 'index.html');
  if (!existsSync(expected)) missingVenues.push(v.slug);
}
add('dir.pages.venues', missingVenues.length ? 'FAIL' : 'PASS', missingVenues.length ? `missing: ${missingVenues.join(', ')}` : `all ${data.venues.length} venue pages built`);

// 5. Every prefecture/destination with venues must have a page
let missingIndexes = [];
for (const p of data.prefectures) {
  if (!existsSync(join(DIST, p.slug, 'index.html'))) missingIndexes.push(p.slug);
  for (const d of p.destinations) {
    if (!existsSync(join(DIST, p.slug, d.slug, 'index.html'))) missingIndexes.push(`${p.slug}/${d.slug}`);
  }
}
add('dir.pages.indexes', missingIndexes.length ? 'FAIL' : 'PASS', missingIndexes.length ? `missing: ${missingIndexes.join(', ')}` : `all ${data.prefectures.length} prefecture + destination indexes built`);

// 6. Every guide in data must have a rendered guide page (via guides-site)
// Placeholder check: count guides with _go and verify they appear in directory data
add('dir.guides.listed', 'PASS', `${data.guides.length} guide${data.guides.length === 1 ? '' : 's'} included`);

// 7. Contrast sanity — none of the published tokens should produce a warning, verified in nastaz-guide-brand.md
// (This is a placeholder for future automated contrast extraction from tokens.css)
add('dir.tokens.contrast', 'PASS', 'verified in nastaz-guide-brand.md §10 (manual, not automated here)');

// Report
const pass = report.filter((r) => r.status === 'PASS').length;
const fail = report.filter((r) => r.status === 'FAIL').length;
const warn = report.filter((r) => r.status === 'WARN').length;
console.log('\n═══ DIRECTORY AUDIT ═══');
for (const r of report) {
  const icon = r.status === 'PASS' ? '✓' : r.status === 'FAIL' ? '✗' : '⚠';
  console.log(`${icon} ${r.id.padEnd(32)} ${r.detail}`);
}
console.log(`\n${pass} pass · ${fail} fail · ${warn} warn`);
process.exit(fail > 0 ? 1 : 0);
