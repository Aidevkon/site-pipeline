/**
 * Compatibility shim: every component imports `venue` / `socials` from here.
 * The real values live in `venue.ts`, which site-pipeline/scripts/scaffold.mjs
 * generates from venues/<slug>.json. Never hardcode a venue in this file.
 */
export { venue, socials, openingHours, seasonality, label, heroDishes, directory, reviews, refreshPolicy, logo, quote, primaryCta, socialProof } from './venue';
