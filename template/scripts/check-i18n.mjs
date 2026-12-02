#!/usr/bin/env node
/**
 * Prebuild guard: every t(locale,'key') used in .astro must exist in BOTH dictionaries.
 * Fails the build instead of silently rendering raw keys.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'src';
const LOCALES = ['el', 'en'];
const dicts = {};
for (const l of LOCALES) dicts[l] = JSON.parse(readFileSync(join(SRC, 'i18n', `${l}.json`), 'utf8'));

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(SRC).filter((f) => f.endsWith('.astro'));
const used = new Map();
const re = /t\(\s*locale\s*,\s*'([^']+)'/g;
for (const f of files) {
  const txt = readFileSync(f, 'utf8');
  let m;
  while ((m = re.exec(txt))) {
    if (!used.has(m[1])) used.set(m[1], new Set());
    used.get(m[1]).add(f);
  }
}

const errors = [];
for (const [key, where] of used) {
  for (const l of LOCALES) {
    if (!(key in dicts[l])) errors.push(`[${l}] missing key: ${key}  (used in ${[...where].join(', ')})`);
  }
}

// unused keys: warning only (dead copy rots)
const unused = Object.keys(dicts.el).filter((k) => !used.has(k));
if (errors.length) {
  console.error('\n i18n check FAILED\n' + errors.join('\n') + '\n');
  process.exit(1);
}
console.log(`i18n check OK — ${used.size} keys used, ${LOCALES.length} locales, ${unused.length} unused (warning only)`);
