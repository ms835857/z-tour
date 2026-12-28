# Integrated platform checks

## Phases 29–43

[Destination discovery](demo/discover.jpg) · [National map](demo/atlas.jpg) · [Packages](demo/trip-picker.jpg) · [Activity comparison](demo/compare-activities.jpg) · [Boating](demo/boating.jpg) · [Mobile guide](demo/sights-mobile.jpg)

The production build, ESLint and 26 Node cases passed. Chrome checked the national map, package flow, activity selection, category filters, plan, desktop and phone layouts, and fallback without WebGL. The player exposed 11 Upper Hunza suggestions on the Passu section and seven along the lake. Touch, data saving and terrain failure recovery passed on an emulated 390 × 844 viewport. A short software-rendered sample measured 22.2 animation callbacks per second with a 33.4 ms median and 83.4 ms p95 interval. Results do not establish performance on a real phone. No live operator confirmation or human participant study was performed. See the [study guide](TRAVELER_STUDY.md).

The visitor check narrowed Hunza to the KKH Road Trip for four travelers, five days and PKR 80,000 maximum listed price. It paused at Attabad Lake shore, opened the route photo gallery, copied the selected stop and reopened it after a reload. The classic galaxy flight and return also passed. The smoke check covered all nine itinerary days.

## Phases 16–28

[Walkthrough](DISCOVERY.md) · [Galaxy](demo/galaxy.jpg) · [Packages](demo/satellites.jpg) · [Terrain comparison](demo/comparison.jpg) · [Journey](demo/immersive.jpg) · [Phone viewport](demo/immersive-phone.jpg)

The six Node test files include 23 cases covering catalog data, routes, geographic projection, deep links, flights, terrain asset coverage, quotes and draft handling. The discovery browser script blocks external services and exercises the galaxy round trip, package selection, map layers, flight controls, progress restoration, reduced motion and different viewport widths. Browser viewport tests do not measure performance on a physical phone.

Chrome passed the desktop round trip, mixed-destination selection, remembered package, layout widths from 320 to 1920 CSS pixels, and the reduced-motion phone flow. A separate pointer run entered at 36.32° N and returned from 36.35° N after advancing one stop. Blocking WebGL restored list and overhead views. The mobile script measured 18.75 animation callbacks per second over 30 intervals on software rendering at 390 × 844, DPR 2. This short run does not predict device frame rates. Three.js and optional Mapbox remain large deferred bundles.

## Stages 8–15

- Production build, lint, all four Node suites, platform, mobile and full journey browser checks passed. For the second flight a timed pointer check raced the automatic arrival. The repeat used keyboard pause and click-to-skip, and passed. Initial JS chunk 62.18 kB gzip. Three.js 139.01 kB gzip. Mapbox 537.91 kB gzip, loaded on demand. The final simulated mobile run averaged 22.5 animation callbacks per second over 30 intervals, with 33.4 ms median and 83.3 ms p95. This is a short software-rendered run, with no physical phone or controlled speed comparison.

- Mapbox accepted the public token and the hosted style. Repeated satellite raster requests returned HTTP 429. This is a provider response. Its precise account-side cause was not established. An additional layout bug let Mapbox's relative positioning override the map container. The fixed connected preview displayed Shishkat and Gulmit with Outdoors labels, Sentinel-2 imagery and local elevation. In a 1180 × 770 Chrome check the container measured about 850 × 550 CSS pixels. All 26 observed requests to api.mapbox.com returned 200. No hosted satellite coverage or improved native optical resolution is claimed.
- The browser obtained its public configuration from the running loopback preview. The plain static build has an empty public configuration. The account dashboard, commercial entitlement, remaining allowance and billing were not inspected.
- The platform test opens the original explorer in reduced motion, finds Hunza, saves a favorite, opens a package, compares three packages and reloads. It creates a fictional Studio sample at PKR 25,000 per person and checks the PKR 50,000 preview. The copied link opens in a clean browser without writing a draft. Desktop and phone layouts were inspected. The 3D flight has pause, resume, skip and reduced-motion behavior.
- Local tests cover 15 cases across the two earlier suites plus catalog and draft validation tests. The geographic coverage test checks bounds and identifiers only. It cannot confirm exact landmark positions. The release archive includes derived data, a key-free static site, screenshots, a sample quote and setup instructions.
- [Platform walkthrough](PLATFORM.md) · [Catalog](demo/catalog1366.jpg) · [Package](demo/offer1366.jpg) · [Studio](demo/studio1366.jpg) · [Globe](demo/planet.jpg)

---

## Earlier seven-phase demo checks | 27 December 2026

Node 24.21.0, Vite 8.0.8, Chrome via Playwright, local preview at /z-tour/. The commercial flow used local assets with off-origin requests blocked. See the [demo guide](DEMO_GUIDE.md) for the meeting and screenshots.

| Area | Observed result |
|---|---|
| Static checks | npm run lint, npm run build, npm test and git diff --check passed. Seven test cases across two Node suites. Build warned about large chunks, plugin timings and stale browser data. |
| Layout | Landing, quote, agency, itinerary and 2D map passed horizontal overflow checks at 320, 375, 390, 430, 768, 1024, 1440 and 1920 CSS pixels. Inspected phone and desktop captures. |
| Journey | Local 3D initialized for the satellite cutaway and days 1–9. Stop advance on all driving days, reduced motion, low quality, playback, pause, overview, missing-token notice and 2D switch passed. Every modeled stop falls within 200 m of its authored anchor. The day distances agree with the simplified paths to the nearest km. These are geometry checks only. |
| Touch emulation | Followed the hero link, interrupted playback by touch, selected next stop, zoomed both ways, changed speed, switched to 2D, selected Gulmit and opened its corresponding Day 5 details. |
| Recovery | Disabled canvas context and failed terrain fetch each showed relief. Simulated Save-Data skipped 3D. No uncaught page errors in the browser suite. Reduced-motion explorer allowed keyboard hub re-entry, a Hunza search and three example packages. Budget filtered to 64 places, then weekend to 34, reset to six hubs. |
| Quote | Two-adult total PKR 189,000. One child added, PKR 265,000 after reload and in both draft previews. PDF downloaded, text extracted and two-page layout inspected. No contact sent. Quote direct entry skipped terrain, legacy and satellite chunks. |
| Performance | At 390 × 844 and DPR 2 in headless Chrome with SwiftShader enabled, 30 animation-frame intervals after 8 warmup intervals averaged approximately 15 fps. Median interval 66.6 ms, p95 133.3 ms. This measures callback pacing, not a phone GPU or a sustained trip. Use 2D for slower hardware. |
| Bundle | The entry JS chunk is 61.70 kB gzip. Optional chunks include Three.js controls at 143.10 kB, explorer at 281.72 kB and Mapbox at 537.21 kB gzip. These are individual chunks, excluding images and other dependencies. |

Reproduce using the meeting preview and an installed Chrome with Playwright available to Node. Run `node scripts/mobile.cjs` and `node scripts/smoke.cjs`. The second refreshes local demo captures. The tests target the token-free configuration.

**Open checks.** The earlier run used the token-free configuration. Physical Android was disconnected. Safari, iOS, screen readers, a sustained thermal benchmark, real slow cellular links, context loss during a live trip, every camera angle, an independent replay of the packaged GIS preprocessing scripts and operator validation remain unverified. The interactive demo is local. It has no field test or agency trial results.
