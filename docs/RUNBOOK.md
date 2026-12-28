# Z-Tour · Local guide

See [Phases 45–55](prototype/PHASES_55.md) for the updated local forecast server, trip planner and validation instructions.

For playback regressions run node scripts/playback.cjs with Playwright and Chrome against the production preview. Check a moving vehicle, automatic photo stops, re-launch, a newly mapped road and an aerial-only destination.

For phases 29–43 see [Explore Pakistan](prototype/EXPLORE.md). Use #explore for the current experience and #galaxy for the legacy flow. With Playwright and Chrome available, run node scripts/explore.cjs and node scripts/visitor.cjs against port 4173. The public build contains local assets and an empty map configuration. The offline archive is written to ../output/Z-Tour-55-offline.zip.

See the [galaxy walkthrough](prototype/DISCOVERY.md) for phases 16–28. Run node scripts/discovery.cjs with Playwright and Chrome available against the preview on port 4173. Build the token-free review with python3 scripts/offline.py.

For the nine-day demo see [setup and meeting guide](prototype/DEMO_GUIDE.md) and [verification](prototype/DEMO_TESTS.md).
## Requirements

React, Vite, Three.js and D3

## Setup and review

Run `npm ci`, `npm run dev` and open the printed URL. For production checks run `npm run build` then `npm run preview` and open `/z-tour/`.

## Verify the result

Set two filters that different packages satisfy separately. Confirm the destination disappears unless one package passes both. Clear filters and navigate to a hub again.

## Before sharing

Keep sample prices distinct from real bookings. Preserve the Three.js camera and D3 forces.

[Recorded checks](../PROJECT_STATUS.md)
