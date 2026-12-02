#!/usr/bin/env node
/**
 * Assemble one venue's build output into the shared directory deploy folder.
 *
 *   out/<slug>/dist/*  ->  dist-all/<prefecture>/<destination>/<slug>/*
 *
 * Cloudflare Pages serves dist-all/ as one site, so every venue lives under
 * the same central domain at its hierarchical path. The Astro base path set
 * by the scaffold already points every internal link there; this script only
 * places the files and merges the legacy-redirect table.
 *
 * Usage:
 *   node scripts/assemble.mjs venues/<slug>.json
 */
import { readFileSync, existsSync, mkdirSync, cpSync, writeFileSync } from 'node:fs';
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

// The venue's own _redirects already exists in public/, but Cloudflare Pages
// reads a single _redirects at the deploy root. Merge every venue's lines
// into dist-all/_redirects so the deploy is self-contained.
const allRedirectsPath = join(distAll, '_redirects');
const ownRedirects = join(target, '_redirects');
if (existsSync(ownRedirects)) {
  const block = `\n# --- ${slug} ---\n` + readFileSync(ownRedirects, 'utf8').trim() + '\n';
  writeFileSync(allRedirectsPath, (existsSync(allRedirectsPath) ? readFileSync(allRedirectsPath, 'utf8') : '# central directory redirects\n') + block);
  console.log(`  merged _redirects (${prefecture}/${destination}/${slug})`);
}

console.log('assemble: OK');
