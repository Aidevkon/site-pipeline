#!/usr/bin/env node
/**
 * Artifact gate: a venue cannot be scaffolded without its four brand files.
 *
 * The four files ARE the design and voice of the venue:
 *   brand-direction.md   positioning, archetype, voice, vocabulary
 *   design-tokens.md     measured palette, typography, motion
 *   microcopy.md         every user-facing string, EL + EN
 *   taxonomy.skos.json   controlled vocabulary (sections, dishes, ingredients)
 *
 * Without them, scaffold falls back to the template's generic copy — which is
 * exactly how one venue's identity leaks into the next one. So this gate runs
 * BEFORE scaffold and blocks with exit 5 when any file is missing.
 *
 * Usage:
 *   node scripts/check-artifacts.mjs venues/<slug>.json
 */
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = resolve(HERE, '..');

const venueArg = process.argv[2];
if (!venueArg) {
  console.error('usage: node scripts/check-artifacts.mjs venues/<slug>.json');
  process.exit(2);
}

const venuePath = resolve(venueArg);
if (!existsSync(venuePath)) {
  console.error(`no such venue file: ${venuePath}`);
  process.exit(2);
}
const venue = JSON.parse(readFileSync(venuePath, 'utf8'));
const slug = venue.slug ?? basename(venueArg, '.json');

// Artifacts live next to the venue json in venues/<slug>/
const dir = join(PIPE, 'venues', slug);
const required = [
  { file: 'brand-direction.md', why: 'positioning, archetype, voice, vocabulary', min: 500 },
  { file: 'design-tokens.md', why: 'measured palette, typography, motion', min: 800 },
  { file: 'microcopy.md', why: 'every user-facing string EL+EN', min: 1500 },
  { file: 'taxonomy.skos.json', why: 'controlled vocabulary', min: 500 },
];

const missing = [];
const tooSmall = [];
for (const r of required) {
  const p = join(dir, r.file);
  if (!existsSync(p)) {
    missing.push(r);
  } else {
    const size = readFileSync(p, 'utf8').length;
    if (size < r.min) tooSmall.push({ ...r, size });
  }
}

if (missing.length || tooSmall.length) {
  console.error(`\n✗ artifacts missing for ${slug}`);
  console.error(`  expected in: ${dir}\n`);
  for (const m of missing) console.error(`  ✗ ${m.file.padEnd(22)} ${m.why}`);
  for (const t of tooSmall) console.error(`  ⚠ ${t.file.padEnd(22)} only ${t.size} chars (min ${t.min})`);
  console.error(`\n  These four files ARE the venue's identity. Without them, scaffold`);
  console.error(`  falls back to the template's copy and one venue's voice leaks`);
  console.error(`  into the next. Run the brand step first:\n`);
  console.error(`    mkdir -p ${dir}`);
  console.error(`    # write brand-direction.md, design-tokens.md, microcopy.md, taxonomy.skos.json`);
  console.error(`    node scripts/run.mjs ${venueArg}\n`);
  process.exit(5);
}

// R-022 gate: a venue's own photos must not be byte-identical to the template
// placeholders. If they match, scaffold will serve another venue's food.
const templateImg = join(PIPE, 'template', 'public', 'img');
const venuePhotos = join(dir, 'photos');
const SLOTS = ['hero.jpg', 'story.jpg', 'dish1.jpg', 'dish2.jpg', 'dish3.jpg'];
const md5 = (p) => createHash('md5').update(readFileSync(p)).digest('hex');
const leaks = [];
if (existsSync(venuePhotos)) {
  for (const slot of SLOTS) {
    const vp = join(venuePhotos, slot);
    const tp = join(templateImg, slot);
    if (existsSync(vp) && existsSync(tp) && md5(vp) === md5(tp)) {
      leaks.push(slot);
    }
  }
}
if (leaks.length) {
  console.error(`\n✗ R-022 photo leak in ${slug}`);
  console.error(`  These photos are byte-identical to template placeholders:`);
  for (const l of leaks) console.error(`    ✗ ${l}`);
  console.error(`\n  Replace them in ${venuePhotos} with the venue's own photos.`);
  process.exit(5);
}
console.log(`  ✓ artifacts complete for ${slug} (${required.length} files)`);
process.exit(0);
