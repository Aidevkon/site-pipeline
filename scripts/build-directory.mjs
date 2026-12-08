#!/usr/bin/env node
/**
 * Build the Nastaz Guide directory site.
 * Reads venues/*.json + guides/*.json, produces directory-site/src/data/directory.json,
 * then runs astro build in directory-site/ and copies output to out/__directory__/dist/.
 * Pilot-first: only venues with _go.confirmed and guides with _go:true are included.
 */
import { readFileSync, readdirSync, existsSync, rmSync, mkdirSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VENUES_DIR = join(ROOT, 'venues');
const GUIDES_DIR = join(ROOT, 'guides');
const DIR_SITE = join(ROOT, 'directory-site');
const SHELL_SRC = join(ROOT, 'nastaz-shell', 'src');

function syncShellCopy(target) {
  mkdirSync(target, { recursive: true });
  for (const f of readdirSync(SHELL_SRC)) cpSync(join(SHELL_SRC, f), join(target, f));
}

const OUT_DIR = join(ROOT, 'out', '__directory__');
const DATA_FILE = join(DIR_SITE, 'src', 'data', 'directory.json');

const CATEGORY_LABELS = { food: 'Φαγητό', yachting: 'Yachting', activities: 'Δραστηριότητες' };
const PREFECTURE_LABELS = { arkadia: 'Αρκαδία', argolida: 'Αργολίδα', attiki: 'Αττική', korinthia: 'Κορινθία', lakonia: 'Λακωνία', messinia: 'Μεσσηνία' };
const DESTINATION_LABELS = {
  vytina: 'Βυτίνα',
  dimitsana: 'Δημητσάνα',
  stemnitsa: 'Στεμνίτσα',
  lagkadia: 'Λαγκάδια',
  tripoli: 'Τρίπολη',
  nafplio: 'Ναύπλιο',
};

function labelFor(map, slug) {
  return map[slug] || slug.charAt(0).toUpperCase() + slug.slice(1);
}

function isActive(venue) {
  if (!venue._go) return false;
  if (typeof venue._go === 'object' && venue._go.confirmed === true) return true;
  return false;
}

function shortDescription(v) {
  // Use owner-provided intro or first story paragraph, trimmed
  const candidates = [
    v.owner_description,
    v.story?.intro,
    v.about?.short,
    v.description,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.length > 0) return c.length > 160 ? c.slice(0, 157) + '…' : c;
  }
  return '';
}

function loadVenues() {
  const files = readdirSync(VENUES_DIR).filter((f) => f.endsWith('.json') && !f.includes('.answers'));
  const venues = [];
  for (const f of files) {
    const raw = JSON.parse(readFileSync(join(VENUES_DIR, f), 'utf8'));
    if (!isActive(raw)) { console.log(`  skip ${f} (not _go.confirmed)`); continue; }
    const slug = raw.slug || f.replace(/\.json$/, '');
    venues.push({
      slug,
      name: raw.name,
      destination: raw.destination,
      destinationLabel: labelFor(DESTINATION_LABELS, raw.destination),
      prefecture: raw.prefecture,
      prefectureLabel: labelFor(PREFECTURE_LABELS, raw.prefecture),
      category: raw.category || 'food',
      categoryLabel: labelFor(CATEGORY_LABELS, raw.category || 'food'),
      shortDescription: shortDescription(raw),
      rating: raw.reviews?.aggregate?.rating ?? raw.rating?.score ?? null,
      reviewCount: raw.reviews?.aggregate?.total ?? raw.rating?.count ?? null,
      priceRange: raw.price?.range ?? raw.price_range ?? null,
      heroImage: `/img/venues/${slug}-hero.jpg`,
      url: `/${raw.prefecture}/${raw.destination}/${slug}/`,
    });
  }
  return venues;
}

function loadGuides() {
  if (!existsSync(GUIDES_DIR)) return [];
  const files = readdirSync(GUIDES_DIR).filter((f) => f.endsWith('.json'));
  const guides = [];
  for (const f of files) {
    const raw = JSON.parse(readFileSync(join(GUIDES_DIR, f), 'utf8'));
    if (raw._go !== true) { console.log(`  skip guide ${f} (_go not true)`); continue; }
    guides.push({
      slug: raw.slug,
      title: raw.title,
      description: raw.description,
      prefecture: raw.prefecture,
      prefectureLabel: labelFor(PREFECTURE_LABELS, raw.prefecture),
      destinations: raw.destinations || [],
      destinationLabels: (raw.destinations || []).map((d) => labelFor(DESTINATION_LABELS, d)),
      publishDate: raw.publishDate,
      url: `/${raw.prefecture}/guides/${raw.slug}/`,
    });
  }
  return guides;
}

function groupPrefectures(venues) {
  const byPref = new Map();
  for (const v of venues) {
    if (!byPref.has(v.prefecture)) {
      byPref.set(v.prefecture, {
        slug: v.prefecture,
        label: v.prefectureLabel,
        venues: [],
        destinations: new Map(),
      });
    }
    const p = byPref.get(v.prefecture);
    p.venues.push(v);
    if (!p.destinations.has(v.destination)) {
      p.destinations.set(v.destination, { slug: v.destination, label: v.destinationLabel, venueCount: 0 });
    }
    p.destinations.get(v.destination).venueCount++;
  }
  const result = [];
  for (const [slug, p] of byPref) {
    const dests = [...p.destinations.values()].sort((a, b) => a.label.localeCompare(b.label, 'el'));
    result.push({
      slug,
      label: p.label,
      venueCount: p.venues.length,
      destinationCount: dests.length,
      venues: p.venues.sort((a, b) => a.name.localeCompare(b.name, 'el')),
      destinations: dests,
    });
  }
  return result.sort((a, b) => a.label.localeCompare(b.label, 'el'));
}

async function main() {
  console.log('▸ build-directory: reading data');
  const venues = loadVenues();
  const guides = loadGuides();
  console.log(`  active venues: ${venues.length}`);
  console.log(`  active guides: ${guides.length}`);

  if (venues.length === 0) {
    console.log('▸ no active venues — directory build skipped (no empty state)');
    return;
  }

  const prefectures = groupPrefectures(venues);
  const directory = {
    venues,
    guides,
    prefectures,
    generatedAt: new Date().toISOString(),
    totalVenues: venues.length,
    totalGuides: guides.length,
  };

  mkdirSync(dirname(DATA_FILE), { recursive: true });
  (await import('node:fs')).writeFileSync(DATA_FILE, JSON.stringify(directory, null, 2));
  console.log(`  wrote ${DATA_FILE}`);

  // Copy hero images from each venue's photos folder into the directory public assets,
  // so the directory deploy is self-contained (Cloudflare Workers serves dist-all/).
  const VENUES_IMG_DIR = join(DIR_SITE, 'public', 'img', 'venues');
  mkdirSync(VENUES_IMG_DIR, { recursive: true });
  for (const v of venues) {
    // Primary source: venues/<slug>/photos/hero.jpg (curated/owner-provided)
    // Fallback: out/<slug>/public/img/hero.jpg (scaffolded from venue data)
    const candidates = [
      join(VENUES_DIR, v.slug, 'photos', 'hero.jpg'),
      join(ROOT, 'out', v.slug, 'public', 'img', 'hero.jpg'),
    ];
    const src = candidates.find((p) => existsSync(p));
    if (!src) {
      console.log(`  no hero for ${v.slug}, skipping (PhotoCard will render without image)`);
      continue;
    }
    const dest = join(VENUES_IMG_DIR, `${v.slug}-hero.jpg`);
    cpSync(src, dest);
    console.log(`  hero ${v.slug} -> img/venues/${v.slug}-hero.jpg (from ${src.replace(ROOT + '/', '')})`);
  }

  syncShellCopy(join(DIR_SITE, 'src', 'nastaz'));

  console.log('▸ build-directory: astro build');
  try {
    execSync('npx astro build', { cwd: DIR_SITE, stdio: 'inherit' });
  } catch (err) {
    console.error('✗ astro build failed');
    process.exit(1);
  }

  // Copy to out/__directory__/dist/
  const distSrc = join(DIR_SITE, 'dist');
  if (!existsSync(distSrc)) {
    console.error('✗ dist missing after build');
    process.exit(1);
  }
  if (existsSync(OUT_DIR)) rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(join(OUT_DIR, 'dist'), { recursive: true });
  cpSync(distSrc, join(OUT_DIR, 'dist'), { recursive: true });
  console.log(`  copied to ${OUT_DIR}/dist`);
  console.log('▸ build-directory: done');
}

main().catch((e) => { console.error(e); process.exit(1); });
