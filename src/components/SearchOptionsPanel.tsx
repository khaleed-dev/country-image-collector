"use client";

import { useState } from "react";
import { SearchOptions, DEFAULT_SEARCH_OPTIONS } from "@/types";
import { Settings } from "./Icons";

interface Props {
  options: SearchOptions;
  onChange: (options: SearchOptions) => void;
}

export function SearchOptionsPanel({ options, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
      >
        <Settings />
        <span>Search Options</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-50 w-96 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-xl p-5 space-y-4">
            <h3 className="font-semibold text-sm text-neutral-900 dark:text-neutral-100">
              Search Options
            </h3>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                Query Template
              </label>
              <input
                type="text"
                value={options.queryTemplate}
                onChange={(e) =>
                  onChange({ ...options, queryTemplate: e.target.value })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
              <p className="mt-1 text-xs text-neutral-500">
                Use {"{place}"} and {"{country}"} as placeholders
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                Search Language
              </label>
              <select
                value={options.searchLanguage}
                onChange={(e) =>
                  onChange({
                    ...options,
                    searchLanguage: e.target.value as "en" | "ar",
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              >
                <option value="en">English</option>
                <option value="ar">العربية (Arabic)</option>
              </select>
              <p className="mt-1 text-xs text-neutral-500">
                Use Arabic to search with Arabic place names
              </p>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm text-neutral-700 dark:text-neutral-300">
                Safe Search
              </label>
              <button
                onClick={() =>
                  onChange({ ...options, safeSearch: !options.safeSearch })
                }
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  options.safeSearch ? "bg-emerald-500" : "bg-neutral-300 dark:bg-neutral-600"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    options.safeSearch ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                Results per API call
              </label>
              <select
                value={options.resultsPerCall}
                onChange={(e) =>
                  onChange({
                    ...options,
                    resultsPerCall: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={30}>30</option>
                <option value={40}>40</option>
              </select>
            </div>

            <button
              onClick={() => onChange(DEFAULT_SEARCH_OPTIONS)}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Reset to defaults
            </button>
          </div>
        </>
      )}
    </div>
  );
}
