import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createRegion } from '../journey/land'

export function mount(canvas, raw, image, map) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  })
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio))
  const texture = new THREE.CanvasTexture(image)
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  const { land } = createRegion(raw, texture, map)
  const scene = new THREE.Scene()
  scene.add(land)
  const camera = new THREE.PerspectiveCamera(40, 1, 50, 80000)
  const controls = new OrbitControls(camera, canvas)
  controls.minDistance = 2600
  controls.maxDistance = 40000
  controls.maxPolarAngle = 1.17
  controls.enablePan = true
  function draw() {
    renderer.render(scene, camera)
  }
  function reset() {
    const pts = map.paths.flatMap((p) =>
      p.points.map((point) => map.project([point.lon, point.lat])),
    )
    const [x, y] = [0, 1].map((axis) => {
      const values = pts.map((p) => p[axis])
      return [Math.min(...values), Math.max(...values)]
    })
    controls.target.set((x[0] + x[1] - 1) * 10000, 0, (y[0] + y[1] - 1) * 10000)
    const scale = Math.max(0.48, (x[1] - x[0]) / camera.aspect, y[1] - y[0])
    camera.position
      .set(0, 29000, 14200)
      .multiplyScalar(Math.min(1.18, scale))
      .add(controls.target)
    controls.update()
    draw()
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    reset()
  }
  controls.addEventListener('change', draw)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {
    reset,
    dispose() {
      observer.disconnect()
      controls.dispose()
      texture.dispose()
      land.geometry.dispose()
      land.material.dispose()
      renderer.dispose()
    },
  }
}
