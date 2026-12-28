# Z-Tour | Hunza agency demonstration

**One question for the meeting** — Can a family tell what it will pay, where it will sleep and what could still change?

Northern Adventures Pakistan, the lodges and the 4–12 September 2027 departure are fictional. Prices, times, availability and policies are examples. The app prepares drafts locally. It does not send messages, take payments or make reservations.

## Run locally

Use Node 24 and npm. Run `npm ci` once on a fresh clone with internet. For development run `npm run dev -- --host 127.0.0.1` and follow Vite's URL. For a meeting run the following from the repository root before leaving for the venue.

```bash
npm test
npm run lint
npm run build
npm run preview -- --base /z-tour/ --host 127.0.0.1 --port 4173 --strictPort
```

Open [the tour](http://127.0.0.1:4173/z-tour/) on the same machine. Leave the server running. After installation and build, the main demo works with the internet disconnected. For a spare laptop copy dist into a folder named z-tour inside an empty directory and run `python3 -m http.server 4173 --bind 127.0.0.1` from that directory. Opening the HTML file directly will break module loading. A localhost quote link only works on a machine serving the app at that address.

## 90-second walkthrough

| Time | Show | Say |
|---|---|---|
| 0–12 s | [Agency](http://127.0.0.1:4173/z-tour/#agency) and [landing](demo/home1440.jpg) | “Here’s one link for a nine-day private trip. Two adults sharing a twin room start at PKR 189,000 together. You can go straight to the itinerary.” |
| 12–32 s | [Lake flight](http://127.0.0.1:4173/z-tour/#journey) | “Follow this 9.1 km stretch of the Karakoram Highway. I can pause at Shishkat, turn the camera and jump to Gulmit. This is a preview of the drive. The boat ride costs extra.” |
| 32–47 s | All days, then [Day 5](http://127.0.0.1:4173/z-tour/#itinerary?day=5&stop=1) | “We go on to Passu and return to Karimabad for the night. Here are the stops, drive estimate and access notes. Day six stays local.” |
| 47–72 s | [Quote](http://127.0.0.1:4173/z-tour/#quote), add one child | “The child pays PKR 12,000 for the package. With twin sharing we also need another room for eight nights, adding PKR 64,000. The new estimate is PKR 265,000. Boating stays pending until the agency confirms its price.” |
| 72–90 s | Copy link, Quote PDF and WhatsApp preview | “The family can reopen the same selection and ask the operator to confirm costs. Nothing has been sent. Which question would you still have to answer by phone?” |

**Disruption rehearsal.** Open Day 2. Assume Babusar Pass is unavailable. Identify the Chilas overnight and the Day 8 return. Read the disruption terms in the quote. Ask the agency to propose a delay, revised route or cancellation, then confirm room and price changes in writing. The demo has no live road status or automatic rerouting.

**Offline fallback.** Choose 2D if rotation is slow, or View itinerary for text. Use these captures if the server fails. The [two-page quote](demo/sample.pdf) includes one child. The [quote screen](demo/quote1440.jpg) starts with two adults.

[Agency](demo/agency1440.jpg) · [Phone landing](demo/home390.jpg) · [3D lake](demo/day0.jpg) · [Phone camera](demo/lake-mobile.jpg) · [Regional relief](demo/day1.jpg) · [Overview](demo/overview.jpg) · [Itinerary](demo/itinerary1440.jpg) · [2D](demo/flat.jpg)

## Mapbox and operating costs

The local 3D and 2D modes work without a token. In the connected preview the Mapbox button loads Outdoors. For the lake and days 4–6 it adds four local [Sentinel-2 quadrants](PHASE_1.md) over Copernicus GLO-30 elevation. The imagery is dated 1 September 2025 and the original resolution is approximately 10 m. No Mapbox tiles are redistributed. See scripts/hunza_layers.py for reprojection and Terrain-RGB conversion. High and Ultra apply to the local 3D renderer.

1. Check [Mapbox signup and trial limits](https://docs.mapbox.com/accounts/guides/signup/) and [pricing](https://www.mapbox.com/pricing). Each new map initialization may count. Keep billing disabled for a no-spend trial.
2. Use only the trial or public browser token in untracked .env.local as VITE_MAPBOX_TOKEN=pk.… . The development and preview servers check the file when Mapbox is selected. Switch back to 3D, then select Mapbox again to refresh. Browser tokens are visible to clients. Keep the server loopback-only. Use a dedicated URL-restricted token before any production use.
3. The optional hosted Satellite layer can be tested on an entitled account with ZTOUR_HOSTED_SATELLITE=true in .env.local. Leave that setting unset on this trial. The default avoids the rejected satellite endpoint. A static export includes an empty map-config.json file, so it runs the local modes. No server credentials are bundled.

See the [platform walkthrough](PLATFORM.md) for the globe, catalog, Studio and launch review.

## Customize one agency

- Edit the trip, price table, expiry in Pakistan time, terms and defaults in `src/quote/pricing.js`. Bump the reference and version when terms change. Old unsupported links show a warning. Keep a dated PDF. The fixed PDF layout assumes short English copy. Check both pages after edits.
- Edit agency copy, calls to action and example inquiry topics in `src/journey/Home.jsx`. Update hotel names, dates, sample terms and route copy together in `src/itinerary/data.js` and the quote. Review static metadata and the no-script fallback in index.html. Search for the old agency name, dates and price before the meeting.
- Adjust ink, gold and sea colors in `src/journey/tour.css`. Georgia carries destination titles and Arial carries controls. Keep keyboard focus, contrast, motion preferences and the text itinerary. Retain creator credits and licenses in Shell.jsx and Quote.jsx when replacing media.
- Validate each stop, meal, route, hotel, price and disruption rule with the real operator before publication. The supplied rights, marketing copy and sample offer require a release review.

## Geography and licensing

Roads © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), extracted via [Geofabrik Pakistan](https://download.geofabrik.de/asia/pakistan.html). The derived road database in src/itinerary/roads.json and lake alignment in src/journey are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The decoded arrays contain longitude, latitude pairs. The route model snaps named stops to nearby roads, weights edges by road class, respects basic one-way and access tags and simplifies between anchors. It omits turn restrictions, closures, weather and live traffic. Distances are projected estimates. This is unsuitable for navigation.

The application already contains processed assets. To remodel the same corridor in a working copy, install Python osmium and run `python3 scripts/model_routes.py pakistan.osm.pbf` from the project root. Review the geometry, update rounded day distances and rerun tests. A new extract can change the result. For relief use NumPy, rasterio, SciPy and Pillow with `python3 scripts/regions.py GLO90_DIRECTORY N36_E074_GLO30.tif`. Supply [Copernicus DEM](https://registry.opendata.aws/copernicus-dem/) GLO-90 tiles N33–36 E072–075 inclusive, plus the N36 E074 GLO-30 tile. See [lake preparation](PHASE_1.md) for the satellite crop and the in-app Credits for the full notices. The demo uses a client-side terrain mesh and a compressed timeline. Regional relief is exaggerated.

## Hosting decision

Keep the local build for meetings to avoid usage charges. For public evaluation the current build targets the existing /z-tour/ path. Review hosting terms and agency use before release. For a dedicated root-domain static host change the build base to / and retest direct hash links. Use an HTTPS origin for clipboard support. No deployment, live inquiry endpoint or paid service is required for this review.
