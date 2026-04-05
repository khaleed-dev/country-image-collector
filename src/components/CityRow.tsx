"use client";

import { City } from "@/types";
import { Trash, Search, Spinner } from "./Icons";
import { ImageGrid } from "./ImageGrid";

interface Props {
  city: City;
  countryName: string;
  countryId: string;
  onRemove: () => void;
  onUpdate: (updates: Partial<City>) => void;
  onSearch: () => void;
  onToggleImage: (imageId: string) => void;
}

export function CityRow({
  city,
  onRemove,
  onUpdate,
  onSearch,
  onToggleImage,
}: Props) {
  const selectedCount = city.selectedImageIds.size;
  const totalResults = city.searchResults.length;

  return (
    <div className="border border-neutral-200 dark:border-neutral-700 rounded-xl bg-white dark:bg-neutral-900 overflow-hidden">
      <div className="flex items-center gap-3 p-3">
        <span className="font-medium text-sm text-neutral-900 dark:text-neutral-100 min-w-[100px]">
          {city.name}
        </span>

        <select
          value={city.imageCount}
          onChange={(e) => onUpdate({ imageCount: parseInt(e.target.value) })}
          className="px-2 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 focus:ring-2 focus:ring-emerald-500 outline-none"
          title="Number of images"
        >
          <option value={2}>2 images</option>
          <option value={3}>3 images</option>
          <option value={5}>5 images</option>
          <option value={10}>10 images</option>
        </select>

        <select
          value={city.aspectRatio}
          onChange={(e) =>
            onUpdate({ aspectRatio: e.target.value as City["aspectRatio"] })
          }
          className="px-2 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 focus:ring-2 focus:ring-emerald-500 outline-none"
          title="Aspect ratio"
        >
          <option value="horizontal">Horizontal</option>
          <option value="vertical">Vertical</option>
          <option value="square">Square</option>
          <option value="any">Any</option>
        </select>

        {totalResults > 0 && (
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {selectedCount}/{totalResults} selected
          </span>
        )}

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={onSearch}
            disabled={city.isSearching}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {city.isSearching ? (
              <Spinner className="w-3.5 h-3.5" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
            Search
          </button>
          <button
            onClick={onRemove}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Remove place"
          >
            <Trash className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {city.searchError && (
        <div className="mx-3 mb-3 px-3 py-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg">
          {city.searchError}
        </div>
      )}

      {(city.searchResults.length > 0 || city.isSearching) && (
        <div className="px-3 pb-3">
          <ImageGrid
            images={city.searchResults}
            selectedIds={city.selectedImageIds}
            onToggle={onToggleImage}
            isSearching={city.isSearching}
          />
        </div>
      )}
    </div>
  );
}
