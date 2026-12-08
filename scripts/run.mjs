#!/usr/bin/env node
/**
 * One command: venue.json -> public preview URL.
 *
 * The pipeline is four steps and every step is a gate. A failure stops the
 * chain with the step's own exit code, so a green run means all four passed
 * rather than "the last command printed something".
 *
 *   1. readiness   declared + confirmed + wireframe approved? exit 3 / 4 / 5
 *   2. scaffold    venue.json -> a buildable Astro site      exit 2 / 3
 *   3. build       astro build (i18n prebuild runs first)    exit 1
 *   4. audit       the quality gate                          exit 1
 *   5. preview     optional public tunnel                    exit 1
 *
 * Usage:
 *   node scripts/run.mjs venues/<slug>.json
 *   node scripts/run.mjs venues/<slug>.json --preview
 *   node scripts/run.mjs venues/<slug>.json --deploy
 *   node scripts/run.mjs venues/<slug>.json --force --allow-unstyled
 *
 * Never pipe this into tail/head when the exit code matters: the pipeline's
 * status is the process status.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, appendFileSync, rmSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PIPE = resolve(HERE, '..');

const argv = process.argv.slice(2);
const venueArg = argv.find((a) => !a.startsWith('--'));
if (!venueArg) {
  console.error('usage: node scripts/run.mjs venues/<slug>.json [--preview] [--force] [--allow-unstyled]');
  process.exit(2);
}
const wantPreview = argv.includes('--preview');
const wantDeploy = argv.includes('--deploy');
const force = argv.includes('--force');
const allowUnstyled = argv.includes('--allow-unstyled');

const venuePath = resolve(venueArg);
if (!existsSync(venuePath)) {
  console.error(`no such venue file: ${venuePath}`);
  process.exit(2);
}
const venue = JSON.parse(readFileSync(venuePath, 'utf8'));
const slug = venue.slug ?? basename(venueArg, '.json');
const logPath = `/tmp/run-${slug}.log`;
rmSync(logPath, { force: true });
writeFileSync(logPath, `# run ${slug} @ ${new Date().toISOString()}\n`);

const line = (c = '─') => console.log(c.repeat(64));
const started = Date.now();
const steps = [];

function step(name, cmd, cmdArgs, opts = {}) {
  const t0 = Date.now();
  console.log(`\n▸ ${name}`);
  console.log(`  $ ${cmd} ${cmdArgs.join(' ')}`);
  const r = spawnSync(cmd, cmdArgs, {
    cwd: opts.cwd ?? PIPE,
    stdio: 'inherit',
    env: { ...process.env, ...(opts.env ?? {}) },
  });
  const status = r.status ?? 1;
  steps.push({ name, status, ms: Date.now() - t0 });
  return status;
}

function fail(stepName, status, hint) {
  appendFileSync(logPath, `\nFAIL ${stepName} exit=${status}\n`);
  line();
  console.error(`✗ ${stepName} failed (exit ${status})`);
  if (hint) console.error(`  → ${hint}`);
  console.error(`  log: ${logPath}`);
  line();
  summarize();
  process.exit(status === 0 ? 1 : status);
}

function summarize() {
  const total = ((Date.now() - started) / 1000).toFixed(1);
  line();
  console.log(`RUN ${slug}   total ${total}s`);
  for (const s of steps) {
    const mark = s.status === 0 ? '✓' : '✗';
    console.log(`  ${mark} ${s.name.padEnd(22)} exit=${s.status}  ${(s.ms / 1000).toFixed(1)}s`);
  }
  line();
}

/* ---- 1. readiness: declared, complete, confirmed ---- */
const readinessArgs = ['scripts/readiness.mjs', venuePath];
if (argv.includes('--confirm')) readinessArgs.push('--confirm');
let status = step('readiness', process.execPath, readinessArgs);
if (status === 3 || status === 4) {
  // The gate must hand the human a readable card, not just an exit code.
  step('report card', process.execPath, ['scripts/report-card.mjs', venuePath, '--html']);
  const card = join(PIPE, 'out', slug, 'REPORT-CARD.md');
  if (status === 3)
    fail('readiness', 3, `blocking gaps — read the card: ${card}`);
  fail('readiness', 4, `declaration not confirmed — read the card: ${card}, then: node scripts/readiness.mjs ${venueArg} --confirm`);
}
if (status === 5)
  fail('readiness', 5, `wireframe not approved — write venues/${slug}/wireframes.md, review it, then: node scripts/readiness.mjs ${venueArg} --approve-wireframe`);
if (status !== 0) fail('readiness', status, 'unexpected readiness failure');

/* ---- 2. artifacts: brand, tokens, microcopy, taxonomy ---- */
// The four files that carry the venue's identity. Without them, scaffold
// falls back to the template's copy — and one venue's voice leaks into the
// next one. This gate runs BEFORE scaffold and hands back exit 5.
status = step('artifacts', process.execPath, ['scripts/check-artifacts.mjs', venuePath]);
if (status !== 0)
  fail(
    'artifacts',
    status,
    'a venue without its four brand files would inherit the previous venue\'s voice — see the four required files above'
  );

/* ---- 2b. template identity (R-025): the template must know no venue by name. ----
 * Runs BEFORE scaffold. A template that names venue #1 ships venue #1's name
 * inside venue #2, and no later gate can tell that name is wrong. */
status = step('template identity', process.execPath, ['scripts/check-template-identity.mjs']);
if (status !== 0)
  fail(
    'template identity',
    status,
    'the template or shell names a real venue — replace it with a placeholder before scaffolding another one'
  );

/* ---- 3. scaffold ---- */
const scaffoldArgs = ['scripts/scaffold.mjs', venuePath];
if (force) scaffoldArgs.push('--force');
if (allowUnstyled) scaffoldArgs.push('--allow-unstyled');
status = step('scaffold', process.execPath, scaffoldArgs);
if (status !== 0)
  fail('scaffold', status, 'venue.json failed the scaffold contract — see the message above');

const siteDir = join(PIPE, 'out', slug);
if (!existsSync(siteDir)) fail('scaffold', 1, `expected output at ${siteDir} but it is not there`);

/* ---- 3. dependencies (only when missing) ---- */
if (!existsSync(join(siteDir, 'node_modules'))) {
  status = step('npm install', 'npm', ['install', '--silent'], { cwd: siteDir });
  if (status !== 0) fail('npm install', status, 'check network access to the npm registry');
} else {
  console.log('\n▸ npm install\n  (already installed, skipped)');
}

/* ---- 4. build (prebuild runs the i18n key audit) ---- */
status = step('build', 'npm', ['run', 'build'], { cwd: siteDir });
if (status !== 0)
  fail('build', status, 'a missing i18n key or a broken page — the build log names the key');

/* ---- 5. audit: the quality gate ---- */
status = step('audit', 'npm', ['run', 'audit'], { cwd: siteDir });
if (status !== 0) fail('audit', status, 'the site built but does not meet the quality rules — see the failed checks');

/* ---- 5a. guides: build editorial guides once (idempotent, skipped if none) ---- */
status = step('guides', process.execPath, ['scripts/build-guides.mjs']);
if (status !== 0) fail('guides', status, 'a guide failed to build — check guides-site/ output');

/* ---- 5a1. guides audit (R-026): the guide pages had NO gate before this. ----
 * `template/scripts/audit.mjs` audits venue builds and never sees a guide,
 * so six smart quotes around «Παντελής» reached production unchallenged. */
status = step('guides audit', process.execPath, ['scripts/audit-guides.mjs']);
if (status !== 0)
  fail('guides audit', status, 'a guide page violates the Greek typography or rendering rules — see the failed checks');

/* ---- 5a2. directory: DISABLED per ADR-002 (issue-first). ----
 * The root is a 302 to the magazine; there is no directory homepage.
 * Static assets (favicon, manifest) come from the venue templates themselves. */

/* ---- 5b. assemble: place build output in the shared directory tree ---- */
status = step('assemble', process.execPath, ['scripts/assemble.mjs', venuePath]);
if (status !== 0) fail('assemble', status, 'could not place the build under dist-all/<prefecture>/<destination>/<slug>/');

/* ---- 6. preview (optional) ---- */
let previewUrl = null;
if (wantPreview) {
  status = step('preview', 'bash', ['scripts/preview.sh', slug]);
  if (status !== 0) fail('preview', status, 'tunnel did not start; the local build at out/' + slug + '/dist is still valid');
  const urlFile = join(siteDir, '.preview-url');
  if (existsSync(urlFile)) previewUrl = readFileSync(urlFile, 'utf8').trim();
}

/* ---- 6a. deploy (optional) ---- */
let deployUrl = null;
if (wantDeploy) {
  status = step('deploy', 'bash', ['scripts/deploy.sh']);
  if (status !== 0) fail('deploy', status, 'wrangler deploy failed — check the Cloudflare token at /a0/usr/plugin_data/cloudflare/api_token.txt');
  deployUrl = 'https://site-pipeline.akntinidis.workers.dev';
}

summarize();
if (deployUrl) {
  line('═');
  console.log(`DEPLOY   ${deployUrl}`);
  line('═');
}
if (previewUrl) {
  line('═');
  console.log(`PREVIEW  ${previewUrl}`);
  line('═');
}
appendFileSync(logPath, `\nOK ${slug}\n`);
process.exit(0);
