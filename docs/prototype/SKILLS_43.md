# Project skills for the Pakistan explorer

These eight additions live at the workspace root in .agents/skills. The links pin the reviewed GitHub revisions. Each selected source repository reports MIT licensing. Follow the upstream licenses when redistributing. Skills are development references and are excluded from the public site.

## Applied guidance

- [accessible-tourism-disabled-advisor](https://github.com/dungnotnull/accessible-tourism-disabled-advisor-agent-skill/blob/7b6bb7ebb4b5c2a35a55d959cff1dafb9395854a/SKILL.md) — Separate observed conditions from questions about stairs, jetty access and boarding. Require operator evidence for any suitability guarantee.
- [maplibre-cartography](https://github.com/maplibre/maplibre-agent-skills/blob/a063ee89d5c21522ec6d00b673f48af9059d24e5/skills/maplibre-cartography/SKILL.md) — Separate imagery, route lines, town labels and sightseeing symbols through contrast and layering. This is guidance for the existing Three.js renderer.
- [geospatial-data-discovery](https://github.com/jaakla/openmapstack-skills/blob/a91f1b409b3c4c755e7ce3b44fcdcb76fefd6232/skills/geospatial-data-discovery/SKILL.md) — Check coverage, provenance and intended use of terrain, road samples and tourism references. Record which anchors are approximate.
- [threejs-interaction](https://github.com/CloudAI-X/threejs-skills/blob/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-interaction/SKILL.md) — Focus the camera on a road anchor. Interrupt the sweep when the traveler drags, zooms or resumes the drive.
- [threejs-labels](https://github.com/CloudAI-X/threejs-skills/blob/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-labels/SKILL.md) — Attach keyboard-operable sightseeing labels to route anchors and prioritize the active location when labels overlap.
- [threejs-performance](https://github.com/CloudAI-X/threejs-skills/blob/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6/skills/threejs-performance/SKILL.md) — Redraw the national map on demand and reuse the terrain renderer while category visibility changes.
- [trip-map](https://github.com/ashmitmittal/trip-map-skill/blob/0ceca061158892b52feb5d5e443a1bfe0a712fc0/trip-map/SKILL.md) — Connect photo stops, itinerary sections and road playback. Reuse the existing road data instead of invoking the external trip builder.
- [accessibility](https://github.com/addyosmani/web-quality-skills/blob/afa8da942115f2961fdbfa80807ea0b232ff6c00/skills/accessibility/SKILL.md) — Use real buttons and lists next to canvas content, keyboard focus indicators, reduced motion and static fallback.

## Further candidates from the repository survey

- [Community-Access/accessibility-agents](https://github.com/Community-Access/accessibility-agents/tree/a538edc9edfb98cdd8bae96d6b79542874b478f7) — Consider the accessibility regression detector and cognitive accessibility checks after a baseline user study.
- [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97) — Review React performance patterns if profiling identifies component churn. Keep deployments separate from local demos.
- [isaaccorley/geospatial-skills](https://github.com/isaaccorley/geospatial-skills/tree/a203446cb997cd1dbf054918b1021a6040b69824) — Consider GDAL and PMTiles pipelines if coverage expands beyond the current small regional data set.
- [mapbox/mapbox-agent-skills](https://github.com/mapbox/mapbox-agent-skills/tree/e0cc1e11dcfa503235cb3b543993e06c98870fa1) — Keep the local performance and token guidance. Evaluate cartography for the optional connected map.
- [meodai/skill.color-expert](https://github.com/meodai/skill.color-expert/tree/5bf7c7704d56bccc6aeea38c36bcf449abe56a6c) — Consider a contrast and colour scale review before adding a seasonal legend.
- [mattpocock/skills](https://github.com/mattpocock/skills/tree/688f28b1fffc493a91d0d92f4a41ec1a8a853194) — Keep the current codebase-design and TDD practices. Consider diagnosing-bugs for graphics regressions.

## Priorities for later validation

1. Ask a local operator to confirm the itinerary, admission, walking distance, restrooms and pickup point for each visit. Version the confirmation date and define an expiry policy.
2. Gather licensed, season-specific photographs and alternative descriptions. Offer a single lightweight panorama first and measure download cost on mobile data.
3. Test Urdu and Roman Urdu search terms with travelers. Preserve place names in the local script and support right-to-left layout before translating the quote workflow.
4. Consider a route elevation profile using measured elevation samples and transparent vertical scales. Do not infer road safety or accessible paths from elevation alone.
5. Pilot sharing on a public test URL only after rights review and approval. Keep draft, traveler and account details out of the URL.
