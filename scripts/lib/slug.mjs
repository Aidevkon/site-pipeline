/**
 * One slug function for the whole pipeline.
 *
 * Greek (and Cyrillic, and Arabic) text strips to an empty string under a plain
 * [^a-z0-9] filter, so `slugify('Παραδοσιακή Ταβέρνα')` used to return the
 * fallback and every Greek venue wrote to venues/venue.json — a silent collision
 * that would overwrite the previous venue. Transliterate first, fall back last.
 */
const MAP = {
  // greek lowercase
  '\u03b1': 'a', '\u03b2': 'v', '\u03b3': 'g', '\u03b4': 'd', '\u03b5': 'e', '\u03b6': 'z', '\u03b7': 'i',
  '\u03b8': 'th', '\u03b9': 'i', '\u03ba': 'k', '\u03bb': 'l', '\u03bc': 'm', '\u03bd': 'n', '\u03be': 'x',
  '\u03bf': 'o', '\u03c0': 'p', '\u03c1': 'r', '\u03c3': 's', '\u03c2': 's', '\u03c4': 't', '\u03c5': 'y',
  '\u03c6': 'f', '\u03c7': 'ch', '\u03c8': 'ps', '\u03c9': 'o',
  // cyrillic (a few common ones, for future venues)
  '\u0430': 'a', '\u0431': 'b', '\u0432': 'v', '\u0433': 'g', '\u0434': 'd', '\u0435': 'e', '\u0436': 'zh',
  '\u0437': 'z', '\u0438': 'i', '\u043a': 'k', '\u043b': 'l', '\u043c': 'm', '\u043d': 'n', '\u043e': 'o',
  '\u043f': 'p', '\u0440': 'r', '\u0441': 's', '\u0442': 't', '\u0443': 'u', '\u0444': 'f', '\u0445': 'kh',
  '\u0446': 'ts', '\u0447': 'ch', '\u0448': 'sh', '\u0449': 'shch', '\u044b': 'y', '\u044d': 'e', '\u044e': 'yu',
  '\u044f': 'ya',
};

export function slugify(input, fallback = 'venue') {
  const latin = String(input ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u03b1-\u03c9\u0430-\u044f]/g, (c) => MAP[c] ?? '');
  return latin.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || fallback;
}

export function uniqueIdFactory(reserved = []) {
  const seen = new Set(reserved);
  return (base) => {
    let id = base;
    let n = 2;
    while (seen.has(id)) id = `${base}-${n++}`;
    seen.add(id);
    return id;
  };
}
