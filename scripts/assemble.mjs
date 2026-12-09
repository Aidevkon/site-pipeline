#!/usr/bin/env node
/**
 * Assemble one venue's build output into the shared directory deploy folder.
 *
 *   out/<slug>/dist/*  ->  dist-all/<prefecture>/<destination>/<slug>/*
 *
 * Cloudflare Workers serves dist-all/ as static assets, so every venue lives
 * under the same central domain at its hierarchical path. The Astro base path
 * set by the scaffold already points every internal link there.
 *
 * _redirects is rebuilt from scratch on every run from all venues that have
 * a built dist/_redirects. This prevents duplicate-rule failures when the
 * pipeline is re-run (Cloudflare Workers rejects duplicate paths).
 *
 * Usage:
 *   node scripts/assemble.mjs venues/<slug>.json
 */
import { readFileSync, existsSync, mkdirSync, cpSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = resolve(HERE, '..');

const venueArg = process.argv[2];
if (!venueArg) {
  console.error('usage: node scripts/assemble.mjs venues/<slug>.json');
  process.exit(2);
}

const venue = JSON.parse(readFileSync(resolve(venueArg), 'utf8'));
const { slug, prefecture, destination } = venue;
if (!slug || !prefecture || !destination) {
  console.error('assemble: venue needs slug + prefecture + destination');
  process.exit(2);
}

const distSrc = join(PIPE, 'out', slug, 'dist');
if (!existsSync(distSrc)) {
  console.error(`assemble: no build output at ${distSrc} — run build first`);
  process.exit(1);
}

const distAll = join(PIPE, 'dist-all');
const target = join(distAll, prefecture, destination, slug);
// Clear this venue slot first: cpSync never deletes, so old hashed assets
// (e.g. pre-ADR-003 CSS) would otherwise linger as unreferenced files.
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

// Copy the venue's built files into its hierarchical slot.
cpSync(distSrc, target, { recursive: true });
console.log(`  assembled ${slug} -> dist-all/${prefecture}/${destination}/${slug}/`);

// Phase 2c (directory pages): REMOVED per ADR-002 (issue-first).
// The root is a / -> magazine 302 redirect (below); there is no directory
// homepage, no /<prefecture>/ index, no /<prefecture>/<destination>/ index.
// Static assets (favicon, manifest, icons) come from each venue's template
// public/ directory and are assembled into the venue's own subfolder.

// Phase 2b: editorial guides live under <prefecture>/guides/<slug>/.
// out/__guides__/dist/guides/<slug>/  ->  dist-all/<prefecture>/guides/<slug>/*
const guideOut = join(PIPE, 'out', '__guides__', 'dist');
const guideIndex = join(guideOut, 'guides');
const guidesData = join(PIPE, 'guides');
if (existsSync(guideIndex) && existsSync(guidesData)) {
  const guideFiles = readdirSync(guidesData).filter((f) => f.endsWith('.json'));
  for (const gf of guideFiles) {
    let g;
    try { g = JSON.parse(readFileSync(join(guidesData, gf), 'utf8')); } catch { continue; }
    if (!g._go || !g.slug || !g.prefecture) continue;
    const src = join(guideIndex, g.slug);
    if (!existsSync(src)) continue;
    const dst = join(distAll, g.prefecture, 'guides', g.slug);
    mkdirSync(dst, { recursive: true });
    cpSync(src, dst, { recursive: true });
    console.log(`  assembled guide ${g.slug} -> dist-all/${g.prefecture}/guides/${g.slug}/`);
  }
  // Copy shared _astro assets for guides (CSS, etc.)
  const guideAssets = join(guideOut, '_astro');
  if (existsSync(guideAssets)) {
    // Merge into a per-prefecture _astro dir to avoid collision with venue assets
    const guideAstroDest = join(distAll, 'arkadia', '_astro');
    // arkadia/_astro holds guide assets only: clear it so stale hashed CSS never lingers
    rmSync(guideAstroDest, { recursive: true, force: true });
    mkdirSync(guideAstroDest, { recursive: true });
    cpSync(guideAssets, guideAstroDest, { recursive: true });
    console.log(`  copied guide _astro assets`);
  }
}

// Rebuild dist-all/_redirects from scratch by reading the _redirects of every
// venue in out/. Reading from out/ (not target/) keeps the source of truth in
// the venue's own public/ file, and prevents duplicates from repeated builds.
const redirectHeader = '# central directory redirects — rebuilt from each venue\'s public/_redirects\n';
const blocks = [redirectHeader];
const outDir = join(PIPE, 'out');
let contributed = 0;
for (const entry of readdirSync(outDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const rPath = join(outDir, entry.name, 'dist', '_redirects');
  if (!existsSync(rPath)) continue;
  const body = readFileSync(rPath, 'utf8').trim();
  if (!body) continue;
  blocks.push(`\n# --- ${entry.name} ---\n${body}\n`);
  contributed++;
}
// Per ADR-002 (issue-first), the root has no directory homepage. The root is a
// 302 to the editorial magazine. Exact-match `/` so venue paths are untouched.
const magazineUrl = process.env.NASTAZ_MAGAZINE_URL || 'https://nastaz-guide-magazine.akntinidis.workers.dev/';
blocks.push(`\n# --- root -> magazine (ADR-002) ---\n/  ${magazineUrl}  302\n`);

// Retired pre-ADR-002 editorial guide (R-028). This surface is being deleted:
// the reader-facing guide lives in the magazine repo. A 301 keeps every link
// anyone already saved working, instead of turning it into a 404.
const retiredGuide = '/arkadia/guides/vytina-where-to-stay-and-eat';
const guideTarget = `${magazineUrl}guides/03-vytina/`;
blocks.push(
  `\n# --- retired guide -> magazine (R-028) ---\n` +
  `${retiredGuide}/*  ${guideTarget}  301\n` +
  `${retiredGuide}  ${guideTarget}  301\n`
);
console.log(`  ${retiredGuide} -> ${guideTarget} (301)`);

writeFileSync(join(distAll, '_redirects'), blocks.join(''));
console.log(`  _redirects rebuilt (${contributed} venue${contributed === 1 ? '' : 's'})`);
console.log(`  root / -> ${magazineUrl} (302)`);

console.log('assemble: OK');
