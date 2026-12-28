/* global process */
import { forecasts } from './scripts/forecast.js'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Only serve public credentials to the local app. A portable build stays key-free.
function mapConfig(server) {
  forecasts(server)
  server.middlewares.use((req, res, next) => {
    const path = req.url.split('?')[0]
    if (!['/map-config.json', '/z-tour/map-config.json'].includes(path))
      return next()
    const token =
      loadEnv(server.config.mode, process.cwd(), 'VITE_MAPBOX_TOKEN')
        .VITE_MAPBOX_TOKEN || ''
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    res.end(
      JSON.stringify({
        hosted: loadEnv(server.config.mode, process.cwd(), 'ZTOUR_HOSTED_SATELLITE').ZTOUR_HOSTED_SATELLITE === 'true',
        token: /^pk\.[\w-]+\.[\w-]+$/.test(token) ? token : '',
      }),
    )
  })
}
export default defineConfig(({ command, isPreview }) => ({
  plugins: [
    react(),
    {
      name: 'public-map-config',
      configureServer: mapConfig,
      configurePreviewServer: mapConfig,
    },
  ],
  base: command === 'serve' && !isPreview ? '/' : '/z-tour/',
}))
