import { SerperImage, City, SearchLanguage } from "@/types";

function generateImageId(): string {
  return Math.random().toString(36).substring(2, 11);
}

function isValidImageUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes(".jpg") ||
    lower.includes(".jpeg") ||
    lower.includes(".png")
  );
}

function filterByAspectRatio(
  images: SerperImage[],
  aspectRatio: City["aspectRatio"]
): SerperImage[] {
  return images.filter((img) => {
    if (!img.imageWidth || !img.imageHeight) return false;
    const ratio = img.imageWidth / img.imageHeight;

    switch (aspectRatio) {
      case "horizontal":
        return img.imageWidth > img.imageHeight && img.imageWidth >= 1200;
      case "vertical":
        return img.imageHeight > img.imageWidth && img.imageHeight >= 1200;
      case "square":
        return ratio >= 0.85 && ratio <= 1.15;
      case "any":
        return true;
      default:
        return true;
    }
  });
}

function sortByResolution(images: SerperImage[]): SerperImage[] {
  return [...images].sort((a, b) => {
    const aRes = (a.imageWidth || 0) * (a.imageHeight || 0);
    const bRes = (b.imageWidth || 0) * (b.imageHeight || 0);
    return bRes - aRes;
  });
}

export async function searchCityImages(
  placeName: string,
  countryName: string,
  aspectRatio: City["aspectRatio"],
  queryTemplate: string,
  safeSearch: boolean,
  num: number,
  searchLanguage: SearchLanguage = "en"
): Promise<SerperImage[]> {
  const query = queryTemplate
    .replace("{place}", placeName)
    .replace("{city}", placeName)
    .replace("{country}", countryName);

  const response = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, num, safeSearch, hl: searchLanguage }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Search failed");
  }

  const data = await response.json();
  const rawImages: SerperImage[] = (data.images || [])
    .filter((img: { imageUrl?: string }) => img.imageUrl && isValidImageUrl(img.imageUrl))
    .map(
      (img: {
        title?: string;
        imageUrl: string;
        imageWidth?: number;
        imageHeight?: number;
        thumbnailUrl?: string;
        source?: string;
        link?: string;
      }) => ({
        id: generateImageId(),
        title: img.title || "",
        imageUrl: img.imageUrl,
        imageWidth: img.imageWidth || 0,
        imageHeight: img.imageHeight || 0,
        thumbnailUrl: img.thumbnailUrl || img.imageUrl,
        source: img.source || "",
        link: img.link || "",
      })
    );

  const filtered = filterByAspectRatio(rawImages, aspectRatio);
  return sortByResolution(filtered);
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
