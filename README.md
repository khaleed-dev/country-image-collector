# Tourism Image Collector

A Next.js web app for bulk-searching and downloading high-quality tourism images, organized by country and city. Built for travel content creators, designers, and anyone who needs curated destination photography at scale.

---

## What it does

You build a list of countries and places (cities, landmarks, parks, etc.), configure your search preferences, then let the app fetch relevant images from Google Images via the [Serper API](https://serper.dev). You review the results, select the ones you want, and download everything as a neatly organized ZIP file.

---

## Features

- **Organized by country/city** — add countries, then add as many places under each one as you need
- **Bulk search** — search all places at once with a single click, with a 300ms delay between calls to avoid rate limiting
- **Per-place configuration** — set image count and aspect ratio (horizontal, vertical, square, or any) per city
- **Auto-selection** — after a search, the top N images (based on your image count setting) are auto-selected
- **Image filtering** — results are filtered by aspect ratio and minimum resolution, then sorted by resolution (highest first)
- **Custom query template** — use `{place}` and `{country}` placeholders to craft your own search queries
- **Language support** — search in English or Arabic (switches the Google locale to `sa` for Arabic)
- **Safe search toggle** — enable or disable safe search per session
- **Results per call** — choose 10, 20, 30, or 40 results per API call
- **Image proxy** — images are fetched server-side to bypass CORS restrictions
- **ZIP download** — selected images are downloaded and packaged into a ZIP with a `Country/City/filename.jpg` folder structure
- **Download progress bar** — real-time progress indicator during ZIP creation
- **Import/Export list** — save your country/city list as JSON and reload it later
- **Persistent state** — everything is saved to `localStorage` automatically
- **Dark mode** — toggle between light and dark themes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS v4 |
| State | Custom hook with `useState` + `localStorage` |
| Image Search | [Serper API](https://serper.dev) (Google Images) |
| ZIP Packaging | JSZip + file-saver |
| Language | TypeScript |

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── search/route.ts          # Proxies search requests to Serper API
│   │   └── proxy-image/route.ts     # Proxies image fetches to bypass CORS
│   ├── page.tsx                     # Main app page
│   ├── layout.tsx                   # Root layout with metadata
│   └── globals.css                  # Global styles
├── components/
│   ├── CountryCard.tsx              # Country section with city list
│   ├── CityRow.tsx                  # Individual city row with search/results
│   ├── ImageGrid.tsx                # Image grid with selection UI
│   ├── SearchOptionsPanel.tsx       # Search settings dropdown
│   ├── DownloadModal.tsx            # Download button with progress bar
│   ├── Toast.tsx                    # Toast notification system
│   └── Icons.tsx                    # SVG icon components
├── lib/
│   ├── search.ts                    # Search logic, filtering, and sorting
│   └── download.ts                  # ZIP creation and download logic
├── store/
│   └── useStore.ts                  # Global state hook with localStorage persistence
└── types/
    └── index.ts                     # TypeScript interfaces and default values
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Serper API](https://serper.dev) key

### Setup

1. Clone the repo and install dependencies:

```bash
npm install
```

2. Add your Serper API key. The key is currently hardcoded in `src/app/api/search/route.ts`. For production use, move it to an environment variable:

```bash
# .env.local
SERPER_API_KEY=your_key_here
```

Then update `route.ts`:
```ts
const SERPER_API_KEY = process.env.SERPER_API_KEY!;
```

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## How to Use

1. **Add a country** — click "Add Country" and type a name
2. **Add places** — expand the country card and add cities or landmarks
3. **Configure each place** — set how many images you want and the preferred aspect ratio
4. **Search** — click "Search" on a single city, or "Search All" in the toolbar to run all at once
5. **Select images** — click images to toggle selection; the top N are auto-selected after each search
6. **Download** — click "Download ZIP" to package all selected images into a structured ZIP file

### Import / Export

You can export your country/city list as a JSON file and re-import it later. This is useful for reusing the same list across sessions or sharing it with others. The exported format looks like:

```json
[
  {
    "name": "Japan",
    "cities": [
      { "name": "Tokyo", "imageCount": 3, "aspectRatio": "horizontal" },
      { "name": "Kyoto", "imageCount": 2, "aspectRatio": "any" }
    ]
  }
]
```

---

## API Routes

### `POST /api/search`

Proxies image search requests to the Serper API.

**Body:**
```json
{
  "query": "Tokyo Japan tourism beautiful landscape photography",
  "num": 20,
  "safeSearch": true,
  "hl": "en"
}
```

**Returns:** Raw Serper API response with an `images` array.

---

### `GET /api/proxy-image?url=<imageUrl>`

Fetches an image server-side and streams it back to the client. Used to bypass CORS restrictions when downloading images from third-party domains. Responses are cached for 24 hours.

---

## ZIP Output Structure

Downloaded images are organized as:

```
tourism-images.zip
└── Japan/
    ├── Tokyo/
    │   ├── tokyo_01.jpg
    │   └── tokyo_02.jpg
    └── Kyoto/
        └── kyoto_01.jpg
```

---

## Notes

- The Serper API filters results to large photos (`isz:l`, `itp:photo`) for better quality
- Images are additionally filtered client-side by aspect ratio and minimum dimension (1200px for horizontal/vertical)
- If an image fails to download during ZIP creation, it's silently skipped
- State is persisted in `localStorage` under the key `tourism-collector-state`
