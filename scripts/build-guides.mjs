#!/usr/bin/env node
/**
 * guides/*.json -> guides-site/src/data/guides.json -> astro build -> out/__guides__/dist/
 * Then assemble.mjs moves it into dist-all/<prefecture>/guides/.
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = resolve(HERE, '..');
const GUIDES = join(PIPE, 'guides');
const SITE  = join(PIPE, 'guides-site');
const DATA  = join(SITE, 'src/data');
const OUT   = join(PIPE, 'out/__guides__');

if (!existsSync(GUIDES)) { console.log('no guides/ dir'); process.exit(0); }
mkdirSync(DATA, { recursive: true });

const files = readdirSync(GUIDES).filter((f) => f.endsWith('.json'));
const guides = files.map((f) => JSON.parse(readFileSync(join(GUIDES, f), 'utf8'))).filter((g) => g._go === true);

if (!guides.length) {
  console.log('build-guides: no guides with _go=true; skipping build');
  writeFileSync(join(DATA, 'guides.json'), '[]');
  process.exit(0);
}

writeFileSync(join(DATA, 'guides.json'), JSON.stringify(guides, null, 2));

// Minimal venue list for display names in guides (no PII).
import { existsSync as _exists } from 'node:fs';
const venuesDir = join(PIPE, 'venues');
let venueList = [];
if (_exists(venuesDir)) {
  const vfiles = readdirSync(venuesDir).filter((f) => f.endsWith('.json'));
  venueList = vfiles.map((f) => {
    const v = JSON.parse(readFileSync(join(venuesDir, f), 'utf8'));
    return { slug: v.slug, name: v.name, prefecture: v.prefecture, destination: v.destination };
  });
}
writeFileSync(join(DATA, 'venues.json'), JSON.stringify(venueList, null, 2));
console.log(`build-guides: ${guides.length} guide(s) ready: ${guides.map((g) => g.slug).join(', ')}`);

// install deps on first run
if (!existsSync(join(SITE, 'node_modules'))) {
  console.log('build-guides: installing guides-site deps...');
  execSync('npm install --silent', { cwd: SITE, stdio: 'inherit' });
}

// build
const SITE_URL = process.env.SITE_URL || 'https://site-pipeline.akntinidis.workers.dev';
execSync('npx astro build', { cwd: SITE, stdio: 'inherit', env: { ...process.env, SITE_URL } });

// collect next to per-venue outputs
if (existsSync(OUT)) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(SITE, 'dist'), join(OUT, 'dist'), { recursive: true });
console.log('build-guides: output at', join(OUT, 'dist'));
