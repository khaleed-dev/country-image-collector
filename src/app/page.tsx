"use client";

import { useState, useRef } from "react";
import { useAppStore } from "@/store/useStore";
import { CountryCard } from "@/components/CountryCard";
import { SearchOptionsPanel } from "@/components/SearchOptionsPanel";
import { DownloadButton } from "@/components/DownloadModal";
import { ToastContainer, toast } from "@/components/Toast";
import { Globe, Plus, Sun, Moon, Search, Download, Upload, Spinner } from "@/components/Icons";
import { searchCityImages, delay } from "@/lib/search";

export default function Home() {
  const store = useAppStore();
  const [newCountryName, setNewCountryName] = useState("");
  const [showAddCountry, setShowAddCountry] = useState(false);
  const [isSearchingAll, setIsSearchingAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddCountry = () => {
    const name = newCountryName.trim();
    if (!name) return;
    store.addCountry(name);
    setNewCountryName("");
    setShowAddCountry(false);
  };

  const handleSearchAll = async () => {
    const allCities = store.countries.flatMap((c) =>
      c.cities.map((city) => ({ country: c, city }))
    );

    if (allCities.length === 0) {
      toast("info", "No places to search. Add some first!");
      return;
    }

    setIsSearchingAll(true);
    let successCount = 0;
    let errorCount = 0;

    for (const { country, city } of allCities) {
      store.setCitySearching(country.id, city.id, true);
      try {
        const results = await searchCityImages(
          city.name,
          country.name,
          city.aspectRatio,
          store.searchOptions.queryTemplate,
          store.searchOptions.safeSearch,
          store.searchOptions.resultsPerCall,
          store.searchOptions.searchLanguage
        );
        store.setSearchResults(country.id, city.id, results, city.imageCount);
        successCount++;
      } catch (error) {
        const msg = error instanceof Error ? error.message : "Search failed";
        store.setCitySearchError(country.id, city.id, msg);
        errorCount++;
      }
      await delay(300);
    }

    setIsSearchingAll(false);
    toast(
      errorCount > 0 ? "info" : "success",
      `Search complete: ${successCount} succeeded, ${errorCount} failed`
    );
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (store.importList(text)) {
        toast("success", "List imported successfully");
      } else {
        toast("error", "Failed to import list. Check file format.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  if (!store.initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="w-8 h-8 text-emerald-500" />
      </div>
    );
  }

  const totalCities = store.countries.reduce(
    (sum, c) => sum + c.cities.length,
    0
  );
  const totalSelected = store.countries.reduce(
    (sum, c) =>
      sum +
      c.cities.reduce((cSum, city) => cSum + city.selectedImageIds.size, 0),
    0
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-lg border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Globe className="w-6 h-6 text-emerald-600" />
              <h1 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Tourism Image Collector
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <SearchOptionsPanel
                options={store.searchOptions}
                onChange={store.setSearchOptions}
              />

              <button
                onClick={() => store.setDarkMode(!store.darkMode)}
                className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                title={store.darkMode ? "Light mode" : "Dark mode"}
              >
                {store.darkMode ? (
                  <Sun className="w-5 h-5 text-neutral-400" />
                ) : (
                  <Moon className="w-5 h-5 text-neutral-600" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="sticky top-16 z-20 bg-white/60 dark:bg-neutral-900/60 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12 gap-3">
            <div className="flex items-center gap-3 text-sm text-neutral-500 dark:text-neutral-400">
              <span>
                {store.countries.length}{" "}
                {store.countries.length === 1 ? "country" : "countries"}
              </span>
              <span className="text-neutral-300 dark:text-neutral-600">|</span>
              <span>
                {totalCities} {totalCities === 1 ? "place" : "places"}
              </span>
              {totalSelected > 0 && (
                <>
                  <span className="text-neutral-300 dark:text-neutral-600">|</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    {totalSelected} images selected
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={store.exportList}
                disabled={store.countries.length === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export List
              </button>
              <button
                onClick={handleImport}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Import List
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />

              {totalCities > 0 && (
                <button
                  onClick={handleSearchAll}
                  disabled={isSearchingAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSearchingAll ? (
                    <Spinner className="w-3.5 h-3.5" />
                  ) : (
                    <Search className="w-3.5 h-3.5" />
                  )}
                  Search All
                </button>
              )}

              <DownloadButton countries={store.countries} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {store.countries.length === 0 && !showAddCountry ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-4">
              <Globe className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-1">
              No countries yet
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6 max-w-md">
              Add a country to get started. Then add places (cities, landmarks, parks...) to search for beautiful tourism images.
            </p>
            <button
              onClick={() => setShowAddCountry(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Country
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {store.countries.map((country) => (
              <CountryCard
                key={country.id}
                country={country}
                searchOptions={store.searchOptions}
                onRemove={() => store.removeCountry(country.id)}
                onToggleCollapse={() => store.toggleCollapseCountry(country.id)}
                onAddCity={(name) => store.addCity(country.id, name)}
                onRemoveCity={(cityId) => store.removeCity(country.id, cityId)}
                onUpdateCity={(cityId, updates) =>
                  store.updateCity(country.id, cityId, updates)
                }
                onToggleImage={(cityId, imageId) =>
                  store.toggleImageSelection(country.id, cityId, imageId)
                }
                onSetSearchResults={(cityId, results, count) =>
                  store.setSearchResults(country.id, cityId, results, count)
                }
                onSetCitySearching={(cityId, isSearching) =>
                  store.setCitySearching(country.id, cityId, isSearching)
                }
                onSetCitySearchError={(cityId, error) =>
                  store.setCitySearchError(country.id, cityId, error)
                }
              />
            ))}

            {/* Add country button/input */}
            {showAddCountry ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCountryName}
                  onChange={(e) => setNewCountryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddCountry();
                    if (e.key === "Escape") {
                      setShowAddCountry(false);
                      setNewCountryName("");
                    }
                  }}
                  placeholder="Country name..."
                  autoFocus
                  className="flex-1 max-w-xs px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                />
                <button
                  onClick={handleAddCountry}
                  disabled={!newCountryName.trim()}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAddCountry(false);
                    setNewCountryName("");
                  }}
                  className="px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddCountry(true)}
                className="flex items-center gap-2 px-4 py-3 text-sm text-neutral-600 dark:text-neutral-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-neutral-800 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 transition-colors w-full justify-center"
              >
                <Plus className="w-4 h-4" />
                Add Country
              </button>
            )}
          </div>
        )}
      </main>

      <ToastContainer />
    </div>
  );
}
