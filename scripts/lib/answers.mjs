// Answers from the human form are kept in a separate file so the Google-derived
// venue record stays reproducible: re-resolving the place must not wipe what the
// owner typed. readiness/scaffold merge this on top of the venue.
import { readFileSync, existsSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';

export function answersPathFor(venuePath) {
  return join(dirname(venuePath), basename(venuePath, '.json') + '.answers.json');
}

export function readAnswers(venuePath) {
  const p = answersPathFor(venuePath);
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {};
}

// map_to -> value. "a.b.c" creates nested objects; null deletes so an omitted
// answer never leaves a stale value behind.
export function applyAnswers(venue, answers) {
  const out = JSON.parse(JSON.stringify(venue));
  for (const [path, value] of Object.entries(answers)) {
    if (path.startsWith('_')) continue; // meta keys are handled explicitly
    const keys = path.split('.');
    let node = out;
    for (let i = 0; i < keys.length - 1; i++) {
      if (node[keys[i]] == null || typeof node[keys[i]] !== 'object') node[keys[i]] = {};
      node = node[keys[i]];
    }
    const last = keys[keys.length - 1];
    if (value === null || value === '' || (Array.isArray(value) && value.length === 0)) delete node[last];
    else node[last] = value;
  }
  if (answers._go) out._go = answers._go;
  return out;
}

/**
 * The form gives "Κατηγορία: πιάτο" lines because that is what an owner can
 * actually type. The template needs structured sections, so parse here — one
 * place, tested — instead of hoping every caller guesses the shape.
 *
 * "Ορεκτικά: Σιουφίκτα, Χαλαντοδολμάδες"  ->  one section, two dishes
 * "Κυρίως: Κόκορας" twice               ->  merged into one section
 */
export function parseMenuLines(lines) {
  const sections = [];
  const byName = new Map();
  for (const raw of lines ?? []) {
    const line = String(raw).trim();
    if (!line) continue;
    const i = line.search(/[:：]/);
    const sectionName = i > 0 ? line.slice(0, i).trim() : 'Μενού';
    const rest = i > 0 ? line.slice(i + 1).trim() : line;
    if (!rest) continue;
    const dishes = rest.split(/\s*[,;]\s*/).filter(Boolean).map((name) => ({ name }));
    let sec = byName.get(sectionName);
    if (!sec) {
      sec = { section: sectionName, dishes: [] };
      byName.set(sectionName, sec);
      sections.push(sec);
    }
    sec.dishes.push(...dishes);
  }
  return sections;
}

export function countDishes(venue) {
  return (venue.menu ?? []).reduce((n, s) => n + (Array.isArray(s?.dishes) ? s.dishes.length : 0), 0);
}
