# Z-Tour · Explore Pakistan in 3D

[Open the travel explorer](https://ms835857.github.io/z-tour/) · [Read the technical walkthrough by Muhammad Saad at Dev_Handyman](https://devhandyman.pages.dev/z-tour-threejs)

Z-Tour is a university project that lets visitors browse destinations through an interactive network. The travel packages and prices are examples.

## Try a search

1. Select a hub to explore its destinations.
2. Pick a budget and weekend duration. A destination needs one package that meets both requirements.
3. Narrow the search by group size. Clear the filters to explore again.

## How it works

[GraphView.jsx](src/components/GraphView.jsx) connects React state to a Three.js scene through react-force-graph-3d. D3 link and charge forces position the nodes. A node click moves the camera toward the selected destination. Hub nodes remain visible when the destination filters change.

The [interactive filtering example](https://devhandyman.pages.dev/z-tour-threejs#limit) demonstrates a two-package edge case with fictional prices.

## Run locally

Use Node.js and npm. Install the locked dependencies with `npm ci`, then start the development server with `npm run dev`. Use `npm run build` to create the production build.

## Project guide

[Project brief](PRD.md) · [Run locally](docs/RUNBOOK.md) · [Architecture](docs/ARCHITECTURE.md) · [Review status](PROJECT_STATUS.md)

[Desktop preview](docs/media/desktop.png) · [Phone preview](docs/media/phone.png)

![Choose a hub → Filter packages → Explore a destination](docs/media/workflow.png)


Planning an interactive catalogue? See how I scope [small business websites and portfolios](https://devhandyman.pages.dev/web-development).
