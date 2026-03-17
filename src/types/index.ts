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

export interface SearchOptions {
  queryTemplate: string;
  safeSearch: boolean;
  resultsPerCall: number;
}

export interface AppState {
  countries: Country[];
  searchOptions: SearchOptions;
  darkMode: boolean;
}

export const DEFAULT_SEARCH_OPTIONS: SearchOptions = {
  queryTemplate:
    "{city} {country} tourism famous places beautiful landscape photography",
  safeSearch: true,
  resultsPerCall: 20,
};
