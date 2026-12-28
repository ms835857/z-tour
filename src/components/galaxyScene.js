import * as T from 'three'
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceX,
  forceY,
  forceZ,
} from 'd3-force-3d'
import { categories } from './galaxyModel.js'

const colors = [0x45edd1, 0xf8b44e, 0xf98460, 0xb296ff, 0x5abfff, 0x8fd575]
const tau = Math.PI * 2
const radians = T.MathUtils.degToRad

function hologram(image, borders) {
  return new T.ShaderMaterial({
    uniforms: { image: { value: image }, borders: { value: borders } },
    vertexShader: `
      varying vec2 st;
      varying vec3 n;
      void main(){
        st=uv;
        n=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D image, borders;
      varying vec2 st;
      varying vec3 n;
      void main(){
        vec3 mask=texture2D(borders,st).rgb;
        vec3 relief=texture2D(image,st).rgb;
        vec2 grid=abs(fract(st*vec2(36.,18.)+.5)-.5);
        vec2 line=1.-smoothstep(vec2(.0),max(fwidth(grid)*1.2,vec2(.003)),grid);
        float fresnel=pow(1.-max(0.,normalize(n).z),2.);
        float light=.64+.36*dot(normalize(n),normalize(vec3(-.64,.67,.53)));
        vec3 sea=vec3(.012,.074,.106)+relief*.18;
        vec3 land=vec3(.025,.32,.36)+relief*vec3(.14,.63,.63);
        vec3 rgb=mix(sea,land,mask.r)*light;
        rgb+=vec3(.11,.85,.87)*(mask.g*1.8+max(line.x,line.y)*.22);
        rgb=mix(rgb,vec3(1.,.74,.29)+relief*.19,mask.b);
        rgb+=vec3(.17,1.,.98)*fresnel;
        rgb*=.96+.04*sin(gl_FragCoord.y*2.);
        gl_FragColor=vec4(rgb,1.);
      }`,
  })
}

function ring(radius, width, color, opacity) {
  const shape = new T.RingGeometry(radius, radius + width, 160)
  return new T.Mesh(
    shape,
    new T.MeshBasicMaterial({
      color,
      opacity,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  )
}

function stars() {
  const geo = new T.BufferGeometry()
  const positions = [],
    shades = []
  for (let i = 0; i < 1500; i++) {
    positions.push(
      (Math.random() - 0.5) * 3200,
      (Math.random() - 0.5) * 1700,
      -150 - Math.random() * 360,
    )
    const glow = Math.random() ** 4 * 0.8 + 0.13
    shades.push(glow * 0.64, glow * 0.96, glow)
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
  return new T.Points(
    geo,
    new T.PointsMaterial({
      size: 1.25,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
    }),
  )
}

// The Three camera uses CSS pixels on the plane through Earth's centre.
// Each visible HTML button follows a live D3 coordinate, including during drag.
export function mountGalaxy(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(40, 1, 1, 3000)
  camera.position.z = 1000
  const loader = new T.TextureLoader()
  const root = import.meta.env.BASE_URL + 'globe/'
  function texture(url) {
    const map = loader.load(url, () => {
      if (!disposed && !suspended && reduce.matches) draw()
    })
    map.minFilter = T.LinearMipmapLinearFilter
    return map
  }
  const image = texture(root + 'earth.webp')
  const borders = texture(root + 'borders.png')
  const world = new T.Mesh(
    new T.SphereGeometry(1, 76, 52),
    hologram(image, borders),
  )
  const compass = new T.Group()
  compass.add(
    ring(1.045, 0.005, 0x62effa, 0.52),
    ring(1.13, 0.003, 0x62effa, 0.23),
  )
  const equator = ring(1.38, 0.006, 0x9dfff9, 0.56)
  equator.rotation.set(1.24, -0.26, 0.21)
  compass.add(equator)
  const orbit = ring(1, 0.0025, 0x64ebd6, 0.38)
  const outer = ring(1.033, 0.0017, 0x7dd8ff, 0.18)
  const plane = new T.Group()
  plane.add(orbit, outer)
  const sun = new T.DirectionalLight(0xffffff, 2.8)
  sun.position.set(-4, 5, 3)
  scene.add(
    world,
    compass,
    plane,
    sun,
    new T.AmbientLight(0x94dfff, 0.68),
    stars(),
  )

  const sphere = new T.SphereGeometry(1, 32, 22)
  const slots = Array.from({ length: 6 }, (_, i) => {
    const body = new T.Mesh(
      sphere,
      new T.MeshPhongMaterial({ map: image, shininess: 8 }),
    )
    const halo = ring(1.17, 0.035, 0xffffff, 0.73)
    const belt = ring(1.46, 0.052, 0xffffff, 0.77)
    belt.rotation.set(1.17, -0.3 + i * 0.12, 0.33)
    const group = new T.Group()
    group.add(body, halo, belt)
    scene.add(group)
    return { body, halo, belt, group }
  })
  // One line buffer and a single points draw for every active D3 link.
  const paths = new T.BufferGeometry()
  const vertices = new T.BufferAttribute(new Float32Array(6 * 16 * 6), 3)
  paths.setAttribute('position', vertices)
  const line = new T.LineSegments(
    paths,
    new T.LineBasicMaterial({
      color: 0x57e4db,
      transparent: true,
      opacity: 0.26,
    }),
  )
  const moving = new T.BufferGeometry()
  const lights = new T.BufferAttribute(new Float32Array(6 * 3), 3)
  moving.setAttribute('position', lights)
  const pulses = new T.Points(
    moving,
    new T.PointsMaterial({
      color: 0xffcc83,
      size: 2.5,
      sizeAttenuation: false,
    }),
  )
  line.frustumCulled = pulses.frustumCulled = false
  scene.add(line, pulses)
  const origin = { id: 'centre', fx: 0, fy: 0, fz: 0 }
  const link = forceLink()
    .id((n) => n.id)
    .distance((d) => Math.hypot(d.target.tx, d.target.ty, d.target.tz))
    .strength(0.12)
  const simulation = forceSimulation([origin], 3)
    .stop()
    .alphaDecay(0.035)
    .velocityDecay(0.4)
    .force('link', link)
    .force('charge', forceManyBody().strength(-55))
    .force('x', forceX((n) => n.tx || 0).strength(0.22))
    .force('y', forceY((n) => n.ty || 0).strength(0.22))
    .force('z', forceZ((n) => n.tz || 0).strength(0.22))
  let nodes = [],
    w = 0,
    h = 0,
    earth = 0,
    rx = 0,
    ry = 0,
    drag = null,
    angle = 0,
    offset = 0
  let frame = 0,
    previous = 0,
    time = 0,
    suspended = true,
    disposed = false
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const projected = new T.Vector3()
  function layout() {
    const size = Math.max(10, Math.min(w * 0.055, h * 0.067, 34))
    rx = Math.max(50, Math.min(w * 0.38, w / 2 - 56, h * 0.71, 418))
    ry = Math.max(45, Math.min(h * 0.45, h / 2 - size - 40, 330))
    earth = Math.max(24, Math.min(rx * 0.49, ry * 0.67, 168))
    world.scale.setScalar(earth)
    compass.scale.setScalar(earth)
    plane.scale.set(rx, ry, 1)
    for (const [i, n] of nodes.entries()) {
      const a = Math.PI - (i * tau) / nodes.length
      n.tx = rx * Math.cos(a)
      n.ty = ry * Math.sin(a)
      n.tz = 18 * Math.sin(2 * a)
      if (!Number.isFinite(n.x)) {
        n.x = n.tx * 0.82
        n.y = n.ty * 0.82
        n.z = n.tz
      }
      slots[i].group.scale.setScalar(size)
      n.label.style.setProperty('--planet', size + 'px')
    }
    paths.setDrawRange(0, nodes.length * 32)
    moving.setDrawRange(0, nodes.length)
    link.links([])
    simulation.nodes([origin, ...nodes])
    link.links(nodes.map((n) => ({ source: origin, target: n })))
    simulation.alpha(1)
    if (reduce.matches) simulation.tick(80)
  }

  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!width || !height || disposed || (w === width && h === height)) return
    w = width
    h = height
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = T.MathUtils.radToDeg(Math.atan(h / 2000)) * 2
    camera.updateProjectionMatrix()
    layout()
    if (!suspended) draw()
  }

  function projectLink({ x, y, z }, i) {
    const curve = (attribute, index, t) => {
      const bend = 0.4 * t * (1 - t)
      attribute.setXYZ(index, x * t - y * bend, y * t + x * bend, z * t)
    }
    for (let j = 0; j < 16; j++) {
      const index = i * 32 + j * 2
      curve(vertices, index, j / 16)
      curve(vertices, index + 1, (j + 1) / 16)
    }
    curve(lights, i, (time * 0.21 + i * 0.38) % 1)
  }

  function draw() {
    if (!w || !h) return
    if (simulation.alpha() > 0.001) simulation.tick()
    world.rotation.set(
      radians(28),
      radians(-150) + angle + Math.sin(time * 0.24) * 0.09,
      0,
      'XYZ',
    )
    camera.updateMatrixWorld()
    for (const [i, n] of nodes.entries()) {
      const { body, group } = slots[i]
      group.position.set(n.x, n.y + Math.sin(time * 0.94 + i * 2) * 3, n.z)
      body.rotation.y = time * 0.1 + 2.07 * i
      projectLink(group.position, i)
      projected.copy(group.position).project(camera)
      n.label.style.transform =
        'translate3d(' +
        ((projected.x + 1) * w) / 2 +
        'px,' +
        ((1 - projected.y) * h) / 2 +
        'px,0) translate(-50%,calc(-1 * var(--planet) - 6px))'
    }
    vertices.needsUpdate = lights.needsUpdate = true
    renderer.render(scene, camera)
  }
  function loop(now) {
    if (disposed || suspended || document.hidden) return
    if (now - previous >= 32 || drag || reduce.matches) {
      time += Math.min(0.08, (now - previous) / 1000)
      previous = now
      draw()
    }
    if (!reduce.matches) frame = requestAnimationFrame(loop)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    if (!suspended && !disposed && !document.hidden)
      frame = requestAnimationFrame(loop)
  }
  function down(event) {
    drag = event.pointerId
    offset = event.clientX
    canvas.setPointerCapture(drag)
  }
  function move(event) {
    if (drag !== event.pointerId) return
    angle += (event.clientX - offset) / earth
    offset = event.clientX
    if (reduce.matches) draw()
  }
  function up() {
    drag = null
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('lostpointercapture', up)
  document.addEventListener('visibilitychange', refresh)
  reduce.addEventListener('change', refresh)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {
    populate(items, buttons) {
      nodes = items.map((item, i) => {
        const tint = new T.Color(
          colors[categories.indexOf(item.hub)] || colors[i],
        )
        const { body, belt, halo } = slots[i]
        const url = item.ids
          ? import.meta.env.BASE_URL + 'regions/places/' + item.id + '.webp'
          : ''
        if (slots[i].url !== url) {
          if (body.material.map !== image) body.material.map.dispose()
          body.material.map = url ? texture(url) : image
          slots[i].url = url
        }
        if (url) body.material.color.set(0xffffff).lerp(tint, 0.25)
        else body.material.color.copy(tint).multiplyScalar(1.6)
        body.material.emissive.copy(tint).multiplyScalar(0.16)
        belt.material.color.copy(tint)
        halo.material.color.copy(tint)
        return { id: item.id, label: buttons[i] }
      })
      slots.forEach((slot, i) => {
        slot.group.visible = i < nodes.length
      })
      layout()
      if (!suspended) draw()
    },
    pause(value) {
      suspended = value
      if (!value) {
        resize()
        draw()
      }
      refresh()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      simulation.stop()
      observer.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('lostpointercapture', up)
      document.removeEventListener('visibilitychange', refresh)
      reduce.removeEventListener('change', refresh)
      scene.traverse((obj) => {
        obj.geometry?.dispose()
        obj.material?.dispose()
      })
      for (const { body } of slots)
        if (body.material.map !== image) body.material.map.dispose()
      image.dispose()
      borders.dispose()
      renderer.dispose()
    },
  }
}
