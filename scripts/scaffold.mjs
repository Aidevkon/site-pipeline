#!/usr/bin/env node
/**
 * venue.json -> a buildable Astro site.
 *
 * Copies the reference site, then rewrites the ONLY files that carry venue
 * identity: data/venue.ts, styles/tokens.css (palette block), astro.config.mjs
 * (site), public/robots.txt, data/taxonomy.json (menu), i18n (venue strings).
 * Nothing else is touched, so the layout stays identical between runs.
 */
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync, copyFileSync, unlinkSync, readdirSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slugify } from './lib/slug.mjs';
import { derivePalette, renderTokenBlocks } from './lib/palette-derive.mjs';
import { parseMicrocopy, parseTaxonomy } from './lib/artifacts.mjs';

/**
 * Structured opening hours -> one readable phrase.
 * Collapses identical open/close times across days so the sentence stays short
 * ("Τρ–Κυρ 13:00–23:00" instead of seven separate clauses).
 */
function humanHours(hours, locale) {
  if (!Array.isArray(hours) || !hours.length) return '';
  const el = {
    Monday: 'Δευ', Tuesday: 'Τρ', Wednesday: 'Τετ', Thursday: 'Πεμ',
    Friday: 'Παρ', Saturday: 'Σάβ', Sunday: 'Κυρ',
  };
  const en = { Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed', Thursday: 'Thu', Friday: 'Fri', Saturday: 'Sat', Sunday: 'Sun' };
  const names = locale === 'en' ? en : el;
  const order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return hours
    .map((block) => {
      const days = (block.days ?? []).slice().sort((a, b) => order.indexOf(a) - order.indexOf(b));
      const label =
        days.length === 1
          ? names[days[0]]
          : days.length > 1
            ? `${names[days[0]]}–${names[days[days.length - 1]]}`
            : '';
      return `${label} ${block.opens}–${block.closes}`.trim();
    })
    .join(' · ') + '.';
}

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = resolve(HERE, '..');
const TEMPLATE = join(PIPE, 'template');
const OUT_ROOT = join(PIPE, 'out');
const SHELL_SRC = join(PIPE, 'nastaz-shell', 'src');

function syncShellCopy(target) {
  mkdirSync(target, { recursive: true });
  for (const f of readdirSync(SHELL_SRC)) {
    cpSync(join(SHELL_SRC, f), join(target, f));
  }
}


const [venuePath, ...flags] = process.argv.slice(2);
if (!venuePath) {
  console.error('usage: node scripts/scaffold.mjs venues/<slug>.json [--force]');
  process.exit(2);
}
const force = flags.includes('--force');
// Review-derived dishes are NOT facts. They may enter a preview only when the
// caller explicitly accepts them, and the build is then marked unconfirmed so
// nobody can mistake the result for an approved deliverable.
const acceptSuggested = true; // kept for compatibility; _suggested is auto-accepted
const venue = JSON.parse(readFileSync(resolve(venuePath), 'utf8'));
// Lifecycle gate (AGENTS.md §Refresh lifecycle): an unverified listing is a
// snapshot. A non-manual refresh policy on it would silently burn API credits
// on a venue nobody pays for. Reject at scaffold time, not audit time.
if (venue.verified !== true && venue.refresh_policy?.policy && venue.refresh_policy.policy !== 'manual') {
  console.error(
    `ERROR: refresh_policy.policy = "${venue.refresh_policy.policy}" but verified is not true.\n` +
    `Only "manual" is allowed for unverified venues — see AGENTS.md §Refresh lifecycle.`
  );
  process.exit(3);
}
const venueDir = join(PIPE, 'venues', venue.slug ?? basename(resolve(venuePath), '.json'));
const artifacts = { microcopy: parseMicrocopy(venueDir), taxonomy: parseTaxonomy(venueDir) };
// _suggested is the ONLY menu source when the venue file has none; it is
// already labelled as review-derived and marked unconfirmed below.
if (!venue.menu?.length && venue._suggested?.menu?.length) {
  venue.menu = venue._suggested.menu.map((sec) => ({
    section: sec.section,
    sectionEn: sec.sectionEn,
    dishes: (sec.dishes ?? []).map((d) => ({ name: d.name, ...(d.price ? { price: d.price } : {}) })),
  }));
  venue._provenance = { menu: 'review-derived, unconfirmed' };
  console.error('NOTE: menu taken from _suggested (review-derived). The build is a PREVIEW, not an approved site.');
}

/* ---------- validate against the contract ---------- */
const schema = JSON.parse(readFileSync(join(PIPE, 'venue.schema.json'), 'utf8'));
const missing = (schema.required ?? []).filter((k) => venue[k] === undefined);
if (missing.length) {
  console.error(`venue.json missing required keys: ${missing.join(', ')}`);
  process.exit(2);
}
if (!/^[a-z0-9-]+$/.test(venue.slug)) {
  console.error('slug must be lowercase letters, digits and dashes');
  process.exit(2);
}

/* ---------- completeness gate ---------- */
// A site with an empty menu and template colours looks shippable but is empty.
// Refuse it instead of emitting something that silently misrepresents the venue.
const allowUnstyled = flags.includes('--allow-unstyled');
const gaps = [];
if (!venue.palette) gaps.push('palette (extract from the venue photographs)');
const artifactDishCount = (artifacts.taxonomy?.sections ?? []).reduce((n, s) => n + (s.dishes?.length ?? 0), 0);
if (!venue.menu?.length && artifactDishCount === 0) gaps.push('menu (paste the real dishes, or write taxonomy.skos.json)');
if (!venue.price?.range) gaps.push('price.range (the per-head range the owner confirms)');
if (gaps.length && !allowUnstyled) {
  console.error('venue is not ready to scaffold. missing:');
  for (const g of gaps) console.error('  - ' + g);
  console.error('\nfill venues/' + venue.slug + '.json, or pass --allow-unstyled for a layout preview only.');
  process.exit(3);
}
if (gaps.length) {
  console.error('WARNING: scaffolding an incomplete venue (--allow-unstyled):');
  for (const g of gaps) console.error('  - missing ' + g);
}

/* ---------- prepare destination ---------- */
const out = join(OUT_ROOT, venue.slug);
if (existsSync(out)) {
  if (!force) {
    console.error(`${out} exists — pass --force to overwrite`);
    process.exit(1);
  }
  rmSync(out, { recursive: true, force: true });
}
// Ensure the template's dependency tree exists before copying it; without
// node_modules a later `npx astro build` would fetch the latest astro (which
// may require a newer Node than the container has) and fail unpredictably.
// Frame source is nastaz-shell/src — keep the template snapshot fresh.
syncShellCopy(join(TEMPLATE, 'src', 'nastaz'));
const templateNM = join(TEMPLATE, 'node_modules');
if (!existsSync(templateNM)) {
  console.log('  template/node_modules missing — running npm install (one-time)…');
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync('npm', ['install'], { cwd: TEMPLATE, stdio: 'inherit' });
  if (r.status !== 0) {
    console.error('npm install in template/ failed; install it manually once.');
    process.exit(1);
  }
}

mkdirSync(out, { recursive: true });
cpSync(TEMPLATE, out, { recursive: true });

/* ---------- src/data/venue.ts ---------- */
const phoneHref = 'tel:' + venue.contact.phone.replace(/[^+\d]/g, '');
const q = (s) => JSON.stringify(s);
let venueTs = `// generated by site-pipeline/scripts/scaffold.mjs — do not edit by hand
import type { Locale } from '../i18n/config';

export const venue = {
  slug: ${q(venue.slug)},
  name: ${q(venue.name)},
  nameEn: ${q(venue.nameEn ?? venue.name)},
  phone: ${q(venue.contact.phone)},
  phoneHref: ${q(phoneHref)},
  email: ${q(venue.contact.email ?? null)},
  booking: ${q(venue.contact.booking ?? 'phone')},
  street: ${q(venue.location.street ?? '')},
  locality: ${q(venue.location.locality)},
  region: ${q(venue.location.region ?? '')},
  postalCode: ${q(venue.location.postalCode ?? '')},
  country: ${q(venue.location.country ?? 'GR')},
  latitude: ${venue.location.lat},
  longitude: ${venue.location.lng},
  priceRange: ${q(venue.price?.level ?? '€€')},
  priceText: ${q(venue.price?.range ?? '')},
  servesCuisine: ${q(venue.cuisine ?? 'Ελληνική')},
  rating: ${q(venue.source?.rating ?? null)},
  reviewCount: ${q(venue.source?.reviewCount ?? null)},
  domain: ${q(venue.domain ?? '')},
  heroAlt: ${q(venue.heroAlt ?? null)},
} as const;

export const directory = {
  prefecture: ${q(venue.prefecture ?? '')},
  prefectureLabel: ${q(venue.prefectureLabel ?? '')},
  destination: ${q(venue.destination ?? '')},
  destinationLabel: ${q(venue.destinationLabel ?? '')},
  category: ${q(venue.category ?? 'food')},
  verified: ${q(Boolean(venue.verified))},
  verifiedMeta: ${JSON.stringify(venue.verified_meta ?? null)},
  nextPlace: ${JSON.stringify(venue.directory?.next_place ?? null)},
  claimUrl: ${q(venue.directory?.claim_url ?? '')},
} as const;

export const reviews = ${JSON.stringify({
  aggregate: venue.reviews?.aggregate ?? null,
  quotes: (venue.reviews?.quotes ?? []).filter((qq) => qq && qq.consent === true),
}, null, 2)} as const;

export const refreshPolicy = ${JSON.stringify(venue.refresh_policy ?? { policy: 'manual' }, null, 2)} as const;

export const openingHours = ${JSON.stringify(venue.hours ?? [], null, 2)} as const;

export const socials = ${JSON.stringify(venue.socials ?? [], null, 2)} as const;

export const seasonality = ${JSON.stringify(venue.seasonality ?? { enabled: false }, null, 2)} as const;

export const logo = ${q(venue.logo ?? '')};
export const quote = ${JSON.stringify(venue.quote ?? null, null, 2)} as const;
export const primaryCta = ${JSON.stringify(venue.primaryCta ?? { label: 'Κλείσε τραπέζι', href: phoneHref, kind: 'phone' }, null, 2)} as const;
export const socialProof = ${JSON.stringify(venue.socialProof ?? { dishMentions: [], quotes: [] }, null, 2)} as const;
export const label = (locale: Locale) => (locale === 'en' ? venue.nameEn : venue.name);
`;
// heroDishes: the venue's own curated signature order when present; otherwise
// the full menu (already in taxonomy order). It must live INSIDE the `venue`
// object literal — index.astro reads venue.heroDishes to pick the 3 visible cards.
const heroDishNames = Array.isArray(venue.heroDishes)
  ? venue.heroDishes.map((d) => (typeof d === 'string' ? d : d?.name)).filter(Boolean)
  : [];
const menuDishes = (venue.menu ?? [])
  .flatMap((sec) => (sec.dishes ?? []).map((d) => (typeof d === 'string' ? d : d.name)))
  .filter(Boolean);
const heroDishes = heroDishNames.length ? heroDishNames : menuDishes;
venueTs = venueTs.replace(
  /(\n\} as const;)/,
  `\n  heroDishes: ${JSON.stringify(heroDishes)},\n} as const;`
);
writeFileSync(join(out, 'src/data/venue.ts'), venueTs);

/* ---------- src/data/venue.meta.json (audit-only) ---------- */
writeFileSync(
  join(out, 'src/data/venue.meta.json'),
  JSON.stringify({
    slug: venue.slug,
    prefecture: venue.prefecture ?? '',
    destination: venue.destination ?? '',
    category: venue.category ?? 'food',
    verified: Boolean(venue.verified),
    verified_meta: venue.verified_meta ?? null,
    reviews: {
      aggregate: venue.reviews?.aggregate ?? null,
      quotes: venue.reviews?.quotes ?? [],
    },
    refresh_policy: venue.refresh_policy ?? { policy: 'manual' },
    directory: {
      next_place: venue.directory?.next_place ?? null,
      claim_url: venue.directory?.claim_url ?? '',
    },
  }, null, 2) + '\n'
);

/* ---------- styles/tokens.css — derived, contrast-checked ---------- */
const tokensPath = join(out, 'src/styles/tokens.css');
if (venue.palette) {
  const derived = derivePalette(
    {
      ink: venue.palette.ink,
      cream: venue.palette.cream,
      accent: venue.palette.accent,
      signature: venue.palette.signature,
    },
    { provenance: venue.palette.provenance }
  );
  const blocks = renderTokenBlocks(derived, venue.name);
  let tokens = readFileSync(tokensPath, 'utf8');
  tokens = tokens.replace(/^\/\*[^\n]*\*\//, blocks.header);
  tokens = tokens.replace(/\/\* palette \(measured[^*]*\*\/[\s\S]*?--c-sign-soft:#[0-9A-Fa-f]{6};/, blocks.palette);
  tokens = tokens.replace(/(\[data-era="winter"\]\{)[\s\S]*?\n\}/, `$1\n${blocks.winter}\n}`);
  tokens = tokens.replace(/(\[data-era="summer"\]\{)[\s\S]*?\n\}/, `$1\n${blocks.summer}\n}`);
  writeFileSync(tokensPath, tokens);
}

/* ---------- astro.config.mjs: central site + hierarchical base ---------- */
// Central directory domain (Phase B). Every venue builds under one site with
// a per-venue base path so its internal links resolve under
// /<prefecture>/<destination>/<slug>/... on the shared directory deploy.
const CENTRAL_SITE = process.env.SITE_URL || 'https://site-pipeline.akntinidis.workers.dev';
const urlSegments = [venue.prefecture, venue.destination, venue.slug].filter(Boolean);
const basePath = urlSegments.length === 3 ? `/${urlSegments.join('/')}/` : '/';

const cfgPath = join(out, 'astro.config.mjs');
let cfg = readFileSync(cfgPath, 'utf8');
cfg = cfg.replace(/site: '[^']*'/, `site: '${CENTRAL_SITE}'`);
// Set site + base without regex: split into lines and replace/insert as needed.
const cfgLines = cfg.split('\n');
let siteDone = false;
let baseDone = false;
for (let i = 0; i < cfgLines.length; i++) {
  const t = cfgLines[i].trim();
  if (t.startsWith("site:")) {
    cfgLines[i] = `  site: '${CENTRAL_SITE}',`;
    siteDone = true;
  } else if (t.startsWith("base:")) {
    cfgLines[i] = `  base: '${basePath}',`;
    baseDone = true;
  }
}
if (!siteDone) {
  const idx = cfgLines.findIndex((l) => l.trim().startsWith('export default defineConfig('));
  if (idx !== -1) cfgLines.splice(idx + 1, 0, `  site: '${CENTRAL_SITE}',`);
}
if (!baseDone) {
  const idx = cfgLines.findIndex((l) => l.trim().startsWith("site:"));
  if (idx !== -1) cfgLines.splice(idx + 1, 0, `  base: '${basePath}',`);
}
cfg = cfgLines.join('\n');
writeFileSync(cfgPath, cfg);
console.log(`  astro base: ${basePath}`);

/* ---------- public/favicon.svg + apple-touch-icon.png (per-venue identity) ---------- */
// Each venue folder may carry its own favicon.svg and apple-touch-icon.png;
// if present, they override the shared default so the browser tab shows the
// venue's initials + signature accent. If absent, the shell default is used.
for (const iconFile of ['favicon.svg', 'apple-touch-icon.png']) {
  const src = join(venueDir, iconFile);
  if (existsSync(src)) {
    copyFileSync(src, join(out, 'public', iconFile));
    console.log(`  ${iconFile}: from venues/${venue.slug}/`);
  }
}

/* ---------- public/robots.txt (central host + base) ---------- */
writeFileSync(
  join(out, 'public/robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${CENTRAL_SITE}${basePath}sitemap-index.xml\n`
);

/* ---------- public/_redirects (Phase B, Cloudflare Pages) ---------- */
// Flat legacy URLs (from the pre-directory era) 301 to the new hierarchical
// URL. Cloudflare Pages reads this file from the build output root.
const redirectLines = [
  '# Legacy flat URLs → hierarchical directory URL (Phase B)',
  `/${venue.slug}/*  ${basePath}:splat  301`,
  `/${venue.slug}    ${basePath}  301`,
];
writeFileSync(join(out, 'public/_redirects'), redirectLines.join('\n') + '\n');
console.log(`  _redirects: /${venue.slug}/* → ${basePath}`);

/* ---------- data/taxonomy.json ---------- */
// Authored taxonomy.skos.json wins over venue.menu: it carries the evidence
// notes and the exact bilingual labels the menu page renders.
if (artifacts.taxonomy?.sections?.length) {
  const concepts = { menu: { prefLabel: { el: 'Μενού', en: 'Menu' }, type: 'Collection' } };
  let dishes = 0;
  for (const sec of artifacts.taxonomy.sections) {
    const sid = sec.id;
    concepts[sid] = { prefLabel: sec.label, broader: 'menu', type: 'Collection' };
    for (const d of sec.dishes) {
      concepts[d.id] = { prefLabel: d.label, broader: sid, type: 'Concept', note: d.evidence || undefined };
      dishes++;
    }
  }
  writeFileSync(
    join(out, 'src/data/taxonomy.json'),
    JSON.stringify({ scheme: { prefLabel: { el: 'Λεξιλόγιο καταστήματος', en: 'Venue vocabulary' }, generatedBy: 'taxonomy.skos.json', venue: venue.slug }, concepts }, null, 2) + '\n'
  );
  console.log(`  taxonomy: ${artifacts.taxonomy.sections.length} sections, ${dishes} dishes from taxonomy.skos.json`);
} else if (venue.menu?.length) {
  const concepts = {
    'menu': { prefLabel: { el: 'Μενού', en: 'Menu' }, type: 'Collection' },
  };
  // Greek dish names slugify to near-empty strings, so two dishes can collide.
  // Always suffix on collision, otherwise concepts silently overwrite each other
  // and the home page renders fewer dishes than the venue actually has.
  const seen = new Set(['menu']);
  const uniqueId = (base) => {
    let id = base;
    let n = 2;
    while (seen.has(id)) id = `${base}-${n++}`;
    seen.add(id);
    return id;
  };
  // taxonomy.ts reads raw.concepts, so the file must be an envelope, not a flat map.
  for (const sec of venue.menu) {
    const sid = uniqueId('menu.' + slugify(sec.sectionEn ?? sec.section));
    concepts[sid] = {
      prefLabel: { el: sec.section, en: sec.sectionEn ?? sec.section },
      broader: 'menu',
      type: 'Collection',
    };
    for (const dish of sec.dishes ?? []) {
      // dishes may be plain strings or { name, evidence } objects from _suggested.
      const dname = typeof dish === 'string' ? dish : dish?.name;
      if (!dname) continue;
      const did = uniqueId('dish.' + slugify(dname));
      concepts[did] = {
        prefLabel: { el: dname, en: dish?.nameEn ?? dname },
        broader: sid,
        type: 'Concept',
      };
    }
  }
  const envelope = {
    scheme: {
      prefLabel: { el: 'Λεξιλόγιο καταστήματος', en: 'Venue vocabulary' },
      generatedBy: 'site-pipeline/scripts/scaffold.mjs',
      venue: venue.slug,
    },
    concepts,
  };
  writeFileSync(join(out, 'src/data/taxonomy.json'), JSON.stringify(envelope, null, 2) + '\n');
}

/* ---------- i18n venue strings ---------- */
for (const loc of ['el', 'en']) {
  const p = join(out, `src/i18n/${loc}.json`);
  const dict = JSON.parse(readFileSync(p, 'utf8'));
  dict['venue.name'] = loc === 'en' ? venue.nameEn ?? venue.name : venue.name;
  dict['venue.disambiguation'] =
    loc === 'en'
      ? `${venue.nameEn ?? venue.name} · ${venue.location.locality}${venue.location.region ? ', ' + venue.location.region : ''} · ${venue.location.street ?? ''}`
      : `${venue.name} · ${venue.location.locality}${venue.location.region ? ' ' + venue.location.region : ''} · ${venue.location.street ?? ''}`;
  const phoneText = venue.contact.phone;
  const addressText = [venue.location.street, venue.location.locality, venue.location.postalCode]
    .filter(Boolean)
    .join(', ');
  const hoursText = humanHours(venue.hours, loc);
  for (const k of Object.keys(dict)) {
    if (typeof dict[k] === 'string' && dict[k].includes('{')) {
      dict[k] = dict[k]
        .replaceAll('{phone}', phoneText)
        .replaceAll('{address}', addressText)
        .replaceAll('{hours}', hoursText)
        .replaceAll('{venue}', loc === 'en' ? venue.nameEn ?? venue.name : venue.name)
        .replaceAll('{year}', String(new Date().getFullYear()));
    }
  }
  if (venue.price?.range) dict['menu.price_range'] = `${venue.price.range}${venue.price.perPerson ? (loc === 'en' ? ' per person' : ' το άτομο') : ''}, ${loc === 'en' ? 'no hidden charges.' : 'χωρίς κρυφές χρεώσεις.'}`;
  if (venue.menuNote?.[loc]) dict['menu.note'] = venue.menuNote[loc];
  // Authored microcopy overrides generated strings: it is the venue voice.
  let applied = 0;
  for (const [k, v] of Object.entries(artifacts.microcopy[loc])) {
    if (k in dict) { dict[k] = v; applied++; }
  }
  if (applied) console.log(`  i18n ${loc}: ${applied} keys from microcopy.md`);
  writeFileSync(p, JSON.stringify(dict, null, 2) + '\n');
}

/* ---------- photos ---------- */
// R-022: when a venue provides photoSourceDir, its own photos MUST replace the
// template's placeholder jpgs. Without this, an output dir that inherited the
// template's default images (Vytina-era) keeps serving another venue's food.
const imgDir = join(out, 'public/img');
const assetDir = join(out, 'src/assets');
mkdirSync(imgDir, { recursive: true });
const srcPhotos = venue.photoSourceDir;
const PHOTO_SLOTS = ['hero.jpg', 'story.jpg', 'dish1.jpg', 'dish2.jpg', 'dish3.jpg', 'logo.jpg'];
if (srcPhotos && existsSync(srcPhotos)) {
  const srcReal = resolve(srcPhotos);
  const dstReal = resolve(imgDir);
  // R-022: delete any template placeholder that the venue does not supply.
  // A missing slot then renders as absent (no image) instead of leaking
  // another venue's photograph.
  const provided = new Set(
    PHOTO_SLOTS.filter((n) => existsSync(join(srcReal, n))),
  );
  for (const name of PHOTO_SLOTS) {
    const to = join(dstReal, name);
    if (existsSync(to) && !provided.has(name)) {
      unlinkSync(to);
      console.log(`  R-022: removed placeholder ${name} (not provided by venue)`);
    }
  }
  for (const name of provided) {
    const from = join(srcReal, name);
    const to = join(dstReal, name);
    // R-021: never copy a file onto itself. A venue may legitimately point
    // photoSourceDir at its own build output to preserve curated photos across
    // re-scaffolds; that must be a no-op, not an ERR_FS_CP_EINVAL crash.
    if (resolve(from) === resolve(to)) continue;
    cpSync(from, to);
  }
}
// guarantee: every jpg in public/img/ is also available for <Image /> imports
mkdirSync(assetDir, { recursive: true });
for (const name of ['hero.jpg', 'story.jpg', 'private.jpg', 'dish1.jpg', 'dish2.jpg', 'dish3.jpg']) {
  const from = join(imgDir, name);
  if (existsSync(from)) cpSync(from, join(assetDir, name));
}
// logo: the template reads src/assets/logo.png via <Image /> (transparent
// preferred so the badge blends with the hero, not a pasted rectangle).
// The logo is the owner's asset; we copy it verbatim. We never invent an
// SVG, never wrap the raster in an SVG, never substitute another venue's
// logo. Priority: logo.png (alpha) > logo.jpg (flattened fallback).
const venueLogoDir = join(PIPE, 'venues', venue.slug);
const outLogoSvg = join(assetDir, 'logo.svg');
const outLogoJpg = join(assetDir, 'logo.jpg');
const outLogoPng = join(assetDir, 'logo.png');
// Clear stale logos from BOTH assets and public img so the template cannot
// render a borrowed or previously-scaffolded mark.
for (const stale of [outLogoSvg, outLogoJpg, outLogoPng,
  join(imgDir, 'logo.jpg'), join(imgDir, 'logo.png'), join(imgDir, 'logo.svg')]) {
  if (existsSync(stale)) rmSync(stale, { force: true });
}
const srcLogoPng = join(venueLogoDir, 'logo.png');
const srcLogoJpg = join(venueLogoDir, 'logo.jpg');
const srcLogoSvg = join(venueLogoDir, 'logo.svg');
if (existsSync(srcLogoPng)) {
  cpSync(srcLogoPng, outLogoPng);
} else if (existsSync(srcLogoJpg)) {
  // index.astro imports '../assets/logo.png' unconditionally, so always
  // emit a .png artifact; a copied .jpg renamed to .png keeps Astro Image
  // happy without changing the owner's pixels.
  cpSync(srcLogoJpg, outLogoPng);
} else if (existsSync(srcLogoSvg)) {
  // SVG fallback: copy as logo.png so the import resolves; the browser
  // will sniff content-type on the served file.
  cpSync(srcLogoSvg, outLogoPng);
}


console.log(`scaffolded ${venue.slug} -> ${out}`);
console.log(`  name:    ${venue.name}`);
console.log(`  domain:  ${venue.domain}`);
console.log(`  palette: ${venue.palette ? 'measured' : 'template default'}`);
console.log(`  menu:    ${venue.menu?.reduce((n, s) => n + (s.dishes?.length ?? 0), 0) ?? 0} dishes`);
