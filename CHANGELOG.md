# Changelog

## Unreleased

### Interactive journey prototype through Phase 55

- Phases 1–15 introduced the [Attabad Lake to Gulmit drive](docs/prototype/PHASE_1.md), local elevation and imagery, package comparison, operator drafts and [review tools](docs/prototype/PLATFORM.md).
- Phases 16–28 connected the [galaxy, package selection and terrain](docs/prototype/DISCOVERY.md). The original experience remains available at `#galaxy`.
- Phases 29–44 made [Explore Pakistan](docs/prototype/EXPLORE.md) the default discovery flow. Arrival cards pause playback and let travelers resume, replay or share the selected sight.
- Phases 45–55 added [regional drives and trip planning](docs/prototype/PHASES_55.md). The preview covers 37 offers with road playback and 270 with aerial views. Local terrain, licensed photos, a modeled lookout, language controls, saved estimates and optional forecasts support planning.
- Verification included a production build, ESLint, 34 automated tests and Chrome checks for playback, mobile layouts and WebGL fallback. The [traveler study](docs/prototype/TRAVELER_STUDY.md), physical-device testing and operator verification remain open. Routes and prices are illustrative.
- Use the [runbook](docs/RUNBOOK.md) to reproduce the preview. Keep credentials in ignored local configuration. Static builds omit credentials and live weather.

### Earlier site changes

- Add search and sharing metadata, a social preview and sitemap. Wrap the landing page statistics on small screens. Keep Three.js and D3 navigation intact.
- Add the Z-Tour project guide and workflow diagram.
