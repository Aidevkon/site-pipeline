#!/usr/bin/env node
/**
 * Scrape a venue's Google reviews and update socialProof from real evidence.
 *
 * Deterministic replacement for the ad-hoc Python that produced the first
 * version of Pantelis's socialProof. Reads the venue JSON (placeId + heroDishes),
 * runs the Apify Google Places crawler synchronously, extracts dish mentions
 * and 5-star quotes, and either prints the proposed block (default) or writes
 * it back into the venue file (--write).
 *
 * Usage:
 *   node scripts/reviews-scrape.mjs venues/<slug>.json           # dry-run
 *   node scripts/reviews-scrape.mjs venues/<slug>.json --write   # update JSON
 *   node scripts/reviews-scrape.mjs venues/<slug>.json --max-reviews 120
 *
 * Rules (see scaffold-venue-site runbook R-023):
 *   - dishMentions must NOT intersect heroDishes
 *   - quotes are anonymised, attributed to «Επισκέπτης» with a source
 *   - the dialogue is hidden by the template when quotes.length < 2
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = resolve(HERE, '..');
const APIFY_API = 'https://api.apify.com/v2';
const ACTOR = 'compass~crawler-google-places';
const KEY_FILE = '/a0/usr/plugin_data/apify_search/api_key.txt';

// Menu dictionary: canonical label -> regex-ish keywords (lowercase Greek).
// Extend per venue by adding to venue.reviewDishes if the default set is short.
const DEFAULT_DISHES = {
  'Κόκκορας με χυλοπίτες': ['κόκκορα', 'κοκόρι', 'κόκορας', 'κόκκορας'],
  'Γιουβετσάκι προβατίνας': ['γιουβέτσι', 'γιουβετσάκι'],
  'Χειροποίητα μπιφτέκια': ['μπιφτέκι', 'μπιφτέκια'],
  'Αγριογούρουνο': ['αγριογούρουνο', 'αγριογουρουνο'],
  'Μπριζόλα γάλακτος': ['μπριζόλα', 'μπριζολα', 'μπριζόλες'],
  'Τοπικές παπαρδέλες': ['παπαρδέλες', 'παπαρδελες', 'παπαρδέλα'],
  'Αρνί': ['αρνί', 'αρνι', 'αρνάκι', 'αρνακι'],
  'Μοσχάρι': ['μοσχάρι', 'μοσχαρι', 'μοσχαράκι'],
  'Κοτόπουλο': ['κοτόπουλο', 'κοτοπουλο', 'φιλέτο κοτόπουλο'],
  'Φλογέρες': ['φλογέρες', 'φλογερες'],
  'Τηγανιά': ['τηγανιά', 'τηγανια'],
  'Μπεγιερντί': ['μπεγιερντί', 'μπεγιερντι'],
  'Τυροπιτάρι με μέλι': ['τυροπιτάρι', 'τυροπιταρι'],
  'Τυροκαυτερή': ['τυροκαυτερή', 'τυροκαυτερη'],
  'Μουσακάς': ['μουσακά', 'μουσακα'],
  'Ντολμάδες': ['ντολμάδες', 'ντολμαδες'],
};

function apifyToken() {
  try {
    const t = readFileSync(KEY_FILE, 'utf8').trim();
    if (t) return t;
  } catch { /* fall through */ }
  const env = (process.env.API_KEY_APIFY || '').trim();
  if (env) return env;
  throw new Error(`Apify token missing. Put it in ${KEY_FILE} or set API_KEY_APIFY.`);
}

function stripHtml(s) {
  return String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function scrapeReviews(placeId, maxReviews) {
  const url = `${APIFY_API}/acts/${ACTOR}/run-sync-get-dataset-items?timeout=300&memory=2048`;
  const payload = {
    startUrls: [{ url: `https://www.google.com/maps/place/?q=place_id:${placeId}` }],
    maxReviews,
    reviewsSort: 'mostRelevant',
    language: 'el',
    scrapeReviewsPersonalData: false,
  };
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apifyToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Apify ${res.status}: ${(await res.text()).slice(0, 500)}`);
  }
  const items = await res.json();
  const place = Array.isArray(items) ? items[0] : items;
  const reviews = Array.isArray(place?.reviews) ? place.reviews : [];
  return { place, reviews };
}

function countDishes(reviews, dictionary, heroDishes) {
  const heroLower = heroDishes.map((d) => d.toLowerCase());
  const counts = new Map();
  for (const r of reviews) {
    const txt = stripHtml(r.text || r.textTranslated || '').toLowerCase();
    if (!txt) continue;
    for (const [dish, kws] of Object.entries(dictionary)) {
      if (heroLower.some((h) => h.includes(dish.toLowerCase()) || dish.toLowerCase().includes(h))) continue;
      if (kws.some((k) => txt.includes(k))) {
        counts.set(dish, (counts.get(dish) || 0) + 1);
      }
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function pickQuotes(reviews, dishRanking) {
  const targets = dishRanking.slice(0, 5).map(([d]) => d);
  const out = [];
  for (const r of reviews) {
    if (r.stars !== 5) continue;
    const txt = stripHtml(r.text || r.textTranslated || '');
    if (txt.length < 70 || txt.length > 320) continue;
    const low = txt.toLowerCase();
    if (!targets.some((d) => low.includes(d.toLowerCase().slice(0, 6)))) continue;
    if (out.some((q) => q.text === txt)) continue;
    out.push({ text: txt, dishHit: targets.find((d) => low.includes(d.split(' ')[0].toLowerCase())) || '' });
    if (out.length >= 3) break;
  }
  return out;
}

async function main() {
  const argv = process.argv.slice(2);
  const venueArg = argv.find((a) => !a.startsWith('--'));
  if (!venueArg) {
    console.error('usage: reviews-scrape.mjs venues/<slug>.json [--write] [--max-reviews N]');
    process.exit(2);
  }
  const write = argv.includes('--write');
  const maxIdx = argv.indexOf('--max-reviews');
  const maxReviews = maxIdx >= 0 ? Number(argv[maxIdx + 1]) : 60;

  const venuePath = resolve(PIPE, venueArg);
  const venue = JSON.parse(readFileSync(venuePath, 'utf8'));
  if (!venue.placeId) throw new Error(`venue.placeId missing in ${venuePath}`);
  // heroDishes may be an array of objects {name, evidence, ...} or plain strings.
  const rawHero = venue.heroDishes || venue.home?.heroDishes || [];
  const heroDishes = rawHero.map((d) => (typeof d === 'string' ? d : d?.name || '')).filter(Boolean);
  if (!heroDishes.length) console.warn('warn: no heroDishes — dishMentions may collide');

  console.log(`scraping ${maxReviews} reviews for ${venue.placeId} …`);
  const { place, reviews } = await scrapeReviews(venue.placeId, maxReviews);
  const withText = reviews.filter((r) => stripHtml(r.text || r.textTranslated).length > 0);
  console.log(`place: ${place?.title} | ${place?.totalScore}★ / ${place?.reviewsCount} | reviews: ${reviews.length} (with text: ${withText.length})`);

  const dictionary = venue.reviewDishes || DEFAULT_DISHES;
  const ranking = countDishes(withText, dictionary, heroDishes);
  console.log('\ndish mentions:');
  for (const [d, n] of ranking) console.log(`  ${String(n).padStart(3)}x  ${d}`);

  const topDishes = ranking.slice(0, 3).map(([d]) => d);
  const quotes = pickQuotes(withText, ranking);
  console.log(`\nquotes chosen: ${quotes.length}`);
  for (const q of quotes) console.log(`  [${q.dishHit}] ${q.text.slice(0, 120)}…`);

  if (quotes.length < 2) {
    console.log('\nwarn: fewer than 2 usable quotes — the template will hide the dialogue (R-023).');
  }

  const proposed = {
    dishMentions: topDishes,
    quotes: quotes.map((q) => ({
      text: q.text,
      attribution: 'Επισκέπτης',
      source: 'Google Maps',
      date: String(new Date().getFullYear()),
    })),
  };

  console.log('\nproposed socialProof:');
  console.log(JSON.stringify(proposed, null, 2));

  if (!write) {
    console.log('\n(dry-run — pass --write to update the venue JSON)');
    return;
  }
  venue.socialProof = { ...(venue.socialProof || {}), ...proposed };
  writeFileSync(venuePath, JSON.stringify(venue, null, 2) + '\n');
  console.log(`\nwrote socialProof to ${venuePath}`);
}

main().catch((e) => {
  console.error(`reviews-scrape failed: ${e.message}`);
  process.exit(1);
});
