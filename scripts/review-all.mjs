#!/usr/bin/env node
/**
 * Run reviews-scrape.mjs across every venue that has a placeId.
 *
 * Reads venues/*.json, skips venues without a placeId, and invokes the
 * per-venue scraper once per venue (sequentially, to stay within Apify rate
 * limits). Prints a summary of dishMentions and quote count per venue.
 *
 * Usage:
 *   node scripts/review-all.mjs            # dry-run, prints what would run
 *   node scripts/review-all.mjs --write    # actually scrape & update
 *   node scripts/review-all.mjs --max-reviews 80 --write
 *
 * The scraper enforces the R-023 rules (dishMentions ≠ heroDishes, quotes
 * anonymised, dialog hidden when quotes < 2). This wrapper does not duplicate
 * that logic; it just fans out and reports.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = resolve(HERE, '..');
const VENUES_DIR = join(PIPE, 'venues');

const argv = process.argv.slice(2);
const write = argv.includes('--write');
const maxIdx = argv.indexOf('--max-reviews');
const maxReviews = maxIdx >= 0 ? Number(argv[maxIdx + 1]) : 60;

const files = readdirSync(VENUES_DIR).filter((f) => f.endsWith('.json') && !f.includes('.answers.') && !f.includes('.bak'));

const targets = [];
for (const f of files) {
  const path = join(VENUES_DIR, f);
  try {
    const v = JSON.parse(readFileSync(path, 'utf8'));
    if (!v.placeId) {
      console.log(`skip ${f} — no placeId`);
      continue;
    }
    targets.push({ file: f, path, slug: v.slug || f.replace(/\.json$/, ''), title: v.name || f });
  } catch (e) {
    console.warn(`skip ${f} — ${e.message}`);
  }
}

if (!targets.length) {
  console.log('\nno venues with placeId — nothing to do');
  process.exit(0);
}

console.log(`\n${targets.length} venue(s) with placeId:`);
for (const t of targets) console.log(`  ${t.slug}  (${t.title})`);
console.log(`\nmode: ${write ? 'WRITE' : 'dry-run'} · maxReviews=${maxReviews}\n`);

let ok = 0;
let failed = 0;
for (const t of targets) {
  console.log(`\n── ${t.slug} ────────────────────────────────────────────────`);
  const args = [join(HERE, 'reviews-scrape.mjs'), `venues/${t.file}`, '--max-reviews', String(maxReviews)];
  if (write) args.push('--write');
  const r = spawnSync(process.execPath, args, { cwd: PIPE, stdio: 'inherit' });
  if (r.status === 0) ok++;
  else failed++;
}

console.log(`\n══════════════════════════════════════════════════════════`);
console.log(`summary: ${ok} ok · ${failed} failed · ${targets.length} total`);
console.log(`mode: ${write ? 'WRITE (venue JSONs updated)' : 'dry-run (pass --write to update)'}`);
process.exit(failed > 0 ? 1 : 0);
