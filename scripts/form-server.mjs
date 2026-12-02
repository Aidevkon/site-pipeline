#!/usr/bin/env node
/**
 * A fillable form for the questionnaire — because a printed report card cannot
 * be answered. The operator opens the form, types, submits; the server writes
 * <slug>.answers.json, regenerates the report card and sends them to it.
 *
 * The form is generated from intake.json, so adding a question never means
 * editing HTML. Proposals from proposals.json become radio choices so most
 * gaps are one click instead of prose.
 *
 * Usage: node scripts/form-server.mjs [port]   (default 8793)
 */
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readAnswers, answersPathFor, applyAnswers, parseMenuLines } from './lib/answers.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = resolve(HERE, '..');
const VENUES = join(PIPE, 'venues');
const OUT = join(PIPE, 'out');
const PORT = Number(process.argv[2] ?? 8793);

const intake = JSON.parse(readFileSync(join(PIPE, 'intake.json'), 'utf8'));
const catalog = JSON.parse(readFileSync(join(PIPE, 'proposals.json'), 'utf8')).proposals;

const listVenues = () =>
  readdirSync(VENUES)
    .filter((f) => f.endsWith('.json') && !f.endsWith('.answers.json'))
    .map((f) => basename(f, '.json'));

const venuePathOf = (slug) => join(VENUES, `${slug}.json`);

function readinessJson(slug) {
  const r = spawnSync(process.execPath, ['scripts/readiness.mjs', `venues/${slug}.json`, '--json'], {
    cwd: PIPE,
    encoding: 'utf8',
  });
  return { code: r.status, report: JSON.parse(r.stdout) };
}

/* ---------- HTML ---------- */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function widget(q, current, blocked) {
  const name = q.id;
  const val = current ?? '';
  const props = catalog[q.id] ?? catalog[q.proposal_key] ?? [];
  const parts = [];

  if (q.type === 'choice' && props.length) {
    parts.push('<div class="opts">');
    for (const p of props) {
      const checked = String(val) === p.id ? ' checked' : '';
      parts.push(`<label class="opt"><input type="radio" name="${esc(name)}" value="${esc(p.id)}${checked}>
        <span><b>${esc(p.id)}</b> — ${esc(p.label_el)}<br><em>${esc(p.who)} · ${esc(p.cost)} · ${esc(p.effect)}</em></span></label>`);
    }
    parts.push(`<label class="opt"><input type="radio" name="${esc(name)}" value="__other"${val && !props.some((p) => p.id === val) ? ' checked' : ''}>
      <span><b>Άλλο</b> — γράψε το παρακάτω</span></label>`);
    parts.push('</div>');
    parts.push(`<input class="other" type="text" name="${esc(name)}__other" value="${esc(props.some((p) => p.id === val) ? '' : val)}" placeholder="δική σου απάντηση">`);
  } else if (q.type === 'list') {
    const text = Array.isArray(val)
      ? val.map((v) => (typeof v === 'string' ? v : v.name ?? JSON.stringify(v))).join('\n')
      : typeof val === 'string' ? val : '';
    parts.push(`<textarea name="${esc(name)}" rows="${q.id === 'menu.sections' ? 8 : 4}" placeholder="μία γραμμή ανά στοιχείο">${esc(text)}</textarea>`);
  } else if (q.type === 'boolean') {
    parts.push(`<label class="chk"><input type="checkbox" name="${esc(name)}" value="true"${val === true ? ' checked' : ''}> ναι</label>`);
  } else if (q.type === 'number') {
    parts.push(`<input type="number" name="${esc(name)}" value="${esc(val)}" min="0">`);
  } else {
    const isLong = q.id === 'menu.sections' || q.id === 'identity.era';
    parts.push(isLong
      ? `<textarea name="${esc(name)}" rows="3" placeholder="${esc(q.hint ?? '')}">${esc(typeof val === 'object' ? JSON.stringify(val) : val)}</textarea>`
      : `<input type="text" name="${esc(name)}" value="${esc(typeof val === 'object' ? JSON.stringify(val) : val)}" placeholder="${esc(q.hint ?? '')}">`);
  }
  return parts.join('\n');
}

function formPage(slug) {
  const answers = readAnswers(venuePathOf(slug));
  const venue = applyAnswers(JSON.parse(readFileSync(venuePathOf(slug), 'utf8')), answers);
  const { report } = readinessJson(slug);
  const blocked = new Set(report.blocking.map((b) => b.id));

  const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), venue);
  const group = (tier) => {
    const qs = intake.questions.filter((q) => q.tier === tier && q.id !== 'go.confirm');
    return qs.map((q) => {
      const isBlocked = blocked.has(q.id);
      const cur = get(q.map_to);
      return `<fieldset class="q ${isBlocked ? 'blk' : ''}" data-q="${esc(q.id)}">
  <legend>${isBlocked ? '✗ ' : ''}${esc(q.question_el)}</legend>
  ${q.question_en ? `<p class="en">${esc(q.question_en)}</p>` : ''}
  ${q.why ? `<p class="why">${esc(q.why)}</p>` : ''}
  ${widget(q, cur, isBlocked)}
</fieldset>`;
    }).join('\n');
  };

  const blockers = report.blocking.length;

  return `<!doctype html><html lang="el"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(venue.name ?? slug)} — ερωτηματολόγιο</title>
<style>
:root{--bg:#faf6ef;--ink:#1d110e;--muted:#6b5a48;--rule:#d9cbb5;--bad:#9a2f1e;--ok:#3f6212;--accent:#612f1e}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Georgia,serif}
header{position:sticky;top:0;background:var(--bg);border-bottom:1px solid var(--rule);padding:.9rem 1.2rem;display:flex;gap:1rem;align-items:center;flex-wrap:wrap;z-index:5}
header h1{font-size:1.1rem;margin:0;flex:1}
.badge{font:600 .8rem/1 system-ui;padding:.45rem .6rem;border-radius:99px}
.badge.bad{background:#f6e2dd;color:var(--bad)}
.badge.ok{background:#e8f0dc;color:var(--ok)}
main{max-width:52rem;margin:0 auto;padding:1.5rem 1.2rem 8rem}
h2{margin:2rem 0 .5rem;font-size:1.25rem;border-bottom:2px solid var(--accent);padding-bottom:.3rem}
fieldset.q{border:1px solid var(--rule);border-radius:6px;background:#fff;padding:.9rem 1rem;margin:0 0 1rem}
fieldset.q.blk{border-color:var(--bad);border-left:4px solid var(--bad)}
legend{font-weight:600;padding:0 .35rem}
.en{color:var(--muted);font-size:.85rem;margin:.15rem 0 .4rem;font-style:italic}
.why{color:var(--muted);font-size:.85rem;margin:.15rem 0 .6rem}
input[type=text],input[type=number],textarea{width:100%;font:inherit;padding:.55rem .65rem;border:1px solid var(--rule);border-radius:4px;background:#fffefb}
textarea{resize:vertical}
.opts{display:grid;gap:.5rem;margin-bottom:.5rem}
.opt{display:flex;gap:.6rem;align-items:flex-start;border:1px solid var(--rule);border-radius:5px;padding:.55rem .7rem;cursor:pointer}
.opt:hover{background:#f7f1e6}
.opt em{color:var(--muted);font-size:.82rem;font-style:normal}
.chk{display:flex;gap:.5rem;align-items:center}
.bar{position:fixed;bottom:0;left:0;right:0;background:#fff;border-top:1px solid var(--rule);padding:.8rem 1.2rem;display:flex;gap:.8rem;align-items:center;box-shadow:0 -2px 12px rgba(0,0,0,.06)}
button{font:600 1rem/1 Georgia,serif;background:var(--accent);color:#fff;border:0;border-radius:4px;padding:.8rem 1.4rem;cursor:pointer}
button.ghost{background:transparent;color:var(--accent);border:1px solid var(--accent)}
.bar p{margin:0;flex:1;font-size:.9rem;color:var(--muted)}
</style>
<header>
  <h1>${esc(venue.name ?? slug)} — ερωτηματολόγιο</h1>
  <span class="badge ${blockers ? 'bad' : 'ok'}">${blockers ? blockers + ' μπλοκάρουν' : 'κανένα μπλόκα'}</span>
  <a href="/card/${esc(slug)}" target="_blank">κάρτα</a>
</header>
<form method="post" action="/form/${esc(slug)}">
<main>
<p>Συμπλήρωσε ό,τι ξέρεις. Ό,τι αφήσεις κενό <b>δεν</b> θα γεμίσει με ψεύτικο περιεχόμενο — η ενότητα απλώς δεν θα υπάρχει.</p>
<h2>Βασικά (12)</h2>
${group('core')}
<h2>Προαιρετικά (17) — προσθέτουν ενότητες</h2>
${group('more')}
</main>
<div class="bar">
  <p>Με την αποθήκευση ξαναφτιάχνεται η κάρτα και κρατιέται το ιστορικό.</p>
  <button type="submit">Αποθήκευση</button>
</div>
</form>
</html>`;
}

/* ---------- POST handling ---------- */
function parseBody(raw) {
  const out = {};
  for (const [k, v] of new URLSearchParams(raw)) {
    const key = k.replace(/\[\]$/, '');
    if (out[key] === undefined) out[key] = v;
    else if (Array.isArray(out[key])) out[key].push(v);
    else out[key] = [out[key], v];
  }
  return out;
}

function saveAnswers(slug, body) {
  const vpath = venuePathOf(slug);
  const existing = readAnswers(vpath);
  const next = { ...existing };

  for (const q of intake.questions) {
    if (q.id === 'go.confirm') continue;
    const mapTo = q.map_to ?? q.id;
    let v = body[q.id];

    // "__other" radio: the operator typed a value that no proposal covers
    if (v === '__other') v = body[q.id + '__other'];
    else if (v !== undefined && Array.isArray(v)) v = v[0];

    if (q.type === 'boolean') v = v === 'true' ? true : false;
    else if (q.type === 'list') {
      const lines = String(v ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
      // menu lines become structured sections; other lists stay strings
      v = mapTo === 'menu' ? parseMenuLines(lines) : lines;
      if (mapTo === 'menu' && !v.length) v = [''];
    }
    else if (typeof v === 'string') v = v.trim();

    const empty = v === undefined || v === '' || (Array.isArray(v) && v.length === 0) || v === '__other';
    if (empty) delete next[mapTo];
    else next[mapTo] = v;
  }
  writeFileSync(answersPathFor(vpath), JSON.stringify(next, null, 2) + '\n');
}

function regenerateCard(slug) {
  const r = spawnSync(process.execPath, ['scripts/report-card.mjs', `venues/${slug}.json`, '--html'], {
    cwd: PIPE,
    encoding: 'utf8',
  });
  return { code: r.status, out: r.stdout + r.stderr };
}

/* ---------- server ---------- */
createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;

  if (req.method === 'GET' && p === '/') {
    const items = listVenues().map((slug) => {
      const { code, report } = readinessJson(slug);
      const b = report.blocking.length;
      const mark = code === 0 ? '✅ έτοιμο' : b ? `✗ ${b} μπλοκάρουν` : '⚠ θέλει επιβεβαίωση';
      return `<li><a href="/form/${slug}"><b>${esc(report.declaration['Όνομα / Name'] ?? slug)}</b></a> — ${mark}</li>`;
    });
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><html lang="el"><meta charset="utf-8"><title>venues</title>
<style>body{font:16px/1.6 Georgia,serif;background:#faf6ef;color:#1d110e;max-width:44rem;margin:3rem auto;padding:0 1.2rem}li{margin:.5rem 0}a{color:#612f1e}</style>
<h1>Venues</h1><ul>${items.join('')}</ul>`);
    return;
  }

  const mForm = p.match(/^\/form\/([a-z0-9-]+)\/?$/);
  if (mForm) {
    const slug = mForm[1];
    if (!existsSync(venuePathOf(slug))) { res.writeHead(404); res.end('no such venue'); return; }
    if (req.method === 'GET') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(formPage(slug));
      return;
    }
    if (req.method === 'POST') {
      let raw = '';
      req.on('data', (c) => (raw += c));
      req.on('end', () => {
        try {
          saveAnswers(slug, parseBody(raw));
          regenerateCard(slug);
          res.writeHead(303, { location: `/card/${slug}` });
          res.end();
        } catch (e) {
          res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
          res.end('save failed: ' + e.message);
        }
      });
      return;
    }
  }

  const mCard = p.match(/^\/card\/([a-z0-9-]+)\/?$/);
  if (mCard) {
    const file = join(OUT, mCard[1], 'REPORT-CARD.html');
    if (!existsSync(file)) { res.writeHead(404); res.end('no card yet'); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(readFileSync(file));
    return;
  }

  const mA = p.match(/^\/answers\/([a-z0-9-]+)\.json$/);
  if (mA) {
    const file = answersPathFor(venuePathOf(mA[1]));
    if (!existsSync(file)) { res.writeHead(404); res.end('{}'); return; }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(readFileSync(file));
    return;
  }

  res.writeHead(404, { 'content-type': 'text/plain' });
  res.end('not found');
}).listen(PORT, '0.0.0.0', () => console.log(`form server on http://0.0.0.0:${PORT}`));
