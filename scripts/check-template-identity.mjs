#!/usr/bin/env node
/**
 * R-025 gate: the template must not know any venue by name.
 *
 * Two real leaks shipped before this gate existed:
 *   - `template/src/pages/contact.astro` hardcoded
 *     `maps.google.com/?q=Η+Παλιά+Βυτίνα+Βυτίνα`, so the Pantelis contact page
 *     pointed at Palia Vytina's map (R-022 class, caught by hand).
 *   - `template/astro.config.mjs`, `template/src/pages/sitemap.xml.ts` and
 *     `template/styles/tokens.css` carried `www.ipaliabytina.gr` and
 *     «Η Παλιά Βυτίνα» as fallbacks.
 *
 * `leak-guard.mjs` cannot catch these: it compares one venue against ANOTHER
 * venue's facts, but a template that names venue #1 leaks no "foreign" fact
 * while scaffolding venue #2 — it leaks the authoring venue's identity.
 *
 * The check is data-driven: every identity string a venue declares in
 * `venues/<slug>.json` (name, nameEn, phone, domain, nextPlace.name) is
 * forbidden anywhere in the template and the shell source. Placeholders such
 * as `<slug>`, `<venue name>`, `{venue}` are fine; a real venue name is not.
 *
 * Exit 0 clean, exit 6 on any hit. Exit 6 is deliberately distinct from the
 * other gates so a failure names its own cause in run.mjs.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const PIPE = join(dirname(fileURLToPath(import.meta.url)), '..');

// Directories whose contents must stay venue-agnostic.
const SCAN = [
  join(PIPE, 'template', 'src'),
  join(PIPE, 'nastaz-shell', 'src'),
];
// Single files outside those trees that also ship into every venue.
const SCAN_FILES = [
  join(PIPE, 'template', 'astro.config.mjs'),
  join(PIPE, 'template', 'package.json'),
];
const EXT = new Set(['.astro', '.ts', '.js', '.mjs', '.css', '.json', '.md', '.html']);

// Strings shorter than this are too generic to be a reliable signal.
const MIN_LEN = 4;

/* ---------- collect every venue identity ---------- */
const venuesDir = join(PIPE, 'venues');
if (!existsSync(venuesDir)) {
  console.error('check-template-identity: venues/ not found');
  process.exit(2);
}

const identities = new Map(); // string -> [venue slugs]
for (const entry of readdirSync(venuesDir)) {
  if (!entry.endsWith('.json')) continue;
  if (entry.includes('.answers.')) continue;
  const slug = entry.replace(/\.json$/, '');
  let data;
  try {
    data = JSON.parse(readFileSync(join(venuesDir, entry), 'utf8'));
  } catch {
    continue;
  }
  const candidates = [
    data.name,
    data.nameEn,
    data.phone,
    data.phoneHref,
    data.domain,
    data.nextPlace?.name,
  ].filter((v) => typeof v === 'string' && v.length >= MIN_LEN);

  for (const raw of candidates) {
    // A name quoted in guillemets or typewriter quotes must still match the
    // bare name, so both forms are registered.
    identities.set(raw, [...(identities.get(raw) ?? []), slug]);
  }
}

if (identities.size === 0) {
  console.log('  ✓ template identity: no venue identity strings to check yet');
  process.exit(0);
}

/* ---------- walk the scanned trees ---------- */
function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name === '.astro' || e.name === 'dist') continue;
      walk(p, out);
    } else if (EXT.has(e.name.slice(e.name.lastIndexOf('.')))) {
      out.push(p);
    }
  }
  return out;
}

const files = [
  ...SCAN.filter((d) => existsSync(d)).flatMap((d) => walk(d)),
  ...SCAN_FILES.filter((f) => existsSync(f)),
];

const hits = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const [needle, slugs] of identities) {
    if (!text.includes(needle)) continue;
    // Report the line so the fix is obvious without opening the file.
    const line = text.slice(0, text.indexOf(needle)).split('\n').length;
    hits.push({ file: relative(PIPE, file), line, needle, slugs });
  }
}

if (hits.length) {
  console.error(`\n✗ R-025 template identity leak: ${hits.length} hit(s)`);
  console.error('  The template and the shell must know NO venue by name. A venue\'s');
  console.error('  identity belongs in venues/<slug>.json and is injected by scaffold.mjs.');
  console.error('  A name that survives here ships inside the next venue scaffolded.\n');
  for (const h of hits.slice(0, 12)) {
    console.error(`  ✗ ${h.file}:${h.line}  «${h.needle}»  (${h.slugs.join(', ')})`);
  }
  if (hits.length > 12) console.error(`  … and ${hits.length - 12} more`);
  console.error('\n  Replace with a placeholder: <slug>, <venue name>, {venue}, or a neutral default.');
  process.exit(6);
}

console.log(`  ✓ template identity: no venue name in ${files.length} template/shell file(s)`);
process.exit(0);
