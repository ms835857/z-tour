# Z-Tour | Platform walkthrough

Open the [local preview](http://127.0.0.1:4173/z-tour/) after following the [setup guide](DEMO_GUIDE.md). Keep the same origin and port when returning to saved work. The commercial pages contain examples only.

## A three-minute review

1. **Discover.** Choose [Explore Pakistan](http://127.0.0.1:4173/z-tour/#explore). Search Hunza, open the destination and save a package with its heart. Select Open package. A [NASA globe](http://127.0.0.1:4173/z-tour/#globe) flight introduces the place. Skip it or enable reduced motion to go directly to the destination.
2. **Compare.** In [All packages](http://127.0.0.1:4173/z-tour/#packages) search Hunza Valley. Compare the three tours by duration, group size, stated inclusions and advertised price. The older records do not establish one common price basis. Filter by party size, price ceiling and category. Favorites, comparison choices and filters persist in this browser. Reset filters preserves saved items.
3. **Experience.** Open the [Hunza Valley Explorer](http://127.0.0.1:4173/z-tour/#package?id=hnz-1) and visit the fort markers. Follow the related drive to the separate nine-day sample. Pause at Shishkat. Use Mapbox on a connected development machine, or use 3D and 2D offline. Try the quote and PDF as described in the meeting guide.
4. **Create.** In [Agency Studio](http://127.0.0.1:4173/z-tour/#studio) enter a fictional package, an agency, a per-person rate, group range and inclusions. Add and reorder stops, save, and open Preview package. Change party size. Copy preview link to share a snapshot. Anyone with the link can read or change its embedded details. Never put personal data there. Opening it does not import, publish or overwrite the draft. Export JSON to back up or transfer editable packages.
5. **Disruption.** Switch off the internet. Show how the itinerary, globe, local drive and PDF still work on the local server. Ask the operator which terms need confirmation and rehearse the Babusar closure scenario. Check [the pilot plan](../business/PILOT.md) in the repository before inviting participants.

## What the data supports

The catalog joins 307 existing records to 101 approximate destination anchors. Place data combines OpenStreetMap place coordinates from the Geofabrik Pakistan extract with approximate regional centers. The coordinate collection is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The globe uses NASA Blue Marble and a simulated atmosphere. See public/globe/SOURCE.md. The regional view is a historical composite.

Packages get a geographic preview, original highlights, group limits and inquiry draft. Multi-stop links show stop order. Dashed connections are schematic. Only the nine-day Hunza example has modeled road geometry. Do not assume a package includes a nearby drive. Confirm actual travel times, route, nights, meals, access, prices and substitution terms before offering it to travelers.

## Release preparation

- Run npm test, npm run lint and npm run build. Preview the output under /z-tour/. Use Chrome and Playwright with scripts/platform.cjs, scripts/mobile.cjs and scripts/smoke.cjs. Regenerate the portable review with python3 scripts/offline.py. The script checks the archive against the build and rejects recognizable Mapbox credentials.
- Verify keys and usage in the operator's account before any public use. Review rights for all photography, map layers and third-party software. Confirm an HTTPS base URL and test shared links from another device. Localhost links only work with a local server. Local drafts and favorites do not sync between browsers.
- Keep the commercial launch pending until supplier and pricing review, real phone and accessibility checks, hosting approval and an observed agency pilot. No inventory backend, lead submission, payment, authentication, live road conditions or availability service is present.
