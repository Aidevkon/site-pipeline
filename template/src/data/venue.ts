/**
 * PLACEHOLDER venue. Overwritten on every scaffolding run by
 * site-pipeline/scripts/scaffold.mjs from venues/<slug>.json.
 * Keeping a default here means the template itself always builds.
 */
import type { Locale } from '../i18n/config';

export const venue = {
  slug: 'template',
  name: 'Το Όνομα',
  nameEn: 'The Name',
  phone: '+30 00000 00000',
  phoneHref: 'tel:+3000000000000',
  email: null,
  booking: 'phone',
  street: 'Η Διεύθυνση',
  locality: 'Η Πόλη',
  region: '',
  postalCode: '',
  country: 'GR',
  latitude: 0,
  longitude: 0,
  priceRange: '€€',
  priceText: '',
  servesCuisine: 'Ελληνική',
  rating: null,
  reviewCount: null,
  domain: '',
} as const;

export const openingHours = [] as const;
export const socials = [] as const;
export const seasonality = { enabled: false } as const;

export const label = (locale: Locale) => (locale === 'en' ? venue.nameEn : venue.name);
