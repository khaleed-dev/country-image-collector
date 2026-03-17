"use client";

import { useState } from "react";
import { Country } from "@/types";
import { downloadAllAsZip, DownloadProgress } from "@/lib/download";
import { Download, Spinner } from "./Icons";
import { toast } from "./Toast";

interface Props {
  countries: Country[];
}

export function DownloadButton({ countries }: Props) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState<DownloadProgress | null>(null);

  const totalSelected = countries.reduce(
    (sum, c) =>
      sum + c.cities.reduce((cSum, city) => cSum + city.selectedImageIds.size, 0),
    0
  );

  const handleDownload = async () => {
    if (totalSelected === 0) {
      toast("info", "No images selected to download");
      return;
    }

    setIsDownloading(true);
    setProgress(null);

    try {
      await downloadAllAsZip(countries, setProgress);
      toast("success", "Download complete!");
    } catch (error) {
      toast(
        "error",
        `Download failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    } finally {
      setIsDownloading(false);
      setProgress(null);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {isDownloading && progress && (
        <div className="flex items-center gap-2">
          <div className="w-48 h-2 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{
                width: `${(progress.current / progress.total) * 100}%`,
              }}
            />
          </div>
          <span className="text-xs text-neutral-500 whitespace-nowrap">
            {progress.current}/{progress.total}
          </span>
        </div>
      )}
      <button
        onClick={handleDownload}
        disabled={isDownloading || totalSelected === 0}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isDownloading ? (
          <Spinner className="w-4 h-4" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        Download ZIP {totalSelected > 0 && `(${totalSelected})`}
      </button>
    </div>
  );
}
