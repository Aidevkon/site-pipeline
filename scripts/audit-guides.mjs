#!/usr/bin/env node
/**
 * Guides audit — the guide pages had NO gate before this script.
 *
 * Why it exists (R-026): the guide `vytina-where-to-stay-and-eat` shipped six
 * smart quotes around «Παντελής» and «άλλης εποχής» because the only quote
 * check lived in `template/scripts/audit.mjs`, which audits venue builds and
 * never sees a guide page. A source file with a typographic error passed
 * every gate in the pipeline and reached production.
 *
 * Scope: the built guides output only. Source JSON is not inspected; the
 * rendered page is what the reader sees, and the same string can be correct
 * in source and wrong after markdown rendering.
 *
 * Checks:
 *   guides.greek-guillemets  — no " “ ” inside a Greek context
 *   guides.raw-markdown      — no unrendered ** or markdown link syntax visible
 *   guides.no-raw-i18n       — no i18n key placeholders left in the HTML
 *
 * Exit 0 clean, exit 1 on any FAIL so it gates the pipeline.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const PIPE = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(PIPE, 'guides-site', 'dist');
const GREEK = /[\u0370-\u03ff\u1f00-\u1fff]/;

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let files;
try {
  files = walk(DIST);
} catch {
  console.error('audit-guides: guides-site/dist not found — build first');
  process.exit(2);
}
if (!files.length) {
  console.log('  ✓ guides audit: no built guide pages to check');
  process.exit(0);
}

const report = [];
const add = (id, status, detail) => report.push({ id, status, detail });

const quotes = [];
const markdown = [];
const rawKeys = [];

for (const file of files) {
  const rel = relative(DIST, file);
  const html = readFileSync(file, 'utf8');

  // visible text: strip scripts, styles, tags, entities
  const vis = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ');

  for (const m of vis.matchAll(/["“”]/g)) {
    const win = vis.slice(Math.max(0, m.index - 60), m.index + 60);
    if (!GREEK.test(win)) continue;
    quotes.push(`${rel}: ${m[0]} in Greek text → …${win.trim().slice(0, 80)}…`);
  }

  // unrendered markdown: bold markers or link syntax in visible text
  for (const m of vis.matchAll(/\*\*|\]\(http/g)) {
    const win = vis.slice(Math.max(0, m.index - 40), m.index + 40);
    markdown.push(`${rel}: ${m[0]} → …${win.trim().slice(0, 70)}…`);
  }

  // leftover i18n keys: dotted identifiers in kebab/snake case at a word boundary
  for (const m of vis.matchAll(/\b(?:guide|footer|nav|cta)\.[a-z0-9_]+(?:\.[a-z0-9_]+)*\b/g)) {
    rawKeys.push(`${rel}: ${m[0]}`);
  }
}

add('guides.greek-guillemets', quotes.length ? 'FAIL' : 'PASS',
  quotes.length ? quotes.slice(0, 3).join(' | ') : 'Greek prose in every guide page uses «» only');
add('guides.raw-markdown', markdown.length ? 'FAIL' : 'PASS',
  markdown.length ? markdown.slice(0, 3).join(' | ') : 'no unrendered markdown markers in visible text');
add('guides.no-raw-i18n', rawKeys.length ? 'FAIL' : 'PASS',
  rawKeys.length ? rawKeys.slice(0, 3).join(' | ') : 'no raw i18n keys in rendered guides');

let fails = 0;
for (const r of report) {
  const mark = r.status === 'PASS' ? '✓' : '✗';
  if (r.status !== 'PASS') fails += 1;
  console.log(`  ${mark} ${r.id.padEnd(26)} ${r.detail}`);
}
console.log(`  guides audit: ${report.length - fails} pass, ${fails} fail across ${files.length} page(s)`);
process.exit(fails ? 1 : 0);
