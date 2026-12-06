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
import { readFileSync, existsSync, mkdirSync, cpSync, writeFileSync, readdirSync } from 'node:fs';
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
mkdirSync(target, { recursive: true });

// Copy the venue's built files into its hierarchical slot.
cpSync(distSrc, target, { recursive: true });
console.log(`  assembled ${slug} -> dist-all/${prefecture}/${destination}/${slug}/`);

// Phase 2c: directory pages (/ , /<prefecture>/ , /<prefecture>/<destination>/).
// out/__directory__/dist/  ->  dist-all/  (index.html, arkadia/, _astro/)
const dirOut = join(PIPE, 'out', '__directory__', 'dist');
if (existsSync(dirOut)) {
  // Merge the top-level index.html (root)
  const rootIndex = join(dirOut, 'index.html');
  if (existsSync(rootIndex)) {
    cpSync(rootIndex, join(distAll, 'index.html'));
    console.log(`  assembled directory homepage -> dist-all/index.html`);
  }
  // Copy top-level static assets (favicon.svg, favicon.ico, icon-*, manifest.webmanifest, etc.)
  for (const entry of readdirSync(dirOut, { withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    if (entry.name === 'index.html') continue; // handled above
    cpSync(join(dirOut, entry.name), join(distAll, entry.name));
  }
  // Copy prefecture/destination subdirectories
  for (const entry of readdirSync(dirOut, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (entry.name === '_astro') continue; // handled below
    const src = join(dirOut, entry.name);
    const dst = join(distAll, entry.name);
    if (!existsSync(dst)) mkdirSync(dst, { recursive: true });
    cpSync(src, dst, { recursive: true });
    console.log(`  assembled directory /${entry.name}/`);
  }
  // Merge directory _astro assets (namespaced to avoid clobbering venue CSS)
  const dirAstro = join(dirOut, '_astro');
  if (existsSync(dirAstro)) {
    const dst = join(distAll, '_astro');
    mkdirSync(dst, { recursive: true });
    cpSync(dirAstro, dst, { recursive: true });
    console.log(`  merged directory _astro assets`);
  }
}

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
writeFileSync(join(distAll, '_redirects'), blocks.join(''));
console.log(`  _redirects rebuilt (${contributed} venue${contributed === 1 ? '' : 's'})`);

console.log('assemble: OK');
