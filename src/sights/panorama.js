import * as THREE from 'three'
import { createLand, createRegion } from '../journey/land'
import { pointAt } from '../journey/route'

// The camera looks out from above a modeled road anchor. Real terrain wraps
// around the viewpoint. Flat photographs are never stretched into spheres.
export async function panorama(canvas, route, p, signal, heading) {
  const root = import.meta.env.BASE_URL
  const prefix = route.detail ? root + 'hunza/' : root + 'regions/'
  const image = new Image()
  image.src = prefix + (route.detail ? 'valley' : route.region) + '.webp'
  const [raw] = await Promise.all([
    fetch(prefix + (route.detail ? 'terrain' : route.region) + '.bin', {
      signal,
    }).then((r) => {
      if (!r.ok) throw new Error('Terrain unavailable')
      return r.arrayBuffer()
    }),
    image.decode(),
  ])
  if (signal.aborted) return
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true })
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio))
  const texture = new THREE.Texture(image)
  texture.needsUpdate = true
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(68, 1, 2, 35000)
  const observer = new ResizeObserver(draw)
  let land
  signal.addEventListener(
    'abort',
    () => {
      observer.disconnect()
      land?.geometry.dispose()
      land?.material.dispose()
      texture.dispose()
      renderer.dispose()
    },
    { once: true },
  )
  if (route.detail) {
    land = createLand(raw, texture)
    const [x, z] = pointAt(p)
    const ray = new THREE.Raycaster(
      new THREE.Vector3(x, 9000, z),
      new THREE.Vector3(0, -1, 0),
    )
    camera.position.set(
      x,
      (ray.intersectObject(land, false)[0]?.point.y ?? 0) + 620,
      z,
    )
  } else {
    const region = createRegion(raw, texture, route)
    land = region.land
    camera.position.copy(region.ground(p))
    camera.position.y += 1280
  }
  scene.add(land)
  scene.fog = new THREE.Fog(0xc4dde4, 2400, 9400)
  let yaw = Math.atan2(-camera.position.x, camera.position.z)
  let tilt = -0.38,
    drag
  function draw() {
    if (signal.aborted || !canvas.clientHeight) return
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    camera.aspect = canvas.clientWidth / canvas.clientHeight
    camera.updateProjectionMatrix()
    render()
  }
  function render() {
    camera.rotation.set(tilt, -yaw, 0, 'YXZ')
    renderer.render(scene, camera)
    heading.textContent =
      String(((Math.round((yaw * 180) / Math.PI) % 360) + 360) % 360).padStart(
        3,
        '0',
      ) + '°'
  }
  function turn(dx, dy = 0) {
    yaw += dx
    tilt = THREE.MathUtils.clamp(tilt + dy, -1.34, 0.12)
    render()
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary) return
      canvas.setPointerCapture(e.pointerId)
      drag = e
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || drag.pointerId !== e.pointerId) return
      turn(
        (drag.clientX - e.clientX) * 0.006,
        (e.clientY - drag.clientY) * 0.005,
      )
      drag = e
    },
    { signal },
  )
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      drag = null
    },
    { signal },
  )
  observer.observe(canvas)
  draw()
  return turn
}
