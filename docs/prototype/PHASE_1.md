# Phase 1 • Attabad Lake to Gulmit

This is the original proof record. See [the current controls and other days](DEMO_GUIDE.md).
Run npm run dev from the repository root. Open the printed loopback URL. The hash routes are #home, #journey, #itinerary and #explore. For production use npm run build and npm run preview -- --base /z-tour/ --host 127.0.0.1 and open /z-tour/. Nothing here requires an external map API or a key.

## What to try

1. Choose Experience Your Journey. The camera frames the region, approaches the eastern shore, then tracks the N-35 north. The vehicle is deliberately oversized. Dark teal shows the upcoming route, orange shows the completed portion. The 40-second drive is compressed and can take longer on slow devices.
2. Click Shishkat, move the slider, change speed or advance to Gulmit. Drag to rotate, right drag to pan, wheel or pinch to zoom. The camera yields to manual movement. Use Play to follow again or the corners icon to return to overview. HD locks resolution at the normal paused setting (up to 1.5× device-independent pixels) and enables anisotropic filtering for slanted surfaces. Leave HD off for automatic optimization.
3. Select Itinerary for the full written sample, including conditional travel over Babusar. Only day 5 has a rendered segment. Explore Pakistan opens the preserved university experience with its existing limitations.

## Scope and data

The single 20 km square makes a static Three.js mesh economical. This replaces the proposed MapLibre trial for the narrow proof only. Direct camera control and no tile service come at the cost of limited extent and custom projection work. Reassess MapLibre before adding a long corridor. Existing JS tooling retained. No new runtime dependencies. React loads Three and the original force graph separately on demand.

- Elevation comes from [Copernicus GLO-30](GEOSPATIAL_DATA.md), resampled onto a 25 m working grid. This does not improve source resolution. Adaptive triangulation prioritizes road vertices and high-error ridges. The binary file stores a little-endian uint32 vertex count, signed int16 X/Y/Z and texture pixel coordinates per vertex, then unsigned int16 triangle indices. A constant 2,400 m datum offset applies to the entire scene. No vertical exaggeration.
- [Sentinel-2 L2A true color, September 1 2025](https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/S/DA/2025/9/S2C_43SDA_20250901_0_L2A/TCI.tif) processed into a 2,184 × 3,130 texture with extra space for mapped streets and roofs in the valley, shaded relief and an OSM shoreline tint. Roof shading is illustrative. The 10 m optical source cannot resolve individual buildings reliably. Contains modified Copernicus Sentinel data 2025. Fine road and building detail is limited by 10 m imagery. This is a dated illustration.
- OSM extract dated 2026-12-27 07:23 UTC, downloaded via Overpass. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The transformed road database is provided in [road.json](../../src/journey/road.json) under the same license. Its points are metres east and south of the listed lon/lat origin projected to EPSG:32643. See the [offline processor](../../scripts/prepare_hunza.py) for exact way IDs and transformations. The lake polygon is way 60065056.
- The line follows 13 connected mapped highway ways from 74.8749 E, 36.3191 N to 74.8684 E, 36.3892 N. It begins just beyond the last mapped tunnel and includes bridge spans. 407 points, 9,089 m horizontal polyline length rounded. Stops are narrative positions along the highway. The DEM has no reliable bridge deck elevations. The drawn road has a visual offset above the surface. No operator, GPS, safety or live access verification.
- The [landing photograph](https://commons.wikimedia.org/wiki/File:Attabad_lake,_Hunza_Valley,_Pakistan.jpg) by Zawar sheikh is CC BY-SA 4.0. The WebP version and responsive crops retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Original 2017 image, no endorsement.
- Terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30. Pass through [license obligations](ASSET_LICENSES.md) with redistribution.

## Rebuild assets only if needed

Existing prepared files are enough to run the site. For reprocessing use Python with Pillow, NumPy, rasterio and SciPy. For town.json use a second Overpass query with [out:json][timeout:60];(way["building"](36.309,74.843,36.405,74.887);way["highway"](36.309,74.843,36.405,74.887););out geom; . The OSM snapshot used here is 2026-12-27 07:51 UTC. Obtain the N36 E074 GeoTIFF linked in the geography notes, the TCI raster above and Overpass JSON. Run from repository root.

```text
[out:json][timeout:40];
(way["highway"~"trunk|primary|secondary"](36.29,74.79,36.41,74.9);
 way["natural"="water"](36.31,74.8,36.39,74.89);
 node["place"](36.29,74.79,36.41,74.9););
out geom;
```

```sh
python3 scripts/prepare_hunza.py dem.tif TCI.tif osm.json town.json
```

Review source changes before replacing assets. Way IDs and stop indices can change. The processor checks N-35 membership, exact junction continuity and tunnel exclusions.

## Original baseline checks • 27 December 2026

Production build and ESLint passed. The Pages-style /z-tour/ preview served the route, texture and relief. The legacy graph and Three.js still trigger large chunk warnings but load separately. Entry JS 186.9 kB minified, 59.18 kB gzip before shared imports. Prepared assets total about 1.78 MB including the cover.

Chrome with Playwright and software WebGL rendered the 3D scene. Inspected the start, midpoints, arrival and overview. Exercised marker movement, timeline seeking, stop selection, speed change, zoom, fullscreen, pause on drag, replay, reduced-motion start and nine written days. Simulated denied WebGL retained the text itinerary. Landing width matched viewport at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px. [Landing](../../../output/phase1/landing.jpg) · [Phone layout](../../../output/phase1/mobile.jpg) · [Drive](../../../output/phase1/journey.jpg) · [Shishkat](../../../output/phase1/shishkat.jpg).

The first production timing attempt lost the Chrome session. A retry finished but software playback was very slow. After adaptive resolution and removal of multisampling, a 1120 × 740 headless run took 11.2 s to expose Play including startup. The final 19 positive animation frame intervals had a median of 300 ms, roughly 3 fps. The drawing buffer reduced to 395 pixels wide during motion. This misses the 30 fps target. Host load varied. These results do not establish hardware-accelerated performance. Verify in a regular GPU browser and on mid-range Android and iPhone before extending the route. Touch, severe bandwidth throttling, navigation accuracy and field access remain unverified.

## Terrain revision • local comparison

The route now uses a static 2,400-triangle ribbon and a progress uniform. Precomputed hillshade, mapped roofs, street lines and shoreline detail use one terrain texture. The terrain mesh has 15,133 triangles. Its binary and texture together total 1,640,872 bytes, up from 1,462,988 bytes. The optical source is still Sentinel-2. Steep faces and close views remain soft. HD keeps resolution stable at the cost of GPU work.

Tested consecutive production builds with Playwright in the same headless Chrome instance using software WebGL, local file responses at /z-tour/, 1120 × 740 viewport, reduced motion, and explicit playback from Shishkat. Timed 26 animation frame intervals after eight warm-up frames. Results are a short lab comparison under varying CPU load.

| Measure | Original | Revised |
|---|---:|---:|
| Mean playback fps | 4.0 | 8.1 |
| Median frame interval | 250 ms | 117 ms |
| 95th percentile | 400 ms | 217 ms |
| Adaptive canvas width | 395 px | 632 px |
| Time to Play control, single run | 6.14 s | 3.83 s |

Verified HD kept the canvas at 790 px during playback. Checked stops, overview, zoom, the 390 px layout and simulated absent WebGL. This remains below the 30 fps goal on software rendering. Real phones and accelerated GPU playback remain unmeasured. Screenshots are in the parent workspace under output/terrain.
