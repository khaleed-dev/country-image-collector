import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Country } from "@/types";

function getExtension(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes(".png")) return "png";
  return "jpg";
}

export interface DownloadProgress {
  current: number;
  total: number;
  currentFile: string;
}

export async function downloadAllAsZip(
  countries: Country[],
  onProgress?: (progress: DownloadProgress) => void
): Promise<void> {
  const zip = new JSZip();

  // Collect all images to download
  const tasks: {
    path: string;
    url: string;
  }[] = [];

  for (const country of countries) {
    for (const city of country.cities) {
      const selectedImages = city.searchResults.filter((img) =>
        city.selectedImageIds.has(img.id)
      );
      selectedImages.forEach((img, idx) => {
        const ext = getExtension(img.imageUrl);
        const fileName = `${city.name.toLowerCase().replace(/\s+/g, "_")}_${String(idx + 1).padStart(2, "0")}.${ext}`;
        const path = `${country.name}/${city.name}/${fileName}`;
        tasks.push({ path, url: img.imageUrl });
      });
    }
  }

  if (tasks.length === 0) return;

  let completed = 0;

  for (const task of tasks) {
    try {
      onProgress?.({
        current: completed + 1,
        total: tasks.length,
        currentFile: task.path,
      });

      const response = await fetch(
        `/api/proxy-image?url=${encodeURIComponent(task.url)}`
      );

      if (response.ok) {
        const blob = await response.blob();
        zip.file(task.path, blob);
      }
    } catch {
      // Skip failed downloads
    }
    completed++;
  }

  onProgress?.({
    current: tasks.length,
    total: tasks.length,
    currentFile: "Creating ZIP...",
  });

  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, "tourism-images.zip");
}
