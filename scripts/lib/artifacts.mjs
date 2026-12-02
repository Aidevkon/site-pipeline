/**
 * Parse the four venue artifacts into structures scaffold can consume.
 *
 * microcopy.md is a set of markdown tables: | `key` | EL | EN |
 * taxonomy.skos.json is a SKOS-shaped concept list.
 *
 * Anything not parsable is returned empty rather than guessed — a silent
 * fallback to template copy is exactly the bug this module exists to prevent.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const stripBold = (s) => s.replace(/^\*\*|\*\*$/g, '').replace(/\\([-+.()])/g, '$1').trim();
const stripTicks = (s) => s.replace(/^`|`$/g, '').trim();

/**
 * Parse markdown tables of the form: | `key` | EL | EN |
 * Returns { el: {key: value}, en: {key: value} }.
 */
export function parseMicrocopy(dir) {
  const p = join(dir, 'microcopy.md');
  const out = { el: {}, en: {} };
  if (!existsSync(p)) return out;
  const lines = readFileSync(p, 'utf8').split('\n');
  for (const raw of lines) {
    const line = raw.trim();
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 3) continue;
    const [keyCell, elCell, enCell] = cells;
    if (!/^`[a-z]/.test(keyCell)) continue; // header or separator
    const key = stripTicks(keyCell);
    const el = stripBold(elCell);
    const en = stripBold(enCell);
    if (key && el) out.el[key] = el;
    if (key && en) out.en[key] = en;
  }
  return out;
}

/**
 * Parse taxonomy.skos.json into a sections/menu tree scaffold expects.
 * Returns { sections: [{id, label:{el,en}, dishes:[...]}] }
 */
export function parseTaxonomy(dir) {
  const p = join(dir, 'taxonomy.skos.json');
  if (!existsSync(p)) return null;
  const skos = JSON.parse(readFileSync(p, 'utf8'));
  const concepts = skos.concepts ?? [];
  const sections = concepts.filter((c) => c.kind === 'section');
  const dishes = concepts.filter((c) => c.kind === 'dish');
  return {
    scheme: skos.scheme,
    sections: sections.map((s) => ({
      id: s.id,
      label: s.prefLabel,
      dishes: dishes
        .filter((d) => d.broader === s.id)
        .map((d) => ({ id: d.id, label: d.prefLabel, evidence: d.note ?? '' })),
    })),
    // dishes with no broader, if any
    orphanDishes: dishes.filter((d) => !d.broader).map((d) => ({ id: d.id, label: d.prefLabel })),
    concepts,
  };
}
