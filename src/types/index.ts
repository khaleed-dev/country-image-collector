export interface City {
  id: string;
  name: string;
  imageCount: number;
  aspectRatio: "horizontal" | "vertical" | "square" | "any";
  searchResults: SerperImage[];
  selectedImageIds: Set<string>;
  isSearching: boolean;
  searchError: string | null;
}

export interface Country {
  id: string;
  name: string;
  cities: City[];
  isCollapsed: boolean;
}

export interface SerperImage {
  id: string;
  title: string;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  thumbnailUrl: string;
  source: string;
  link: string;
}

export type SearchLanguage = "en" | "ar";

export interface SearchOptions {
  queryTemplate: string;
  safeSearch: boolean;
  resultsPerCall: number;
  searchLanguage: SearchLanguage;
}

export interface AppState {
  countries: Country[];
  searchOptions: SearchOptions;
  darkMode: boolean;
}

export const DEFAULT_SEARCH_OPTIONS: SearchOptions = {
  queryTemplate:
    "{place} {country} tourism beautiful landscape photography",
  safeSearch: true,
  resultsPerCall: 20,
  searchLanguage: "en",
};
