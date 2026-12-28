import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createRegion } from '../journey/land'
import { box, project } from './geography'

export function mount(canvas, data, image) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio))
  const texture = new T.Texture(image)
  texture.needsUpdate = true
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  const { land, ground } = createRegion(data, texture, {
    box,
    project,
    at: (p) => p,
  })
  // Amplify the relief of the national tile, keeping positions on the same surface.
  const scale = 3
  land.scale.y = scale
  land.geometry.computeVertexNormals()
  land.material.dispose()
  land.material = new T.MeshLambertMaterial({ map: texture })
  const scene = new T.Scene()
  const sun = new T.DirectionalLight(0xfff4d8, 1.9)
  sun.position.set(-5, 7, -2)
  scene.add(land, sun, new T.AmbientLight(0xf0fbff, 1.8))
  const camera = new T.PerspectiveCamera(42, 1, 20, 100000)
  const controls = new OrbitControls(camera, canvas)
  controls.maxPolarAngle = 1.05
  controls.minDistance = 2300
  controls.maxDistance = 50000
  controls.screenSpacePanning = false
  const constrain = new T.Box3(
    new T.Vector3(-8500, 0, -8500),
    new T.Vector3(8500, 950, 8500),
  )
  const cache = new WeakMap()
  const v = new T.Vector3()
  function locate(p) {
    if (!cache.has(p)) {
      const pt = ground(p)
      pt.y *= scale
      cache.set(p, pt)
    }
    return cache.get(p)
  }
  let layout, frame, focus
  function draw() {
    const delta = constrain.clampPoint(controls.target, v).sub(controls.target)
    if (delta.lengthSq()) {
      camera.position.add(delta)
      controls.target.add(delta)
    }
    renderer.render(scene, camera)
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    layout?.((p) => {
      v.copy(locate(p)).project(camera)
      if (v.z > 1 || v.z < 0) return [-1, -1]
      return [((1 + v.x) * w) / 2, ((1 - v.y) * h) / 2]
    })
  }
  function cancel() {
    cancelAnimationFrame(frame)
  }
  function fly(p, immediate = false) {
    cancel()
    focus = p
    const end = p ? locate(p).clone() : new T.Vector3(0, 0, -500)
    end.clamp(constrain.min, constrain.max)
    const offset = p
      ? new T.Vector3(0, 6100, 5000)
      : new T.Vector3(0, 23900, 10800).multiplyScalar(
          Math.max(1, 0.91 / camera.aspect),
        )
    const dest = end.clone().add(offset)
    const start = camera.position.clone(),
      target = controls.target.clone(),
      time = performance.now()
    const animate =
      !immediate && !matchMedia('(prefers-reduced-motion: reduce)').matches
    function step(now) {
      const t = animate ? Math.min(1, (now - time) / 640) : 1
      const f = t * t * (3 - 2 * t)
      camera.position.lerpVectors(start, dest, f)
      controls.target.lerpVectors(target, end, f)
      controls.update()
      if (t < 1) frame = requestAnimationFrame(step)
      else draw()
    }
    step(time)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    fly(focus, true)
  }
  const observer = new ResizeObserver(resize)
  controls.addEventListener('change', draw)
  controls.addEventListener('start', cancel)
  observer.observe(canvas)
  resize()
  return {
    update(fn, p) {
      layout = fn
      fly(p)
    },
    zoom(scale) {
      cancel()
      camera.position
        .sub(controls.target)
        .multiplyScalar(scale)
        .add(controls.target)
      controls.update()
    },
    dispose() {
      cancel()
      observer.disconnect()
      controls.dispose()
      texture.dispose()
      land.geometry.dispose()
      land.material.dispose()
      renderer.dispose()
    },
  }
}
