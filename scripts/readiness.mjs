#!/usr/bin/env node
/**
 * The gate between "we have data" and "we build a site".
 *
 * Two jobs:
 *   1. DECLARATION — print exactly what the site will publicly assert, so the
 *      owner can say yes or no before anything is generated.
 *   2. MISSING LIST — every gap with 2-3 concrete proposals and who can supply
 *      it. Nothing is filled with a placeholder; a gap either BLOCKS, is
 *      OMITTED from the site, or is replaced by an approved proposal.
 *
 * Confirmation is fingerprinted. If any declared fact changes after a yes, the
 * confirmation goes stale and the gate asks again — that is the loop.
 *
 * Exit codes: 0 ready+confirmed · 3 missing core · 4 not/stale confirmed
 *
 * Usage:
 *   node scripts/readiness.mjs venues/<slug>.json             # report
 *   node scripts/readiness.mjs venues/<slug>.json --confirm    # record yes
 *   node scripts/readiness.mjs venues/<slug>.json --json       # machine output
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve as rp, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readAnswers, applyAnswers, answersPathFor, countDishes } from './lib/answers.mjs';
import { parseTaxonomy } from './lib/artifacts.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = rp(HERE, '..');

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
if (!file) {
  console.error('usage: node scripts/readiness.mjs venues/<slug>.json [--confirm] [--json]');
  process.exit(2);
}
const asJson = args.includes('--json');
const confirm = args.includes('--confirm');

const venuePath = rp(file);
// Owner answers live in <slug>.answers.json and override the Google record.
const answers = readAnswers(venuePath);
const venue = applyAnswers(JSON.parse(readFileSync(venuePath, 'utf8')), answers);
// Dishes may live in the authored taxonomy artifact; scaffold reads it directly.
const artifactTaxonomy = parseTaxonomy(join(dirname(venuePath), venue.slug ?? basename(venuePath, '.json')));
const artifactDishes = (artifactTaxonomy?.sections ?? []).reduce((n, sec) => n + (sec.dishes?.length ?? 0), 0);
const totalDishes = () => countDishes(venue) + artifactDishes;
const intake = JSON.parse(readFileSync(join(PIPE, 'intake.json'), 'utf8'));
const catalog = JSON.parse(readFileSync(join(PIPE, 'proposals.json'), 'utf8')).proposals;

/* ---------- evaluate every core question ---------- */
const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

// a value the operator can derive legitimately (not invented) from the Google record
const derived = {
  'identity.name': (v) => v.name,
  'identity.locality': (v) => v.location?.locality,
  'contact.phone': (v) => v.contact?.phone,
  'hours.regular': (v) => (v.hours?.length ? v.hours : null),
  'photos.source': (v) => v.photos?.quality ?? (v._photos?.length ? 'guest_preview' : null),
  // declaring a per-head range IS answering "how are prices shown"; asking twice
  // for the same fact blocked a venue that had already answered.
  'menu.prices': (v) => v.price?.mode ?? (v.price?.range ? 'range' : null),
};

// go.confirm is the act of confirming, not a gap to fill — it must never appear
// in the blocking list or the gate could never be satisfied.
const CONFIRM_ID = 'go.confirm';

const rows = [];
for (const q of intake.questions) {
  if (q.tier !== 'core') continue;

  // dependency: skip if the gate it depends on is not met
  if (q.depends_on) {
    const [depId, allowed] = Object.entries(q.depends_on)[0];
    const depQ = intake.questions.find((x) => x.id === depId);
    const depVal = get(venue, depQ?.map_to ?? depId);
    const ok = Array.isArray(allowed) ? allowed.includes(depVal) : String(depVal) === String(allowed);
    if (!ok) continue;
  }

  let value = get(venue, q.map_to);
  if (q.map_to === 'menu' && !value && artifactDishes > 0) value = artifactTaxonomy.sections;
  // "exists" is not "usable": a menu whose sections carry no dishes would let
  // the gate pass and ship an empty menu page. Treat it as missing.
  if (q.map_to === 'menu' && value && totalDishes() === 0) value = null;
  const fallback = derived[q.id]?.(venue);
  const resolved = value ?? fallback ?? null;
  const filled = resolved !== null && resolved !== '' && !(Array.isArray(resolved) && resolved.length === 0);

  rows.push({
    id: q.id,
    tier: q.tier,
    question_el: q.question_el,
    map_to: q.map_to,
    // go.confirm is satisfied by --confirm, never by a value in venue.json, so it
    // must not count as a gap: otherwise the gate can never be opened.
    required: q.required !== false && q.id !== CONFIRM_ID,
    onMissing: q.onMissing ?? 'omit',
    impact: q.impact ?? [],
    value: filled ? resolved : null,
    state: filled ? (value != null ? 'declared' : 'from-google') : 'missing',
    proposal_key: proposalKeyFor(q),
  });
}

function proposalKeyFor(q) {
  if (catalog[q.id]) return q.id;
  if (q.map_to === 'photos.quality' || q.map_to === 'photos.source') return 'photos';
  if (q.map_to === 'contact.phone' && q.tier === 'core') return 'generated.phone';
  if (q.map_to === 'hours') return 'generated.hours';
  return null;
}

const blocking = rows.filter((r) => r.state === 'missing' && r.required && r.onMissing === 'block');
const omittable = rows.filter((r) => r.state === 'missing' && r.onMissing !== 'block');

/* ---------- the declaration: what the site will publicly say ---------- */
const hoursText = (venue.hours ?? [])
  .map((h) => `${(h.days ?? []).join(', ')} ${h.opens}–${h.closes}`)
  .join(' · ') || null;

const declaration = {
  'Όνομα / Name': venue.name,
  'Τοπωνύμιο / Locality': venue.location?.locality,
  'Διεύθυνση / Address': venue.location?.street || null,
  'Τηλέφωνο / Phone': venue.contact?.phone,
  'Κράτηση / Booking': venue.contact?.booking ?? 'phone',
  'Ωράριο / Hours': hoursText,
  'Τιμές / Prices': priceLine(venue),
  'Πιάτα / Dishes': totalDishes(),
  'Υπογραφή / Signature': venue.signature?.dish ?? null,
  'Διαφορά / Differentiator': venue.identity?.differentiator ?? null,
  'Φωτογραφίες / Photos': venue.photos?.quality ?? (venue._photos?.length ? 'guest_preview' : null),
  'Social / Socials': (venue.socials ?? []).map((s) => s.name).join(', ') || null,
};

function priceLine(v) {
  if (v.price?.range) return `${v.price.range}${v.price.perPerson ? ' / άτομο' : ''}`;
  if (v.price?.mode === 'on_request') return 'στο τηλέφωνο / on request';
  if (v.price?.mode === 'per_dish') return 'ανά πιάτο / per dish';
  return null;
}

const fingerprint = createHash('sha256').update(JSON.stringify(declaration)).digest('hex').slice(0, 16);
const previous = venue._go ?? {};
const confirmationValid = previous.confirmed === true && previous.fingerprint === fingerprint;

/* ---------- output ---------- */
const report = {
  venue: venue.slug,
  fingerprint,
  confirmed: confirmationValid,
  previousFingerprint: previous.fingerprint ?? null,
  blocking: blocking.map((r) => ({ id: r.id, question: r.question_el, impact: r.impact })),
  omittable: omittable.map((r) => ({ id: r.id, question: r.question_el, impact: r.impact })),
  declaration,
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const W = 64;
  const line = (c = '─') => console.log(c.repeat(W));
  console.log(`\nREADINESS  ${venue.slug}`);
  line('═');

  console.log('ΔΗΛΩΣΗ — αυτά θα δηλώνει δημόσια το site:');
  for (const [k, v] of Object.entries(declaration)) {
    const shown = v === null ? '—' : String(v);
    console.log(`  ${v === null ? '·' : '✓'} ${k.padEnd(26)} ${shown}`);
  }

  line();
  if (blocking.length) {
    console.log(`ΜΠΛΟΚΑΡΟΥΝ (${blocking.length}):`);
    for (const r of blocking) {
      console.log(`  ✗ ${r.id}`);
      console.log(`    ${r.question_el}`);
      console.log(`    επηρεάζει: ${r.impact.join(', ') || '—'}`);
      const props = catalog[r.proposal_key ?? ''] ?? [];
      for (const p of props) {
        console.log(`      ${p.id}) ${p.label_el}  ·  ${p.who}  ·  ${p.cost}`);
        console.log(`         → ${p.effect}`);
      }
      console.log('');
    }
  } else {
    console.log('ΜΠΛΟΚΑΡΟΥΝ: κανένα');
  }

  if (omittable.length) {
    console.log(`ΠΑΡΑΛΕΙΠΟΝΤΑΙ (${omittable.length}) — η ενότητα δεν θα υπάρχει, όχι placeholder:`);
    for (const r of omittable) console.log(`  ○ ${r.id} — ${r.impact.join(', ')}`);
  }

  line();
  if (confirmationValid) {
    console.log(`✓ ΕΠΙΒΕΒΑΙΩΜΕΝΟ  (${previous.confirmedAt})  fp=${fingerprint}`);
  } else if (previous.fingerprint && previous.fingerprint !== fingerprint) {
    console.log('⚠ Η προηγούμενη επιβεβαίωση ΑΚΥΡΩΘΗΚΕ — άλλαξε κάτι στη δήλωση.');
    console.log(`  πριν: ${previous.fingerprint}  τώρα: ${fingerprint}`);
  } else {
    console.log('✗ ΔΕΝ ΕΧΕΙ ΕΠΙΒΕΒΑΙΩΘΕΙ — διάβασε τη δήλωση και τρέξε --confirm');
  }
  console.log('');
}

/* ---------- record a yes ---------- */
if (confirm) {
  if (blocking.length) {
    console.error(`cannot confirm: ${blocking.length} blocking gap(s) still open`);
    process.exit(3);
  }
  // The yes belongs with the owner's answers, not in the resolved Google record:
  // re-resolving the place must not silently discard the confirmation.
  const ap = answersPathFor(venuePath);
  const store = readAnswers(venuePath);
  store._go = { confirmed: true, confirmedAt: new Date().toISOString(), fingerprint };
  writeFileSync(ap, JSON.stringify(store, null, 2) + '\n');
  console.log(`confirmed ${venue.slug} @ ${store._go.confirmedAt} fp=${fingerprint}`);
  process.exit(0);
}

/* ---------- wireframe gate ---------- */
// A build requires an approved wireframe. The approval is fingerprinted to the
// current wireframes file, so editing the wireframe invalidates the approval.
function wireframeGate(vp) {
  const slug = venue.slug ?? basename(vp, '.json');
  const dir = join(dirname(vp), slug);
  const candidates = ['wireframes.md', 'wireframe-ascii.md'];
  const src = candidates.map((f) => join(dir, f)).find((p) => existsSync(p));
  if (!src) {
    return { ok: false, reason: `no wireframe — write ${dir}/wireframes.md then approve` };
  }
  const hash = createHash('sha256').update(readFileSync(src)).digest('hex').slice(0, 16);
  const ap = join(dir, 'wireframe-approved.json');
  if (!existsSync(ap)) {
    return { ok: false, reason: `no approval — run: node scripts/readiness.mjs ${vp} --approve-wireframe`, hash, source: basename(src) };
  }
  let a;
  try { a = JSON.parse(readFileSync(ap, 'utf8')); } catch {
    return { ok: false, reason: `approval file is not valid JSON: ${ap}`, hash, source: basename(src) };
  }
  if (a.wireframe_hash !== hash) {
    return { ok: false, reason: `wireframe changed since approval (was ${a.wireframe_hash}, now ${hash})`, hash, source: basename(src) };
  }
  return { ok: true, approvedAt: a.approved_at, approvedBy: a.approved_by, hash, source: basename(src) };
}

const wireframe = wireframeGate(venuePath);
report.wireframe = wireframe;

if (args.includes('--approve-wireframe')) {
  const slug = venue.slug ?? basename(venuePath, '.json');
  const dir = join(dirname(venuePath), slug);
  const candidates = ['wireframes.md', 'wireframe-ascii.md'];
  const src = candidates.map((f) => join(dir, f)).find((p) => existsSync(p));
  if (!src) {
    console.error(`cannot approve: no wireframe in ${dir}/`);
    process.exit(3);
  }
  const hash = createHash('sha256').update(readFileSync(src)).digest('hex').slice(0, 16);
  const ap = join(dir, 'wireframe-approved.json');
  writeFileSync(ap, JSON.stringify({
    approved_at: new Date().toISOString(),
    approved_by: process.env.APPROVER ?? 'local-operator',
    source: basename(src),
    wireframe_hash: hash,
  }, null, 2) + '\n');
  console.log(`wireframe approved ${hash} (${basename(src)})`);
  process.exit(0);
}

if (!asJson) {
  if (wireframe.ok) {
    console.log(`✓ WIREFRAME ΕΓΚΕΚΡΙΜΕΝΟ  (${wireframe.approvedAt})  fp=${wireframe.hash}  [${wireframe.source}]`);
  } else {
    console.log(`✗ WIREFRAME: ${wireframe.reason}`);
  }
  console.log('');
}

if (blocking.length) process.exit(3);
if (!confirmationValid) process.exit(4);
if (!wireframe.ok) process.exit(5);
process.exit(0);
