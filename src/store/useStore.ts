"use client";

import { useState, useCallback, useEffect } from "react";
import {
  AppState,
  Country,
  City,
  SerperImage,
  SearchOptions,
  DEFAULT_SEARCH_OPTIONS,
} from "@/types";

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

const STORAGE_KEY = "tourism-collector-state";

function loadState(): AppState | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    // Restore Set objects for selectedImageIds
    parsed.countries = parsed.countries.map((c: Country) => ({
      ...c,
      cities: c.cities.map((city: City) => ({
        ...city,
        selectedImageIds: new Set(city.selectedImageIds || []),
      })),
    }));
    return parsed;
  } catch {
    return null;
  }
}

function saveState(state: AppState) {
  if (typeof window === "undefined") return;
  try {
    const serializable = {
      ...state,
      countries: state.countries.map((c) => ({
        ...c,
        cities: c.cities.map((city) => ({
          ...city,
          selectedImageIds: Array.from(city.selectedImageIds),
        })),
      })),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  } catch {
    // Ignore storage errors
  }
}

export function useAppStore() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [searchOptions, setSearchOptions] = useState<SearchOptions>(
    DEFAULT_SEARCH_OPTIONS
  );
  const [darkMode, setDarkMode] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = loadState();
    if (saved) {
      setCountries(saved.countries);
      setSearchOptions(saved.searchOptions);
      setDarkMode(saved.darkMode);
    }
    setInitialized(true);
  }, []);

  // Save to localStorage on changes
  useEffect(() => {
    if (!initialized) return;
    saveState({ countries, searchOptions, darkMode });
  }, [countries, searchOptions, darkMode, initialized]);

  // Apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const addCountry = useCallback((name: string) => {
    setCountries((prev) => [
      ...prev,
      { id: generateId(), name, cities: [], isCollapsed: false },
    ]);
  }, []);

  const removeCountry = useCallback((countryId: string) => {
    setCountries((prev) => prev.filter((c) => c.id !== countryId));
  }, []);

  const toggleCollapseCountry = useCallback((countryId: string) => {
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId ? { ...c, isCollapsed: !c.isCollapsed } : c
      )
    );
  }, []);

  const addCity = useCallback((countryId: string, name: string) => {
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId
          ? {
              ...c,
              cities: [
                ...c.cities,
                {
                  id: generateId(),
                  name,
                  imageCount: 2,
                  aspectRatio: "horizontal",
                  searchResults: [],
                  selectedImageIds: new Set<string>(),
                  isSearching: false,
                  searchError: null,
                },
              ],
            }
          : c
      )
    );
  }, []);

  const removeCity = useCallback((countryId: string, cityId: string) => {
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId
          ? { ...c, cities: c.cities.filter((city) => city.id !== cityId) }
          : c
      )
    );
  }, []);

  const updateCity = useCallback(
    (countryId: string, cityId: string, updates: Partial<City>) => {
      setCountries((prev) =>
        prev.map((c) =>
          c.id === countryId
            ? {
                ...c,
                cities: c.cities.map((city) =>
                  city.id === cityId ? { ...city, ...updates } : city
                ),
              }
            : c
        )
      );
    },
    []
  );

  const toggleImageSelection = useCallback(
    (countryId: string, cityId: string, imageId: string) => {
      setCountries((prev) =>
        prev.map((c) =>
          c.id === countryId
            ? {
                ...c,
                cities: c.cities.map((city) => {
                  if (city.id !== cityId) return city;
                  const newSelected = new Set(city.selectedImageIds);
                  if (newSelected.has(imageId)) {
                    newSelected.delete(imageId);
                  } else {
                    newSelected.add(imageId);
                  }
                  return { ...city, selectedImageIds: newSelected };
                }),
              }
            : c
        )
      );
    },
    []
  );

  const setSearchResults = useCallback(
    (
      countryId: string,
      cityId: string,
      results: SerperImage[],
      autoSelectCount: number
    ) => {
      setCountries((prev) =>
        prev.map((c) =>
          c.id === countryId
            ? {
                ...c,
                cities: c.cities.map((city) => {
                  if (city.id !== cityId) return city;
                  const autoSelected = new Set(
                    results.slice(0, autoSelectCount).map((r) => r.id)
                  );
                  return {
                    ...city,
                    searchResults: results,
                    selectedImageIds: autoSelected,
                    isSearching: false,
                    searchError: null,
                  };
                }),
              }
            : c
        )
      );
    },
    []
  );

  const setCitySearching = useCallback(
    (countryId: string, cityId: string, isSearching: boolean) => {
      setCountries((prev) =>
        prev.map((c) =>
          c.id === countryId
            ? {
                ...c,
                cities: c.cities.map((city) =>
                  city.id === cityId ? { ...city, isSearching } : city
                ),
              }
            : c
        )
      );
    },
    []
  );

  const setCitySearchError = useCallback(
    (countryId: string, cityId: string, error: string) => {
      setCountries((prev) =>
        prev.map((c) =>
          c.id === countryId
            ? {
                ...c,
                cities: c.cities.map((city) =>
                  city.id === cityId
                    ? { ...city, isSearching: false, searchError: error }
                    : city
                ),
              }
            : c
        )
      );
    },
    []
  );

  const exportList = useCallback(() => {
    const data = countries.map((c) => ({
      name: c.name,
      cities: c.cities.map((city) => ({
        name: city.name,
        imageCount: city.imageCount,
        aspectRatio: city.aspectRatio,
      })),
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tourism-collector-list.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [countries]);

  const importList = useCallback((json: string) => {
    try {
      const data = JSON.parse(json);
      const imported: Country[] = data.map(
        (c: { name: string; cities: { name: string; imageCount?: number; aspectRatio?: string }[] }) => ({
          id: generateId(),
          name: c.name,
          isCollapsed: false,
          cities: c.cities.map((city) => ({
            id: generateId(),
            name: city.name,
            imageCount: city.imageCount || 2,
            aspectRatio: city.aspectRatio || "horizontal",
            searchResults: [],
            selectedImageIds: new Set<string>(),
            isSearching: false,
            searchError: null,
          })),
        })
      );
      setCountries(imported);
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    countries,
    searchOptions,
    darkMode,
    initialized,
    setSearchOptions,
    setDarkMode: useCallback((v: boolean) => setDarkMode(v), []),
    addCountry,
    removeCountry,
    toggleCollapseCountry,
    addCity,
    removeCity,
    updateCity,
    toggleImageSelection,
    setSearchResults,
    setCitySearching,
    setCitySearchError,
    exportList,
    importList,
  };
}
