"use client";

import { useState } from "react";
import { Country, City, SearchOptions } from "@/types";
import { ChevronDown, ChevronRight, Plus, Trash } from "./Icons";
import { CityRow } from "./CityRow";
import { searchCityImages, delay } from "@/lib/search";
import { toast } from "./Toast";

interface Props {
  country: Country;
  searchOptions: SearchOptions;
  onRemove: () => void;
  onToggleCollapse: () => void;
  onAddCity: (name: string) => void;
  onRemoveCity: (cityId: string) => void;
  onUpdateCity: (cityId: string, updates: Partial<City>) => void;
  onToggleImage: (cityId: string, imageId: string) => void;
  onSetSearchResults: (
    cityId: string,
    results: import("@/types").SerperImage[],
    autoSelectCount: number
  ) => void;
  onSetCitySearching: (cityId: string, isSearching: boolean) => void;
  onSetCitySearchError: (cityId: string, error: string) => void;
}

export function CountryCard({
  country,
  searchOptions,
  onRemove,
  onToggleCollapse,
  onAddCity,
  onRemoveCity,
  onUpdateCity,
  onToggleImage,
  onSetSearchResults,
  onSetCitySearching,
  onSetCitySearchError,
}: Props) {
  const [newPlaceName, setNewPlaceName] = useState("");
  const [showAddPlace, setShowAddPlace] = useState(false);

  const handleAddPlace = () => {
    const name = newPlaceName.trim();
    if (!name) return;
    onAddCity(name);
    setNewPlaceName("");
    setShowAddPlace(false);
  };

  const handleSearchCity = async (city: City) => {
    onSetCitySearching(city.id, true);
    try {
      const results = await searchCityImages(
        city.name,
        country.name,
        city.aspectRatio,
        searchOptions.queryTemplate,
        searchOptions.safeSearch,
        searchOptions.resultsPerCall,
        searchOptions.searchLanguage
      );
      onSetSearchResults(city.id, results, city.imageCount);
      toast(
        "success",
        `Found ${results.length} images for ${city.name}`
      );
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Search failed";
      onSetCitySearchError(city.id, msg);
      toast("error", `Search failed for ${city.name}: ${msg}`);
    }
  };

  const handleSearchAll = async () => {
    for (const city of country.cities) {
      await handleSearchCity(city);
      await delay(300);
    }
  };

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-700">
        <button
          onClick={onToggleCollapse}
          className="text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors"
        >
          {country.isCollapsed ? <ChevronRight /> : <ChevronDown />}
        </button>

        <h2 className="font-semibold text-neutral-900 dark:text-neutral-100">
          {country.name}
        </h2>

        <span className="text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full">
          {country.cities.length}{" "}
          {country.cities.length === 1 ? "place" : "places"}
        </span>

        <div className="ml-auto flex items-center gap-2">
          {country.cities.length > 0 && (
            <button
              onClick={handleSearchAll}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            >
              Search All
            </button>
          )}
          <button
            onClick={onRemove}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Remove country"
          >
            <Trash />
          </button>
        </div>
      </div>

      {/* Content */}
      {!country.isCollapsed && (
        <div className="p-4 space-y-3">
          {country.cities.length === 0 && !showAddPlace && (
            <p className="text-sm text-neutral-500 dark:text-neutral-400 text-center py-4">
              No places yet. Add a city, landmark, or attraction to get started.
            </p>
          )}

          {country.cities.map((city) => (
            <CityRow
              key={city.id}
              city={city}
              countryName={country.name}
              countryId={country.id}
              onRemove={() => onRemoveCity(city.id)}
              onUpdate={(updates) => onUpdateCity(city.id, updates)}
              onSearch={() => handleSearchCity(city)}
              onToggleImage={(imageId) => onToggleImage(city.id, imageId)}
            />
          ))}

          {/* Add place */}
          {showAddPlace ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newPlaceName}
                onChange={(e) => setNewPlaceName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddPlace();
                  if (e.key === "Escape") {
                    setShowAddPlace(false);
                    setNewPlaceName("");
                  }
                }}
                placeholder="Place name (e.g. Hagia Sophia, Gobustan Park...)"
                autoFocus
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
              <button
                onClick={handleAddPlace}
                disabled={!newPlaceName.trim()}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setShowAddPlace(false);
                  setNewPlaceName("");
                }}
                className="px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAddPlace(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-600 dark:text-neutral-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-neutral-800 rounded-lg transition-colors w-full"
            >
              <Plus className="w-4 h-4" />
              Add Place
            </button>
          )}
        </div>
      )}
    </div>
  );
}
