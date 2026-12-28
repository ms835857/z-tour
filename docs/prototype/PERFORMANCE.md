# Proposed performance budget

The old production bundle is measured in [the audit](TEST_RESULTS.md). All figures below are targets for future testing.

| Milestone | Target and action on failure |
|---|---|
| Initial visit | ≤500 kB compressed total including ≤150 kB JS and ≤200 kB responsive poster. No map, graph or PDF library before intent. If missed, split further or deliver static markup. |
| Reading and interaction | Aim at [good Web Vitals](https://web.dev/articles/vitals) at p75 by device class, LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1. Lab samples cannot establish field percentiles. |
| Opt-in | Show progress and cancel immediately. Target first coarse terrain ≤4 s at 10 Mbps / 100 ms RTT, ≤3 MB initial 3D transfer and ≤8 MB for the directed path. On timeout keep text and offer retry. |
| Playback | Median ≥30 fps and p95 frame time ≤50 ms on a representative mid-range Android during the same 20-second segment. Compare iPhone Safari. If slow, cap pixel ratio, zoom and detail, remove effects, then default to timeline. |
| Stability | Five enter/exit cycles without accumulating canvases, listeners, requests or sustained memory growth. Test context loss, missing tiles, offline after load and background/resume. |

Use feature detection and actual frame performance. Treat save-data and reduced-motion preferences as hints, with an explicit low-data option. Load a coarse overview first. Fetch detail only near the next shot. Limit concurrent decoding, drop stale fetches and stop drawing when idle. Compress imagery with WebP/AVIF. Lossy DEM compression corrupts heights. A 256² RGBA tile can take 256 KiB decoded before mipmaps. Track decoded memory and bound caches.

Run five cold and warm repetitions per device with version, viewport, battery state, network, CPU, transferred bytes, long tasks and dropped frames. Compare a 1.5 Mbps / 300 ms connection with the standard run. Include WhatsApp and Instagram in-app browsers where available. Verify 320, 375, 390, 430, 768, 1024, 1440 and 1920 px, portrait and landscape, 200% text, keyboard, screen reader, touch and motion disabled. Keep the HTML itinerary independent of WebGL. Supply a printable fallback if JavaScript fails.
