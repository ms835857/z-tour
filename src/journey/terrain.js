import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createLand, createTrack, createRegion } from './land'
import road from './road.json'
import { pointAt } from './route'
import { createVehicle } from './vehicle'

const profile = road.elevation
const segments = profile.length - 1
const clamp = T.MathUtils.clamp
const vec = (x, y, z) => new T.Vector3(x, y, z)

export function mount(canvas, { image, raw }, labels, pause, lost, route) {
  const { detail } = route
  const stops = route.markers || route.stops
  const texture = new T.Texture(image)
  texture.needsUpdate = true
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
  })
  let nativeRatio = Math.min(devicePixelRatio, 1.5)
  const compact = canvas.clientWidth < 760
  let motionRatio = compact ? Math.min(1.1, nativeRatio) : nativeRatio
  let slowFrames = 0,
    fastFrames = 0,
    high = false
  renderer.setPixelRatio(nativeRatio)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(48, 1, 5, 34000)
  scene.background = new T.Color(0xc4dde4)
  scene.fog = new T.Fog(0xc4dde4, 3200, 11200)
  const controls = new OrbitControls(camera, canvas)
  controls.listenToKeyEvents(canvas)
  controls.minDistance = 400
  controls.maxDistance = 13500
  controls.maxPolarAngle = 1.13
  controls.screenSpacePanning = false
  let revealFrame = 0
  function cancelReveal() {
    cancelAnimationFrame(revealFrame)
    revealFrame = 0
  }
  controls.addEventListener('start', () => {
    cancelReveal()
    pause()
  })
  canvas.addEventListener('webglcontextlost', lost)

  const region = detail ? null : createRegion(raw, texture, route)
  const land = region?.land ?? createLand(raw, texture)
  scene.add(land)
  texture.minFilter = T.LinearMipmapNearestFilter
  const down = new T.Raycaster(undefined, vec(0, -1, 0))
  scene.add(new T.HemisphereLight(0xf4faff, 0xb5b1a1, 2.25))
  const sun = new T.DirectionalLight(0xfff3db, 1.65)
  sun.position.set(6, 8, -3)
  scene.add(sun)

  function lakeGround(p) {
    const [x, z] = pointAt(p)
    const index = clamp(p, 0, 1) * segments
    const i = Math.min(segments - 1, Math.floor(index))
    return vec(
      x,
      T.MathUtils.lerp(profile[i], profile[i + 1], index - i) - 2400 + 14,
      z,
    )
  }
  const ground = region?.ground ?? lakeGround
  const path = detail
    ? profile.map((_, i) => ground(i / segments))
    : route.fractions.map((p) => ground(p))
  const track = route.stationary
    ? null
    : createTrack(path, detail ? null : route.fractions)
  if (track) scene.add(track)
  const vehicle = track ? createVehicle() : null
  if (vehicle) scene.add(vehicle.model)
  const direction = vec(0, 0, 1)
  function placeVehicle(p, here) {
    if (!vehicle) return
    // Smooth the heading across a short stretch, preserving road centre at p.
    const sample = clamp(0.018 / route.km, 0.0002, 0.004)
    direction.subVectors(
      ground(Math.min(1, p + sample)),
      ground(Math.max(0, p - sample)),
    )
    vehicle.place(here, direction, route.km * 1000 * p)
    track.material.uniforms.progress.value = p
  }

  // Shift the optical centre toward the open map when a panel covers the
  // bottom (phone) or left (desktop). The coordinates never leave the route.
  const stage = canvas.parentElement
  const offset = new T.Vector2()
  const desired = new T.Vector2()
  let panel
  function compose() {
    desired.set(0, 0)
    const next = stage.querySelector('.sg-panel')
    if (panel !== next) {
      if (panel) framing.unobserve(panel)
      panel = next
      if (panel) framing.observe(panel)
    }
    if (!panel || !panel.offsetHeight) return
    if (panel.offsetWidth > canvas.clientWidth * 0.8) {
      const top = stage.querySelector('.sg-tabs')
      const inset = top ? top.offsetTop + top.offsetHeight : 0
      desired.y = clamp(
        (canvas.clientHeight - panel.offsetTop - inset) / 2,
        0,
        canvas.clientHeight * 0.35,
      )
    } else {
      desired.x = -Math.min(canvas.clientWidth * 0.23, panel.offsetWidth / 2)
    }
  }
  function frameView() {
    if (offset.x || offset.y) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (w && h) camera.setViewOffset(w, h, offset.x, offset.y, w, h)
    } else if (camera.view?.enabled) camera.clearViewOffset()
  }
  function refreshLabels() {
    compose()
    if (!revealFrame && !manual) offset.copy(desired)
    frameView()
    draw()
  }
  const framing = new ResizeObserver(refreshLabels)
  const panels = new MutationObserver(() => {
    if (panel !== stage.querySelector('.sg-panel')) refreshLabels()
  })
  panels.observe(stage, { childList: true })
  const anchors = stops.map((s) => ground(s.p))
  const indices = anchors.map((_, i) => i)
  const projected = anchors.map(() => new T.Vector3())
  const used = []
  const active = new T.Vector3()
  function draw() {
    controls.target.x = clamp(
      controls.target.x,
      detail ? -4900 : -9800,
      detail ? 4900 : 9800,
    )
    controls.target.z = clamp(
      controls.target.z,
      detail ? -6000 : -9800,
      detail ? 6000 : 9800,
    )
    if (!scripted) {
      down.ray.origin.set(camera.position.x, 8500, camera.position.z)
      const surface = down.intersectObject(land, false)[0]
      if (surface)
        camera.position.y = Math.max(camera.position.y, surface.point.y + 100)
    }
    const distance = camera.position.distanceTo(controls.target)
    if (detail) land.material.uniforms.hazeStart.value = distance * 1.18
    scene.fog.near = distance * 0.95
    scene.fog.far = distance + 5500
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (vehicle) {
      const depth = camera.position.distanceTo(vehicle.model.position)
      const pixels = clamp(height * 0.076, 46, 70)
      // Maintain a legible map-scale vehicle even on narrow screens.
      vehicle.model.scale.setScalar(
        clamp((depth * 0.89 * pixels) / Math.max(height * 4.7, 1), 4, 120),
      )
      track.material.uniforms.focusDepth.value = Math.min(depth, 4250)
    }
    renderer.render(scene, camera)
    if (vehicle) active.copy(vehicle.model.position).project(camera)
    used.length = 0
    const priority = stops.findLastIndex(
      (s) => s.p <= track?.material.uniforms.progress.value,
    )
    const order = indices.sort(
      (i, j) =>
        Number(labels[j]?.dataset.priority === 'yes') -
          Number(labels[i]?.dataset.priority === 'yes') ||
        Number(!!stops[j].sight) - Number(!!stops[i].sight) ||
        Math.abs(stops[i].p - (track?.material.uniforms.progress.value ?? 0)) -
          Math.abs(
            stops[j].p - (track?.material.uniforms.progress.value ?? 0),
          ) ||
        Math.abs(i - priority) - Math.abs(j - priority),
    )
    order.forEach((i) => {
      const a = anchors[i]
      const ndc = projected[i].copy(a).project(camera)
      const el = labels[i]
      if (!el) return
      const hidden =
        el.dataset.filtered === 'yes' ||
        ndc.z > 1 ||
        ndc.z < 0 ||
        Math.abs(ndc.x) > (width < 550 ? 0.66 : 0.82) ||
        // Keep the vehicle moving in a clear patch of the map. The selected
        // attraction remains named in the open panel.
        (vehicle &&
          Math.abs(ndc.x - active.x) * width < 230 &&
          Math.abs((ndc.y - active.y) * height + 76) < 108) ||
        Math.abs(ndc.y) > 0.81 ||
        used.some(
          (q) =>
            Math.abs(q.x - ndc.x) * width < 326 &&
            Math.abs(q.y - ndc.y) * height < 104,
        )
      if (el.hidden !== hidden) el.hidden = hidden
      if (hidden) return
      used.push(ndc)
      el.style.left = (ndc.x + 1) * 50 + '%'
      el.style.top = (1 - ndc.y) * 50 + '%'
    })
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    track?.material.uniforms.viewport.value.set(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    refreshLabels()
  }
  let pending = 0
  let scripted = false
  controls.addEventListener('change', () => {
    if (!scripted && !pending)
      pending = requestAnimationFrame(() => {
        pending = 0
        draw()
      })
  })
  let manual = null
  function resume() {
    cancelReveal()
    manual = {
      offset: offset.clone(),
      position: camera.position.clone(),
      target: controls.target.clone(),
      time: performance.now(),
    }
  }
  function show(p, overview = 0, animate = false) {
    cancelReveal()
    if (pending) {
      cancelAnimationFrame(pending)
      pending = 0
    }
    const here = ground(p)
    placeVehicle(p, here)
    const focus = here.clone().lerp(ground(Math.min(1, p + 0.055)), 0.39)
    focus.y = T.MathUtils.lerp(here.y, focus.y, 0.5)
    // Start over open water to keep the cliff at the tunnel exit out of frame.
    const angle =
      -0.44 -
      0.18 * Math.cos(p * Math.PI * 1.4) -
      0.85 * Math.max(0, 1 - p / 0.27) ** 2
    const zoom = camera.aspect < 0.85 ? 1.07 : 1
    // Slow dolly in and out between lake and village rather than following
    // each small steering correction with the camera.
    const framingScale = zoom * (0.91 + 0.09 * Math.cos(p * Math.PI * 4))
    const position = focus
      .clone()
      .add(
        vec(
          Math.sin(angle) * 2600,
          1510 + 200 * Math.cos(p * Math.PI * 2),
          Math.cos(angle) * 2600,
        ).multiplyScalar(framingScale),
      )
    const far = vec(-420, 11200, 4100)
    camera.position.copy(position.lerp(far, overview))
    controls.target.copy(focus.lerp(vec(0, 50, 1000), overview))
    if (region) {
      const r = Math.min(1, Math.max(0.85, route.span * 1.6))
      const scale = r * (camera.aspect < 0.85 ? 1.12 : 1)
      const dir = p * Math.PI * 0.45
      const offset = vec(-Math.cos(dir) * 1400, 3550, 2100).multiplyScalar(
        scale,
      )
      camera.position
        .copy(here)
        .add(offset)
        .lerp(vec(0, 12500, 2900), overview)
      controls.target.copy(here).lerp(vec(0, 0, 350), overview)
    }
    if (route.stationary) {
      const angle = -0.7 + p * Math.PI * 2
      const radius = 3350 + 800 * Math.cos(p * Math.PI * 2)
      camera.position
        .copy(here)
        .add(
          vec(
            Math.sin(angle) * radius,
            3400 + 1500 * Math.cos(p * Math.PI * 2),
            Math.cos(angle) * radius,
          ),
        )
        .lerp(vec(0, 12500, 2900), overview)
      controls.target.copy(here)
    }
    if (!animate) manual = null
    offset.copy(desired)
    if (manual) {
      const t = Math.min(1, (performance.now() - manual.time) / 1000)
      const blend = 1 - t * t * (3 - 2 * t)
      offset.lerp(manual.offset, blend)
      camera.position.lerp(manual.position, blend)
      controls.target.lerp(manual.target, blend)
      if (t === 1) manual = null
    }
    frameView()
    scripted = true
    controls.update()
    draw()
    scripted = false
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  track?.material.uniforms.viewport.value.set(
    canvas.clientWidth,
    canvas.clientHeight,
  )
  camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
  camera.updateProjectionMatrix()
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
  return {
    show,
    refreshLabels,
    reveal(p, sight = {}) {
      cancelReveal()
      const start = performance.now(),
        from = camera.position.clone(),
        initialOffset = offset.clone(),
        aim = controls.target.clone(),
        to = ground(p)
      const across = to.distanceTo(aim)
      const close = sight.kind === 'Culture' || sight.kind === 'Food'
      const open = ['cones', 'rakaposhi', 'glacier', 'babusar'].includes(
        sight.id,
      )
      const radius = (detail ? 1750 : 2400) * (close ? 0.77 : open ? 1.19 : 1)
      const angle = detail ? (p < 0.4 ? -1.27 : -0.47) : close ? 0.45 : -0.72
      const duration = 1850 + Math.min(900, across * 0.18)
      placeVehicle(p, to)
      manual = null
      function step(now) {
        const t = clamp((now - start) / duration, 0, 1)
        const u = t * t * (3 - 2 * t)
        if (t < 0.1) compose()
        // An arcing approach keeps a fixed focal point on the mapped stop.
        const bearing = angle + (close ? -1 : 1) * 0.76 * (1 - u)
        const end = vec(
          Math.sin(bearing) * radius,
          radius * (open ? 0.85 : close ? 1.03 : 0.94),
          Math.cos(bearing) * radius,
        ).add(to)
        camera.position.copy(from).lerp(end, u)
        camera.position.y +=
          Math.sin(Math.PI * u) * Math.min(5500, 350 + across * 0.48)
        controls.target.copy(aim).lerp(to, u)
        offset.copy(initialOffset).lerp(desired, u)
        frameView()
        scripted = true
        controls.update()
        draw()
        scripted = false
        revealFrame = t < 1 ? requestAnimationFrame(step) : 0
      }
      revealFrame = requestAnimationFrame(step)
    },
    resume,
    setQuality(mode) {
      nativeRatio = Math.min(
        devicePixelRatio,
        mode === 'low'
          ? 0.75
          : mode === 'medium'
            ? 1
            : mode === 'ultra'
              ? 2
              : 1.5,
      )
      high = mode !== 'auto'
      texture.minFilter =
        mode === 'high' || mode === 'ultra'
          ? T.LinearMipmapLinearFilter
          : T.LinearMipmapNearestFilter
      texture.anisotropy =
        mode === 'high' || mode === 'ultra'
          ? Math.min(
              mode === 'ultra' ? 8 : 4,
              renderer.capabilities.getMaxAnisotropy(),
            )
          : 1
      texture.needsUpdate = true
      slowFrames = fastFrames = 0
      motionRatio = compact && !high ? Math.min(1.1, nativeRatio) : nativeRatio
      renderer.setPixelRatio(nativeRatio)
      draw()
    },
    adapt(frameMs) {
      if (high) return
      fastFrames = frameMs < 26 ? fastFrames + 1 : 0
      if (fastFrames >= 90) {
        motionRatio = Math.min(nativeRatio, motionRatio + 0.125)
        fastFrames = 0
      }
      slowFrames = frameMs > 50 ? slowFrames + 1 : 0
      if (slowFrames >= 6) {
        motionRatio = Math.max(0.8, motionRatio * 0.8)
        slowFrames = 0
      }
      if (renderer.getPixelRatio() !== motionRatio)
        renderer.setPixelRatio(motionRatio)
    },
    sharpen() {
      if (renderer.getPixelRatio() === nativeRatio) return
      renderer.setPixelRatio(nativeRatio)
      draw()
    },
    zoom(factor) {
      cancelReveal()
      pause()
      camera.position
        .sub(controls.target)
        .multiplyScalar(factor)
        .add(controls.target)
      controls.update()
    },
    dispose() {
      cancelReveal()
      cancelAnimationFrame(pending)
      observer.disconnect()
      framing.disconnect()
      panels.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      controls.dispose()
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        o.geometry?.dispose()
        o.material?.dispose()
      })
      texture.dispose()
      renderer.dispose()
    },
  }
}
