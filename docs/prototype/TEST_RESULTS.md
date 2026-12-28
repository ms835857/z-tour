# Phase 0 • existing application audit

Local branch prototype/commercial-hunza from main e2a254f, aligned to the local origin/main tracking ref at inspection. Existing untracked docs/business/ retained. No fetch, push, merge, publication or application edits. The production preview ran locally with off-origin requests blocked. Live deployment and external photo availability remain unverified.

## Measurements

Node 24.21.0, Vite 8.0.8, Intel Core m3-7Y30, four logical processors and roughly 8 GB RAM. Used existing dependencies. npm run lint passed, production build to a fresh temporary directory passed in 58.16 s. Main JS 1,825.98 kB minified and 483.03 kB gzip. CSS 26.03 / 5.83 kB. Large chunk and stale Browserslist warnings. Serve the same output using npm run preview with --base /z-tour/ and the matching --outDir. The serve and build bases differ in vite.config.js.

Playwright with headless Chrome and software WebGL enabled, one fresh context per width at 850 px height. Click a width to inspect the screenshot. Navigation load event from performance timing, rounded milliseconds. These include local machine contention and do not measure field LCP or phone performance.

| Width | 320 | 375 | 390 | 430 | 768 | 1024 | 1440 | 1920 |
|---|---|---|---|---|---|---|---|---|
| Landing | [1988](audit/zt-home320.webp) | [1553](audit/zt-home375.webp) | [1579](audit/zt-home390.webp) | [1171](audit/zt-home430.webp) | [2859](audit/zt-home768.webp) | [1414](audit/zt-home1024.webp) | [1899](audit/zt-home1440.webp) | [1692](audit/zt-home1920.webp) |

No landing document width overflow. The 375 run requested reduced motion, but full animation suppression was not verified. Strong centered CTA and clear initial hierarchy. Small low-contrast helper text, mouse-specific directions and a large empty dark surround give little sense of Pakistan. LandingPage.jsx advertises 13 destinations and 3 categories despite 101 records and six rendered hubs.

[390 explorer](audit/zt-graph390.webp) · [1440 explorer](audit/zt-graph1440.webp) · [391 before](audit/zt-home391.webp) · [391 without WebGL](audit/zt-graph391.webp)

Enter on Explore Now opened the explorer at 390 and 1440. At 390 the open filter panel occupies most of the view and the legend overlaps it. At desktop scale nodes compete with controls. Screenshots capture a moving graph with remote imagery blocked. With WebGL denied at 391, Chrome reported context creation failure and the body had no visible text.

## Issue verification and priorities

| Evidence at e2a254f | Consequence and recommended phase |
|---|---|
| App.jsx eagerly imports GraphView and toggles internal state. | Split the package and graph entry points before timing the new path in Phase 1. |
| GraphView.jsx lines 21, 32 request root PNGs. Both returned HTTP 404 at 390 and 1440. Line 252 calls graphData() on the ref. Entering Bhurban at 1440 reproduced “graphData is not a function”. | Repair base paths and use current graph data during Phase 5. Test search through details and clear. |
| GraphView lines 118–126 use character codes and Picsum. Lines 317 onward connect hubs rather than roads. The older recovery guide and technical walkthrough describe obsolete counts or LoremFlickr. | Never ingest the graph as geographic evidence. Retain D3 and camera for the legacy route. |
| Direct JS data inspection found 101 places, 307 package entries, and one dangling Hunza link to naran. naran_kaghan exists. PackageDetail.jsx shows Book Now without a booking handler. | Validate the intended editorial link, disclose fictional offers and remove any purchase implication before exposing this route commercially. |
| GraphView lines 191–212 use one package for all criteria but PKR 60,000 overlaps two bands and size 1 bypasses filtering. FloatingCards lines 37–40 return all records at the destination. | Phase 5 should apply one predicate to destination and cards and clarify solo vs unrestricted. |

Recomputed from source data, under PKR 30,000 returns 64 destinations. Independent budget and weekend checks would admit 49. Requiring both on the same offer yields 34, **33 of which also contain an ineligible offer**. Bhurban has a PKR 61,000 three-day trip and PKR 24,000 five-day trip. Neither qualifies. Browser actions exercised budget, Weekend and Reset. Counts above are independent data checks. Hub re-entry, full package navigation and exact visible card set after reset remain unconfirmed.

## Development environment

Reviewed the session skill and connected tool inventories. The checkout lacks SpannerCG onboarding, so its guide directs local inspection. No index created. Existing Node Playwright and Chrome covered the audit. Reviewed webapp-testing, performance, Core Web Vitals, conversion, competitor, business model, market sizing, pricing, PDF and image guidance. Used real source imagery for coverage. No generated destination evidence, paid endpoint or new plugin required.

Installed [codebase-design and tdd](ASSET_LICENSES.md) under the parent workspace's .agents/skills after inspecting the archive. Verified both SKILL.md files against the pinned source. Used small public interfaces and behavior-based checks in the plan. No app dependencies installed.

No prototype exists yet. New terrain rendering, route movement, interaction speed, share state, quotation math, PDF generation, inquiry drafts, throttled networks, assistive technology, physical touch and mobile GPU performance are **untested**.
