# Road previews and trip planning · Phases 45–55

Open #explore and choose Hunza, Skardu, Swat or Muzaffarabad. Select a package and press Experience journey. These are destination previews shared by packages. The drive and visits are suggestions. Check the actual itinerary and price basis with the operator.

## 45–48 · On the road

At an arrival the player pauses until Continue journey. At the last stop use Replay journey. Nearby activities at the same road position share an arrival. Use Explore to open them or to look at departure sights. Pause at sights can be disabled. Choosing a category limits automatic stops to that category.

Use the photo arrows or open the image for a larger view. The 35 additional images are [credited individually](../../public/gallery/SOURCE.md). Some second views show the surrounding town or a regional example. There are no invented spherical photos. The 360° Terrain button opens a modeled lookout above the road with local elevation and texture. Drag, turn with the buttons or use the keyboard arrows. The terrain has finite bounds and exaggerated relief.

The camera frames the road beside the panel and varies the arrival angle and distance by sight type. Reduced motion disables automatic playback and animated arrivals. The SUV uses a merged body and instanced wheels. Lane markings, perspective width and the travelled portion share a road shader. Vehicle size is exaggerated for visibility.

## 49–51 · Plan

Food & stays marks possible breaks at route stops. Example listings link to providers such as [Gulmit Continental](https://gulmitcontinentalhotel.com/dining/), [Shangrila](https://shangrilaresorts.com.pk/dining-services-in-skardu/) and [Hunza Serena](https://www.serenahotels.com/hunza). Pins indicate towns or approaches. Confirm location, availability, rates and access directly.

Elevation & time samples the local elevation grid or the prepared Attabad profile. Scrub below the graph to move the vehicle. Travel time uses section distance and an editable assumed average of 35 km/h plus selected stops at 15 minutes each by default. This is a planning estimate. Detour driving time, traffic and delays are excluded.

Seasons & weather shows generic mountain illustrations. Forecast requests six hourly estimates for the named regional anchor via the Vite server. [MET Norway](https://api.met.no/weatherapi/locationforecast/2.0/documentation) provides the forecast under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Hours are shown in Pakistan time, with temperature and next-hour precipitation. The server accepts known places only and caches results. It sends no personal location. The static ZIP has no weather service. Verify weather and access independently before departure.

## 52 · Additional mapped sections

Road geometry comes from [OSRM](https://project-osrm.org/) using [© OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright). The offline archive includes the extracted lines in data/lines.json. Approximate modeled distances are calculated locally. Preview geometry does not establish current road conditions or access.

| Open under #explore | Road | Approximate distance |
| --- | --- | --- |
| ?offer=skd-1&view=terrain | Skardu via Lower Kachura to the Upper Kachura approach | 31.9 km |
| ?offer=swt-2&view=terrain | Mingora via Fizagat Park to Malam Jabba | 36.2 km |
| ?offer=muzaffarabad-1&view=terrain | Muzaffarabad via Red Fort to Pir Chinasi | 22.0 km |

The upper lake marker is about 640 m from the target in a straight line. Confirm remaining walking distances locally. Road points and split indices are in src/roads/lines.json. The local relief is sampled from [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), USGS SRTM and GMTED. Regenerate with python3 scripts/roads55.py /tmp/zt55terrain using NumPy and Pillow. The 101 by 101 heights are signed little-endian 16-bit metres.

## 53–54 · Language and estimates

Choose English, Urdu or Roman Urdu in search, package selection or Plan. Urdu aliases cover the 101 destinations. Main actions, sightseeing names and planner headings are localized. Descriptions, operator information, some secondary labels and credits remain in English. Native-speaker usability review is pending.

Stops & budget stores edits for each offer in browser storage. A checked stop contributes its fee times group size. A per-person base is multiplied by group size. A group base and group extras are counted once. The sample base defaults to group pricing for catalog offers and per-person for drafts. Verify both. Changes to stop selection apply to playback and the time estimate. Editing the list does not reroute the road. Notes, selected date and costs stay local when sharing. Reset clears the selected plan including feedback.

## 55 · Validation

See [traveler study](TRAVELER_STUDY.md). Local feedback is optional and stays on this browser. Automated mobile emulation cannot establish traveler preferences, device performance or field accuracy. No human study results are claimed.

Run npm run build, npm run lint and node --test --test-isolation=none src/*/*.test.mjs. Start npm run preview -- --host 127.0.0.1 --port 4174 --strictPort. With Chrome and Playwright available run node scripts/phases55.cjs and node scripts/playback.cjs http://127.0.0.1:4174/z-tour/. The browser test uses a deterministic forecast fixture. Check the network endpoint separately at /z-tour/forecast.json?place=hunza. Run python3 scripts/offline.py to create the portable review ZIP.

### Local verification record

The Chrome playback run observed the first Hunza pause near 24.9% and the next at Shishkat near 48.3%. The mobile viewport test confirmed the pinned Continue journey button was visible. The three regional roads and Hunza were exercised with local media, persisted budgets and an injected hourly forecast. A separate live request to the Hunza endpoint returned temperature and precipitation rows. Use node scripts/skip55.cjs for a browser session with WebGL disabled. That run verified skipping Fizagat, stopping at Malam Jabba, clearing local feedback, keeping photographs accessible when the panorama fails and avoiding document overflow at seven widths from 320 to 1440 pixels. No physical-device benchmark or human participant result is implied.

The 3D renderer and optional satellite module are loaded on demand. Vite reports a large chunk warning for Three.js and the optional Mapbox module. Opening a terrain panorama temporarily creates an additional WebGL renderer, released on close. The static build excludes the local Mapbox token.
