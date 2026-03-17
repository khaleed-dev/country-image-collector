"use client";

import { SerperImage } from "@/types";
import { Check } from "./Icons";

interface Props {
  images: SerperImage[];
  selectedIds: Set<string>;
  onToggle: (imageId: string) => void;
  isSearching: boolean;
}

function SkeletonCard() {
  return (
    <div className="rounded-lg bg-neutral-100 dark:bg-neutral-800 animate-pulse">
      <div className="aspect-[4/3] rounded-t-lg bg-neutral-200 dark:bg-neutral-700" />
      <div className="p-2 space-y-1.5">
        <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4" />
        <div className="h-2.5 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2" />
      </div>
    </div>
  );
}

export function ImageGrid({ images, selectedIds, onToggle, isSearching }: Props) {
  if (isSearching) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (images.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-3">
      {images.map((img) => {
        const isSelected = selectedIds.has(img.id);
        return (
          <button
            key={img.id}
            onClick={() => onToggle(img.id)}
            className={`group relative rounded-lg overflow-hidden border-2 transition-all text-left ${
              isSelected
                ? "border-emerald-500 shadow-md shadow-emerald-500/20"
                : "border-transparent hover:border-neutral-300 dark:hover:border-neutral-600"
            }`}
          >
            <div className="aspect-[4/3] bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
              <img
                src={img.thumbnailUrl}
                alt={img.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
            </div>
            {/* Selection indicator */}
            <div
              className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                isSelected
                  ? "bg-emerald-500 text-white"
                  : "bg-black/40 text-white/60 group-hover:bg-black/60"
              }`}
            >
              {isSelected && <Check className="w-3.5 h-3.5" />}
            </div>
            {/* Info overlay */}
            <div className="p-2 bg-white dark:bg-neutral-900">
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                {img.imageWidth}x{img.imageHeight}
              </p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 truncate">
                {img.source}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
