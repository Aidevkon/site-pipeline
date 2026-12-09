#!/usr/bin/env node
/**
 * Freshness gate: dist-all/ is a VERSIONED build artifact, not a deploy-time
 * build. The Cloudflare Worker serves the committed dist-all/ byte-for-byte, so
 * a source change without a re-committed dist-all/ ships stale HTML.
 *
 * This gate fails when any tracked source file that feeds dist-all/ is newer
 * than the newest file in dist-all/. Same-commit rebuild is the contract.
 *
 * Usage:
 *   node scripts/check-dist-fresh.mjs         # exit 0 fresh, 4 stale
 *   node scripts/check-dist-fresh.mjs --warn  # soft: exit 0, prints warning
 */
import { execSync } from 'node:child_process';
import { statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PIPE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(PIPE, 'dist-all');
const soft = process.argv.includes('--warn');

if (!existsSync(DIST)) {
  console.error('check-dist-fresh: dist-all/ does not exist — run the build + assemble first');
  process.exit(4);
}

// Every source path that contributes to dist-all/.
const SOURCE_PATHS = [
  'template/src',
  'template/public',
  'nastaz-shell/src',
  'venues',
  'scripts/scaffold.mjs',
  'scripts/assemble.mjs',
  'scripts/lib',
  // Retired (R-028): guides-site/, guides/ and build-guides.mjs no longer feed
  // dist-all. The reader-facing guides live in nastaz-guide-magazine and the
  // old URL 301s there from assemble.mjs.
  // Retired (R-029): directory-site/, build-directory.mjs and audit-directory.mjs
  // are deleted. ADR-002 replaced the directory homepage with a 302 to the
  // magazine; there is no directory surface left to keep fresh.",
];

// Newest mtime under dist-all/ (recursive, git-tracked only).
function newestIn(dir) {
  const tracked = execSync(`git ls-files -z -- "${dir}"`, { cwd: PIPE, maxBuffer: 64 * 1024 * 1024 })
    .toString('utf8').split('\0').filter(Boolean);
  let newest = 0, newestFile = '';
  for (const f of tracked) {
    try {
      const m = statSync(join(PIPE, f)).mtimeMs;
      if (m > newest) { newest = m; newestFile = f; }
    } catch { /* removed from disk but still tracked; ignore */ }
  }
  return { newest, newestFile };
}

// Newest mtime across all source paths.
function newestSource() {
  let newest = 0, newestFile = '';
  for (const p of SOURCE_PATHS) {
    const abs = join(PIPE, p);
    if (!existsSync(abs)) continue;
    let tracked;
    try {
      tracked = execSync(`git ls-files -z -- "${p}"`, { cwd: PIPE, maxBuffer: 64 * 1024 * 1024 })
        .toString('utf8').split('\0').filter(Boolean);
    } catch { continue; }
    for (const f of tracked) {
      try {
        const m = statSync(join(PIPE, f)).mtimeMs;
        if (m > newest) { newest = m; newestFile = f; }
      } catch { /* ignore */ }
    }
  }
  return { newest, newestFile };
}

const dist = newestIn('dist-all');
const src = newestSource();

if (src.newest > dist.newest) {
  const fmt = (ms) => new Date(ms).toISOString();
  const msg =
    `\n✗ dist-all/ is STALE\n` +
    `  newest source : ${fmt(src.newest)}  ${src.newestFile}\n` +
    `  newest in dist: ${fmt(dist.newest)}  ${dist.newestFile}\n\n` +
    `  The Cloudflare Worker serves the committed dist-all/ byte-for-byte.\n` +
    `  Rebuild and commit dist-all/ in the SAME commit:\n\n` +
    `    for v in venues/*.json; do\n` +
    `      node scripts/scaffold.mjs "$v" --force\n` +
    `      ( cd out/$(basename "$v" .json) && npm run build )\n` +
    `      node scripts/assemble.mjs "$v"\n` +
    `    done\n\n` +
    `  Then: git add dist-all && git commit\n`;
  if (soft) { console.warn(msg); process.exit(0); }
  console.error(msg);
  process.exit(4);
}

console.log(`  ✓ dist-all/ is fresh (newest dist ${new Date(dist.newest).toISOString()})`);
process.exit(0);
