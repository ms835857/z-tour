# Proposed architecture • one quote, two ways to explore

Keep React 19, Vite, Tailwind and Lucide. Introduce strict TypeScript only for new itinerary, quote and player modules once approved. Discriminated unions distinguish pending charges from included ones and modeled routes from reviewed ones. Keep existing JSX and add a separate type check because Vite transpilation alone cannot validate data. Validate imported JSON and URLs at runtime. No database, dashboard or accounts for this demo.

## Data flow

    Approved local records → validate references and versions → plain package page
                                      ↓                           ↕
                             quote calculation              day and stop selection
                                      ↓                           ↕
                          summary / PDF / inquiry           optional journey player
                                                                  ↓
                                                    MapLibre map and camera

- Use hash routes beneath the Vite base for landing, agency, package and original explorer. A link like /z-tour/#/a/northern-demo/p/hunza/v1?adults=2&room=twin opens directly. Use base-aware asset URLs. Keep public package metadata generic because social crawlers may ignore fragments. A real per-package social preview later needs static HTML or server rendering.
- Separate agency ID, seller and fulfillment party, localized display names and contact policy. A package version references route revision, day sequence, stay options, policies, currency and available departures. A dated departure owns pickup window, price rules, contingency and last approval. A quote binds exact versions, party, occupancy, options, known total, pending lines and expiration with Asia/Karachi offset. A static app can show retained versions and expiry. It cannot guarantee live withdrawal or inventory.
- A day contains ordered stop visits, legs, travel range, activity duration, transport, meal flags, accommodation, inclusions, exclusions and optional charges. Visit IDs distinguish repeated towns. A stay records night, proposed hotel, room basis, facilities, image rights and accessibility evidence. A leg records geometry reference, source, confidence, distance basis, season, variant and review date. Use stable IDs and translated strings with language fallback and RTL support.
- One small quote interface takes a version, selection and time. Return line items with integer minor currency units, unit basis, quantity, rounding and status. Handle adults, child age bands, room ceilings, private vehicle thresholds, transfers, departure supplement, optional activities and discounts once. Reject impossible combinations. Unknown mandatory cost prevents a final total. Display known subtotal and provisional per-person average. An expired quote requires reconfirmation. Never trust amounts from URLs.
- Share only whitelisted option IDs and bounded counts. No personal data, phone numbers or tokens. Reject stale or unsupported versions visibly. Generate copy link, WhatsApp text preview, PDF and availability preview from the same snapshot. No send or booking action. For future private quotes use expiring server references with access controls.

## Player behavior

One selection state drives timeline and map. A timeline click updates visit and requests framing. Marker selection updates the same state and highlights the row without re-triggering travel. A day can contain several legs. Play, pause, seek, speed, previous, next, overview and replay share a monotonic playhead. Recompute position from elapsed time and cumulative line distance, independent of frame rate. Separate compressed screen time from actual driving hours. Keep per-frame changes outside React.

Fit the regional extent, approach departure gently, then follow a point ahead with damped bearing, bounded pitch and stable horizon. Distinguish completed and upcoming lines by pattern and contrast. Keep labels upright. Pad the viewport for controls. Cancel scripted movement on drag, rotate, pinch or keyboard interaction. Resume following only on explicit request. Pause on backgrounding. Reduced motion uses cuts and manual steps. Pause on missing terrain and offer the timeline immediately. Fullscreen is progressive enhancement.

Prepare tiles offline with GDAL, reproject to Web Mercator, align edges, preserve nodata, encode lossless Terrarium PNG and configure matching encoding and tile size. Compare decoded heights with sampled source values. Start at true scale. Constrain zoom, pitch and bounds to available detail. Keep labels and attribution separate from terrain. Cache immutable assets by content hash and revalidate package manifests. Release map, listeners, animation callbacks and texture resources on exit.

## Interfaces worth testing

| Public behavior | Catches | Still needs separate evidence |
|---|---|---|
| Load and validate package version | Missing nights, duplicate visits, dangling fees and impossible dates | Operator truth |
| Calculate a quote and reopen its link | Unit errors, child/room boundaries, changed versions and URL tampering | Availability and tax decisions |
| Seek a day and select a marker in either view | Duplicate callbacks, incorrect return leg, stale focus | Camera comfort and actual road alignment |
| Read or print the same quote without WebGL | Lost totals, inaccessible text and missing policies | Physical devices, screen readers and print quality |

Use worked examples, one behavior at a time. Keep routing offline and camera code out of pricing. Add storage adapters only when a second source exists. Future consented events can include version, view offered, load failed, day selected and preview opened. Keep assigned inquiries, deposits and completions separate.
