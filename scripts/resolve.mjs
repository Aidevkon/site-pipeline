#!/usr/bin/env node
/**
 * Google Business name -> venues/<slug>.json (partial).
 *
 * Uses Places API (New). The legacy maps.googleapis.com/maps/api/place/*
 * endpoints are NOT enabled on this project and return REQUEST_DENIED
 * ("You're calling a legacy API"). Do not switch back to them.
 *
 * Fills what Google actually knows: place_id, coordinates, address, phone,
 * website, rating, review count, opening hours, photo refs. It cannot know the
 * palette, the menu or the voice — those are editorial. The output is marked
 * `_status: "needs-editorial"` for that reason.
 *
 * Usage: node scripts/resolve.mjs "Venue name, city" [--force]
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve as rp } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slugify } from './lib/slug.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = rp(HERE, '..');
const KEY_FILE = '/a0/usr/plugin_data/google_maps/api_key.txt';

const key = process.env.GOOGLE_MAPS_KEY || (existsSync(KEY_FILE) ? readFileSync(KEY_FILE, 'utf8').trim() : '');
if (!key) {
  console.error('no Google Maps key: set GOOGLE_MAPS_KEY or create ' + KEY_FILE);
  process.exit(2);
}

const argv = process.argv.slice(2);
const force = argv.includes('--force');
const query = argv.filter((a) => a !== '--force').join(' ').trim();
if (!query) {
  console.error('usage: node scripts/resolve.mjs "Venue name, city" [--force]');
  process.exit(2);
}

const SEARCH_FIELDS =
  'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.priceLevel,places.primaryType';
const DETAIL_FIELDS = [
  'id', 'displayName', 'formattedAddress', 'location', 'addressComponents',
  'internationalPhoneNumber', 'nationalPhoneNumber', 'websiteUri', 'rating',
  'userRatingCount', 'priceLevel', 'regularOpeningHours', 'photos', 'primaryTypeDisplayName',
].join(',');

/* ---------- 1. find the place ---------- */
const searchRes = await fetch('https://places.googleapis.com/v1/places:searchText', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Goog-Api-Key': key,
    'X-Goog-FieldMask': SEARCH_FIELDS,
  },
  body: JSON.stringify({ textQuery: query, languageCode: 'el', regionCode: 'GR' }),
});
const search = await searchRes.json();
if (!searchRes.ok) {
  console.error(`search failed ${searchRes.status}: ${search.error?.message ?? JSON.stringify(search)}`);
  process.exit(1);
}
const places = search.places ?? [];
if (!places.length) {
  console.error(`no match for "${query}"`);
  process.exit(1);
}
if (places.length > 1) {
  console.error('ambiguous: several places match. Re-run with a more specific query, or use a place id:');
  for (const p of places.slice(0, 8)) {
    console.error(`  ${p.id}  ${p.displayName?.text} — ${p.formattedAddress}`);
  }
  process.exit(1);
}

/* ---------- 2. details ---------- */
const id = places[0].id;
const detRes = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`, {
  headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': DETAIL_FIELDS, 'Accept-Language': 'el' },
});
const d = await detRes.json();
if (!detRes.ok) {
  console.error(`details failed ${detRes.status}: ${d.error?.message ?? JSON.stringify(d)}`);
  process.exit(1);
}

/* ---------- 3. shape into the venue contract ---------- */
const comp = Object.fromEntries(
  (d.addressComponents ?? []).flatMap((c) => (c.types ?? []).map((t) => [t, c.longText]))
);
const slug = slugify(d.displayName?.text ?? 'venue');
const phone = d.internationalPhoneNumber ?? d.nationalPhoneNumber ?? '';
const PRICE = { PRICE_LEVEL_INEXPENSIVE: '€', PRICE_LEVEL_MODERATE: '€€', PRICE_LEVEL_EXPENSIVE: '€€€', PRICE_LEVEL_VERY_EXPENSIVE: '€€€€' };

const venue = {
  slug,
  domain: `www.${slug}.gr`,
  name: d.displayName?.text ?? slug,
  nameEn: d.displayName?.text ?? slug,
  locale: 'el',
  secondLocale: 'en',
  cuisine: d.primaryTypeDisplayName?.text ?? 'Ελληνική',
  location: {
    lat: d.location?.latitude,
    lng: d.location?.longitude,
    street: [comp.route, comp.street_number].filter(Boolean).join(' '),
    locality: comp.locality ?? comp.postal_town ?? '',
    region: comp.administrative_area_level_1 ?? '',
    postalCode: comp.postal_code ?? '',
    country: comp.country ?? 'GR',
  },
  contact: { phone, email: null, booking: 'phone' },
  hours: groupHours(d.regularOpeningHours?.periods ?? []),
  price: {
    range: '',
    perPerson: true,
    level: PRICE[d.priceLevel] ?? '€€',
    publishDishPrices: false,
  },
  source: {
    googlePlaceId: d.id,
    rating: d.rating ?? null,
    reviewCount: d.userRatingCount ?? null,
    website: d.websiteUri ?? null,
    resolvedAt: new Date().toISOString().slice(0, 10),
  },
  socials: [],
  _status: 'needs-editorial',
  _todo: [
    'palette: extract from the venue photographs (see hospitality-site-design)',
    'menu: paste the real dishes; nothing invented',
    'price.range: state the per-head range the owner confirms',
    'socials: owner-confirmed profiles only',
    'photos: commissioned or owner-supplied; guest photos are a preview only',
  ],
  _photos: (d.photos ?? []).slice(0, 8).map((p) => ({
    name: p.name,
    url: `https://places.googleapis.com/v1/${p.name}/media?maxHeightPx=1200&maxWidthPx=1600&key=${key}`,
  })),
};

const dir = join(PIPE, 'venues');
mkdirSync(dir, { recursive: true });
const out = join(dir, `${slug}.json`);
if (existsSync(out) && !force) {
  console.error(`${out} exists — pass --force to overwrite`);
  process.exit(1);
}
writeFileSync(out, JSON.stringify(venue, null, 2) + '\n');

function groupHours(periods) {
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const rows = new Map();
  for (const p of periods) {
    if (!p.open) continue;
    const open = String((p.open.hour ?? 0) * 100 + (p.open.minute ?? 0)).padStart(4, '0');
    const close = p.close
      ? String((p.close.hour ?? 0) * 100 + (p.close.minute ?? 0)).padStart(4, '0')
      : '2359';
    const key = `${open}-${close}`;
    if (!rows.has(key)) rows.set(key, { days: [], opens: fmt(open), closes: fmt(close) });
    rows.get(key).days.push(DAYS[p.open.day ?? 0]);
  }
  return [...rows.values()];
}
function fmt(hhmm) {
  return `${hhmm.slice(0, 2)}:${hhmm.slice(2)}`;
}

console.log(`resolved ${venue.name}`);
console.log(`  place_id: ${d.id}`);
console.log(`  address:  ${d.formattedAddress}`);
console.log(`  phone:    ${phone || '(none on listing)'}`);
console.log(`  rating:   ${d.rating ?? 'n/a'} (${d.userRatingCount ?? 0})`);
console.log(`  hours:    ${venue.hours.length} rule(s)`);
console.log(`  photos:   ${venue._photos.length} ref(s)`);
console.log(`  -> ${out}`);
console.log(`\nnext: fill palette, menu and price.range, then scaffold.`);
