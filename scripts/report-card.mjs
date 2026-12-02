#!/usr/bin/env node
/**
 * The card that goes to the human before any preview build.
 *
 * The gate should not fail silently with an exit code — it must produce a
 * readable artefact that names what is missing, what it will cost, and which
 * questions only the owner can answer. This writes that card as Markdown and,
 * with --html, as a self-contained page that can be opened in a browser.
 *
 * Usage:
 *   node scripts/report-card.mjs venues/<slug>.json
 *   node scripts/report-card.mjs venues/<slug>.json --html
 *
 * Output: out/<slug>/REPORT-CARD.md  (and .html with --html)
 * Exit:   0 always — producing the card is a success, even when the venue is
 *         not ready. Readiness itself stays in readiness.mjs.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = resolve(HERE, '..');
const PIPE_DIR = join(PIPE, 'out');

const argv = process.argv.slice(2);
const venueArg = argv.find((a) => !a.startsWith('--'));
if (!venueArg) {
  console.error('usage: node scripts/report-card.mjs venues/<slug>.json [--html]');
  process.exit(2);
}
const wantHtml = argv.includes('--html');
const venuePath = resolve(venueArg);
const venue = JSON.parse(readFileSync(venuePath, 'utf8'));
const slug = venue.slug ?? basename(venueArg, '.json');
const intake = JSON.parse(readFileSync(join(PIPE, 'intake.json'), 'utf8'));
const catalog = JSON.parse(readFileSync(join(PIPE, 'proposals.json'), 'utf8')).proposals;

// readiness --json is the single source of truth for what is missing
const r = spawnSync(process.execPath, ['scripts/readiness.mjs', venuePath, '--json'], {
  cwd: PIPE,
  encoding: 'utf8',
});
let report;
try {
  report = JSON.parse(r.stdout);
} catch {
  console.error('readiness.mjs did not return JSON; run it directly to see why');
  console.error(r.stderr || r.stdout);
  process.exit(1);
}

const core = intake.questions.filter((q) => q.tier === 'core' && q.id !== 'go.confirm');
const more = intake.questions.filter((q) => q.tier === 'more');
const blocked = new Set(report.blocking.map((b) => b.id));
const omitted = new Set(report.omittable.map((o) => o.id));

const status = (id) =>
  blocked.has(id) ? 'BLOCKS' : omitted.has(id) ? 'omitted' : 'ok';

function proposalsFor(id) {
  return catalog[id] ?? [];
}

const d = report.declaration;
const lines = [];
lines.push(`# ${venue.name ?? slug} — report card`);
lines.push('');
lines.push(`Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · fingerprint \`${report.fingerprint}\``);
lines.push('');

if (report.blocking.length === 0) {
  lines.push(`**No blocking gaps.** ${report.confirmed ? 'The declaration is confirmed.' : 'The declaration still needs a yes.'}`);
} else {
  lines.push(`**${report.blocking.length} item(s) block the preview build.** Nothing will be generated until each is answered or replaced by an approved proposal.`);
}
lines.push('');

lines.push('## What the site will publicly state');
lines.push('');
lines.push('| Fact | Value |');
lines.push('|---|---|');
for (const [k, v] of Object.entries(d)) {
  lines.push(`| ${k} | ${v === null ? '_not declared — the section is omitted_' : String(v)} |`);
}
lines.push('');
lines.push('If any line above is wrong, changing it invalidates the confirmation and the card comes back.');
lines.push('');

lines.push('## Blocking gaps');
lines.push('');
if (report.blocking.length === 0) lines.push('_None._');
for (const b of report.blocking) {
  const q = intake.questions.find((x) => x.id === b.id);
  lines.push(`### \`${b.id}\``);
  lines.push('');
  lines.push(`**${q?.question_el ?? b.question}**`);
  if (q?.question_en) lines.push('');
  if (q?.question_en) lines.push(`_${q.question_en}_`);
  if (q?.why) {
    lines.push('');
    lines.push(`Why it matters: ${q.why}`);
  }
  if (b.impact?.length) {
    lines.push('');
    lines.push(`Affects: ${b.impact.join(', ')}`);
  }
  const ps = proposalsFor(b.id);
  if (ps.length) {
    lines.push('');
    lines.push('| Option | What | Who | Cost | Effect |');
    lines.push('|---|---|---|---|---|');
    for (const p of ps) {
      lines.push(`| **${p.id}** | ${p.label_el} | ${p.who} | ${p.cost} | ${p.effect} |`);
    }
    lines.push('');
    lines.push('Reply with a letter.');
  }
  lines.push('');
}

lines.push('## Omitted (no placeholder, the section will not exist)');
lines.push('');
if (report.omittable.length === 0) lines.push('_None._');
for (const o of report.omittable) {
  const q = intake.questions.find((x) => x.id === o.id);
  lines.push(`- \`${o.id}\` — ${q?.question_el ?? o.question}`);
}
lines.push('');

lines.push('## Questionnaire');
lines.push('');
lines.push(`### Core (${core.length})`);
lines.push('');
lines.push('| # | Status | Question | Answer |');
lines.push('|---|---|---|---|');
core.forEach((q, i) => {
  const st = status(q.id);
  const mark = st === 'BLOCKS' ? '✗ BLOCKS' : st === 'omitted' ? '○ omitted' : '✓';
  lines.push(`| ${i + 1} | ${mark} | ${q.question_el} | ${st === 'ok' ? '' : '____'} |`);
});
lines.push('');
lines.push(`### More (${more.length}) — optional, answering adds sections`);
lines.push('');
lines.push('| # | Status | Question | Answer |');
lines.push('|---|---|---|---|');
more.forEach((q, i) => {
  const st = status(q.id);
  const mark = st === 'ok' ? '✓' : '○ omitted';
  lines.push(`| ${i + 1} | ${mark} | ${q.question_el} | ${st === 'ok' ? '' : '____'} |`);
});
lines.push('');

lines.push('## Next');
lines.push('');
if (report.blocking.length === 0 && report.confirmed) {
  lines.push('```');
  lines.push(`node scripts/run.mjs ${venueArg} --preview`);
  lines.push('```');
} else if (report.blocking.length === 0) {
  lines.push('The facts are complete but not confirmed. Read the table above, then:');
  lines.push('');
  lines.push('```');
  lines.push(`node scripts/readiness.mjs ${venueArg} --confirm`);
  lines.push('```');
} else {
  lines.push('Answer the blocking gaps in `' + venueArg + '`, or approve a proposal letter for each.');
  lines.push('Then re-run this card — it is cheap and safe to regenerate.');
}
lines.push('');

const md = lines.join('\n');
const outDir = join(PIPE_DIR, slug);
mkdirSync(outDir, { recursive: true });
const mdPath = join(outDir, 'REPORT-CARD.md');
writeFileSync(mdPath, md);
console.log(mdPath);

if (wantHtml) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = `<!doctype html><html lang="el"><meta charset="utf-8"><title>${esc(venue.name ?? slug)} — report card</title>
<style>
:root{--bg:#faf6ef;--ink:#1d110e;--muted:#6b5a48;--rule:#d9cbb5;--bad:#9a2f1e;--ok:#3f6212}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Georgia,serif}
main{max-width:56rem;margin:0 auto;padding:3rem 1.5rem 6rem}
h1,h2,h3{font-family:Georgia,serif;line-height:1.2}
h1{font-size:2rem;margin:0 0 .25rem}
h2{margin:2.5rem 0 .75rem;border-bottom:1px solid var(--rule);padding-bottom:.35rem}
table{width:100%;border-collapse:collapse;margin:.75rem 0 1rem;font-size:.95rem}
th,td{text-align:left;padding:.5rem .6rem;border-bottom:1px solid var(--rule);vertical-align:top}
th{font-weight:600;background:#f2ead d}
code{font-family:ui-monospace,monospace;font-size:.9em}
pre{background:#fff;border:1px solid var(--rule);padding:.75rem;overflow:auto}
.muted{color:var(--muted)}
</style><main>${mdToHtml(md)}</main></html>`;

  const htmlPath = join(outDir, 'REPORT-CARD.html');
  writeFileSync(htmlPath, html);
  console.log(htmlPath);
}

function mdToHtml(md) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = (s) =>
    esc(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/_([^_]+)_/g, '<em>$1</em>');
  const out = [];
  const lines = md.split('\n');
  let inTable = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^\|/.test(l)) {
      const cells = l.split('|').slice(1, -1).map((c) => c.trim());
      if (/^[-: ]+$/.test(cells.join(''))) continue;
      if (!inTable) {
        out.push('<table><tr>' + cells.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr>');
        inTable = true;
      } else {
        out.push('<tr>' + cells.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>');
      }
      continue;
    }
    if (inTable) {
      out.push('</table>');
      inTable = false;
    }
    if (/^### /.test(l)) out.push(`<h3>${inline(l.slice(4))}</h3>`);
    else if (/^## /.test(l)) out.push(`<h2>${inline(l.slice(3))}</h2>`);
    else if (/^# /.test(l)) out.push(`<h1>${inline(l.slice(2))}</h1>`);
    else if (/^```/.test(l)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(esc(lines[i++]));
      out.push(`<pre>${buf.join('\n')}</pre>`);
    } else if (/^- /.test(l)) out.push(`<p>· ${inline(l.slice(2))}</p>`);
    else if (l.trim() === '') out.push('');
    else out.push(`<p>${inline(l)}</p>`);
  }
  if (inTable) out.push('</table>');
  return out.join('\n');
}
