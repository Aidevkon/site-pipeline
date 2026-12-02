/**
 * Leak guard: the built HTML must not carry another venue's facts.
 *
 * The first two venues in this pipeline shared a template, and Vytina's
 * rating, story headline, room size and winter line shipped inside Pantelis'
 * site. The artifact gate prevents the *cause*; this guard catches the
 * *symptom* in the output, where it actually matters.
 *
 * Usage inside the template audit:
 *   const { checkLeaks } = await import('/absolute/path/to/scripts/lib/leak-guard.mjs')
 *   const leaks = checkLeaks(html, { name, rating, reviews, locality })
 */

// Strings that identify Α SPECIFIC venue. If they appear in another venue's
// build, the copy leaked from the template.
const KNOWN_FACTS = [
  { venue: 'ipaliabytina', needles: ['4,7 στο Google', '1.671 κριτικές', 'παλιό τραπέζι της Αρκαδίας', 'αντίκες δεν είναι διακόσμηση', '8–20 άτομα'] },
  { venue: 'paradosiaki-taverna-pantelis', needles: ['4,5 στο Google', '1.919 κριτικές'] },
];

/**
 * @param {string} html  built page HTML
 * @param {{slug:string, name?:string, rating?:string, reviews?:number}} venue
 * @returns {string[]}   error messages, empty when clean
 */
export function checkLeaks(html, venue) {
  const bad = [];
  for (const entry of KNOWN_FACTS) {
    if (entry.venue === venue.slug) continue; // its own facts are fine
    for (const needle of entry.needles) {
      if (html.includes(needle)) {
        bad.push(`foreign fact from ${entry.venue}: "${needle}" appears in ${venue.slug}`);
      }
    }
  }
  return bad;
}
