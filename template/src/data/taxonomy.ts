import raw from './taxonomy.json';

export type Label = { el: string; en: string };
export type Concept = {
  prefLabel: Label;
  altLabel?: Partial<Record<'el' | 'en', string[]>>;
  definition?: Label;
  broader?: string;
  narrower?: string[];
  related?: string[];
  topConceptOf?: string;
};

export const scheme = raw.scheme;
export const concepts: Record<string, Concept> = raw.concepts as Record<string, Concept>;

export function label(id: string, locale: 'el' | 'en'): string {
  return concepts[id]?.prefLabel?.[locale] ?? id;
}

export function children(id: string): string[] {
  return Object.entries(concepts).filter(([, c]) => c.broader === id).map(([k]) => k);
}
