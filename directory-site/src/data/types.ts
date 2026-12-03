export interface VenueSummary {
  slug: string;
  name: string;
  destination: string;
  destinationLabel: string;
  prefecture: string;
  prefectureLabel: string;
  category: string;
  categoryLabel: string;
  shortDescription: string;
  rating?: number;
  reviewCount?: number;
  priceRange?: string;
  url: string;
}

export interface GuideSummary {
  slug: string;
  title: string;
  description: string;
  prefecture: string;
  prefectureLabel: string;
  destinations: string[];
  destinationLabels: string[];
  publishDate: string;
  url: string;
}

export interface PrefectureSummary {
  slug: string;
  label: string;
  venueCount: number;
  destinationCount: number;
  venues: VenueSummary[];
  destinations: { slug: string; label: string; venueCount: number }[];
}

export interface DirectoryData {
  venues: VenueSummary[];
  guides: GuideSummary[];
  prefectures: PrefectureSummary[];
  generatedAt: string;
  totalVenues: number;
  totalGuides: number;
}
