# Hunza • geographic evidence and proposed trip

## What was actually checked

- The [GLO-30 public index](https://copernicus-dem-30m.s3.amazonaws.com/tileList.txt) includes all 16 one-degree cells starting at N33–36 and E072–075 inclusive. Downloaded and decoded [N36 E074](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N36_00_E074_00_DEM/Copernicus_DSM_COG_10_N36_00_E074_00_DEM.tif) locally. SHA-256 49c91ab64993db50a50cb36367292acdf5d33bf3f59825b71b611d3e261ec91b. Float raster 3600², one arc-second, northwest sample 74°E 37°N. Pixel crop (2304,1800) to (3348,2556) exclusive, roughly 74.64–74.93 E and 36.29–36.50 N, spans **2,054–7,605 m** rounded. This is surface relief across an area including peaks. It says nothing about passenger elevation or gradient on the road. Other tiles checked by listing only.
- [Earth Search catalogue query](https://earth-search.aws.element84.com/v1/search?collections=sentinel-2-l2a&bbox=74.64,36.29,74.92,36.49&datetime=2025-09-01T00:00:00Z/2025-09-30T23:59:59Z&limit=20) returned seven L2A scenes. Tile 43SDA on 1 and 21 September 2025 reported 1.05% and 1.79% cloud respectively. The [1 September quicklook](https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/S/DA/2025/9/S2C_43SDA_20250901_0_L2A/preview.jpg) shows rugged snow and rock with pronounced shadows. At 343² it cannot validate tunnel portals or the shore. Check full-resolution RGB and cloud/shadow masks before choosing imagery. No imagery quality claim for the entire route. No imagery committed.
- [Pakistan tourism's district guide](https://tourism.gov.pk/publications/DISTRICT%20HUNZA.pdf) supports the destination choices. [Operator stage estimates](https://www.gowithguide.pk/blog/islamabad-to-hunza-distance-road-flights-bus/) anchor the outbound legs below. Approximate stage sums differ from headline route figures. Reverse trips assume symmetry for storyboarding. Local excursions and dwell times are design allowances. No routing engine, driver or operator has verified this timetable.

## Fictional departure • early September, private car with driver, two adults

Use a hypothetical season only. [GB Tourism](https://www.visitgilgitbaltistan.gov.pk/tour/id/22) describes extended snow closure at Babusar. Opening dates, entry cutoffs, permits, vehicle restrictions and weather need fresh confirmation both ways. Starting in Islamabad avoids adding a Lahore transfer. Five days leaves too little time for visits. Seven requires combining long mountain stages or removing a destination day. Nine keeps three stages each way, two sightseeing days and a flexible day.

| Day | Depart, planned movement | Approximate road time and distance | Decision and overnight |
|---|---|---|---|
| 1 | 06–07 Islamabad via Hazara corridor, Mansehra, Balakot and Kaghan to Naran | 6–7 h, 250 km | Rest and meal stops, no promised excursion. Naran |
| 2 | Early authorized window, N15 via Babusar to Chilas | 3–4 h, 120 km excluding holds | Pass crossing conditional. No promised summit stop. Chilas |
| 3 | 06–07 Chilas via Gilgit corridor and Nagar to Karimabad | 5½–7 h, 235 km | Short Rakaposhi viewpoint break if feasible. Karimabad |
| 4 | 09–10 Karimabad and nearby fort visits | Allow 1–2 h local transfers, km pending | Baltit then optional Altit, allow 60–90 min each. Check stairs, drop-off and admission. Karimabad |
| 5 | 08–09 Attabad, Gulmit, Passu viewpoint and return | Allow 3–5 h driving, km pending | Lake 60–90 min, Gulmit 45 min, Passu 30 min. Boat optional, fee unknown. Karimabad |
| 6 | Flexible local day | No scheduled long drive | Rest or recover a delayed visit by agreement. Karimabad |
| 7 | 06–07 return via Gilgit to Chilas | 5½–7 h, 235 km | Confirm next crossing before onward commitment. Chilas |
| 8 | Authorized window via Babusar to Naran | 3–4 h, 120 km plus holds | Changed crossing triggers revised plan. Naran |
| 9 | 07–08 Naran to Islamabad | 6–7 h, 250 km | Return window subject to delay. No guaranteed connection |

Illustrative inclusions are driver, fuel, eight twin/double room nights and breakfasts on days 2–9. Lunches, dinners, fort tickets and boating excluded. Record costs as pending until priced. Driver breaks, room facilities, mobility assistance, vehicle capacity, permits and replacement arrangements require operator input. No bridge crossing or Khunjerab extension. The flex day cannot cover every disruption.

**If Babusar is unavailable**, pause the affected itinerary. The lower KKH via Thakot, Besham, Dasu and Chilas bypasses the pass. The same stage source estimates 240 km / 5–6 h to Besham then 210 km / 6–7 h to Chilas. That changes the overnight, cost and exposure. [UK FCDO regional advice](https://www.gov.uk/foreign-travel-advice/pakistan/regional-risks) advises against all travel on the specified Mansehra–Chilas KKH stretch via Besham. This is audience-specific advice. Do not automatically reroute. Require current competent local guidance, applicable traveler advisories and operator review. Offer delay, revised terms or cancellation for confirmation. No route here is a travel recommendation.

## From road data to animation in Phase 1

Start at the Attabad shore and end near Gulmit. Select precise legal pull-offs after inspection. Save source date, routing profile, via points and snap distances. Inspect both directions, N35 tunnels, bridges, water crossings and disconnected ways. Compare with a permitted trace or driver review. Record evidence per leg. Keep candidate geometry labeled “modeled” until reviewed. If unresolved, use a dashed schematic in overview only, omit precise mileage and skip moving vehicles there.

Keep original WGS84 longitude/latitude GeoJSON, cumulative road length, operator time ranges and simplified drawing copies separate. Never smooth a switchback through a cliff. Hide the vehicle inside tunnels and bridge the display gap with a named time transition. Verify DEM alignment and water edges at multiple camera angles. Generalize the overview, crop detail to the viewing corridor, and avoid political boundary claims.
