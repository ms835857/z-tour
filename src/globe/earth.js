import * as T from 'three'

// Both rasters start at 180° W. Three's SphereGeometry maps Greenwich to
// +X and 90° E to -Z. Y is the geographic north pole.
function radial(lat, lon) {
  const a = T.MathUtils.degToRad(lat)
  const b = T.MathUtils.degToRad(lon)
  return new T.Vector3(
    Math.cos(a) * Math.cos(b),
    Math.sin(a),
    -Math.cos(a) * Math.sin(b),
  )
}

const smooth = (t, start, end) => T.MathUtils.smootherstep(t, start, end)

function atlas(image) {
  const texture = new T.Texture(image)
  texture.wrapS = T.RepeatWrapping
  texture.needsUpdate = true
  return texture
}

// Sample both rasters on one sphere, so the country, destination and
// photographic terrain stay registered throughout the reveal.
const vertexShader = `
  varying vec2 st;
  varying vec3 eye, normalView, locationOnEarth;
  void main() {
    st = uv;
    vec4 view = modelViewMatrix * vec4(position, 1.);
    eye = -view.xyz;
    normalView = normalMatrix * normal;
    locationOnEarth = normal;
    gl_Position = projectionMatrix * view;
  }`

const fragmentShader = `
  uniform sampler2D surface, borders;
  uniform vec3 destination;
  uniform float flight;
  varying vec2 st;
  varying vec3 eye, normalView, locationOnEarth;

  float graticule(vec2 pos) {
    vec2 width = max(fwidth(pos),vec2(.0001));
    vec2 d = abs(fract(pos - .5) - .5) / width;
    return 1. - smoothstep(.05, .95, min(d.x,d.y));
  }

  void main() {
    vec3 n = normalize(normalView);
    float facing = clamp(dot(n,normalize(eye)),0.,1.);
    float edge = pow(1.-facing, 2.4);
    vec3 light = normalize(vec3(-.6,.5,1.));
    float day = smoothstep(-.55,.45,dot(n,light));
    vec3 color = texture2D(surface,st).rgb;
    vec3 mask = texture2D(borders,st).rgb;

    vec3 cyan = vec3(.19,.91,.97);
    vec3 gold = vec3(1.,.69,.24);
    // Screen derivatives keep ten-degree lines fine on high-DPI displays.
    float grid = graticule(st * vec2(36.,18.));
    float luma = dot(color,vec3(.23,.64,.13));
    float line = smoothstep(.03,.54,mask.g);
    float scan = .5 + .5*cos(6.2831853*(st.y-.12*flight)*9.);
    vec3 hologram = vec3(.013,.079,.11) + vec3(.03,.09,.13)*luma;
    hologram += mask.r * vec3(.006,.40,.41) * (.36 + luma + .17*scan);
    hologram += cyan * (grid*.19 + line*.62);
    hologram = mix(hologram, gold*(.74+luma*.42)+line*.2, mask.b);
    hologram *= .5 + .5*day;
    hologram += cyan * edge * .86;

    vec3 lit = color*(.21 + .91*day) + vec3(.19,.45,.71)*edge;
    float distanceToCity = length(locationOnEarth - destination);
    float sweep = smoothstep(.42,.96,flight);
    float reveal = smoothstep(-.25,.13,1.65*sweep-distanceToCity-.25);
    float ring = 1. - smoothstep(.0,.035,abs(distanceToCity - sweep*1.65 + .23));
    gl_FragColor = vec4(mix(hologram,lit,reveal) + cyan*ring*.3, 1.);
  }`

function atmosphere(flight) {
  return new T.Mesh(
    new T.SphereGeometry(1.055, 72, 48),
    new T.ShaderMaterial({
      uniforms: { flight },
      side: T.BackSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader,
      fragmentShader: `
        uniform float flight;
        varying vec3 normalView, eye;
        void main(){
          float edge = abs(dot(normalize(normalView), normalize(eye)));
          vec3 glow = mix(vec3(.05,.86,.91),vec3(.22,.48,1.),flight);
          gl_FragColor = vec4(glow, smoothstep(.0,.33,edge)*.6);
        }`,
    }),
  )
}

function stars() {
  const points = new T.BufferGeometry()
  const positions = []
  // Fibonacci sphere avoids a changing star pattern between forward and return.
  for (let i = 0; i < 4200; i++) {
    const y = 1 - (i + 0.5) / 2100
    const r = Math.sqrt(1 - y * y)
    positions.push(
      r * Math.cos(i * 2.39996) * 24,
      y * 24,
      r * Math.sin(i * 2.39996) * 24,
    )
  }
  points.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  return new T.Points(
    points,
    new T.PointsMaterial({
      size: 1.3,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.55,
      color: 0x92d7ed,
    }),
  )
}

export function createGlobe(
  canvas,
  pin,
  images,
  latitude,
  longitude,
  { reverse, origin },
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  // Keep the full-screen fill rate bounded even on 4K and high-DPI phones.
  const camera = new T.PerspectiveCamera(37, 1, 0.005, 42)
  const scene = new T.Scene()
  const target = radial(latitude, longitude)
  const start =
    Number.isFinite(origin?.lat) && Number.isFinite(origin?.lon)
      ? origin
      : { lat: latitude * 0.47, lon: longitude - 42 }
  const delta =
    T.MathUtils.euclideanModulo(longitude - start.lon + 180, 360) - 180
  const texture = atlas(images[0])
  const boundaries = atlas(images[1])
  const flight = { value: 0 }
  const earth = new T.Mesh(
    new T.SphereGeometry(1, 112, 64),
    new T.ShaderMaterial({
      uniforms: {
        surface: { value: texture },
        borders: { value: boundaries },
        destination: { value: target },
        flight,
      },
      vertexShader,
      fragmentShader,
    }),
  )
  scene.add(earth, atmosphere(flight), stars())
  let width,
    height,
    distance,
    lastProgress = 0

  function render(progress) {
    lastProgress = progress
    const t = reverse ? 1 - progress : progress
    flight.value = t
    const orientation = smooth(t, 0, 0.83)
    const zoom = smooth(t, 0.2, 1)
    const lat = T.MathUtils.lerp(start.lat, latitude, orientation)
    const lon = longitude - delta * (1 - orientation)
    const range = Math.exp(
      T.MathUtils.lerp(Math.log(distance - 1), Math.log(0.68), zoom),
    )
    camera.position.copy(radial(lat, lon)).multiplyScalar(1 + range)
    camera.lookAt(0, 0, 0)
    renderer.render(scene, camera)
    const point = target.clone().project(camera)
    const left = ((point.x + 1) * width) / 2
    const top = ((1 - point.y) * height) / 2
    pin.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)'
    pin.style.opacity =
      target.dot(camera.position) > 1 ? smooth(t, 0.05, 0.25) : 0
    pin.style.setProperty('--target-scale', 0.7 + 0.3 * zoom)
  }

  function resize() {
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    renderer.setPixelRatio(
      Math.min(
        1.5,
        window.devicePixelRatio,
        Math.sqrt(1_800_000 / (width * height)),
      ),
    )
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const aperture = Math.atan(
      Math.tan(T.MathUtils.degToRad(camera.fov / 2)) *
        Math.min(1, camera.aspect) *
        0.75,
    )
    distance = Math.min(12, 1 / Math.sin(aperture))
    camera.updateProjectionMatrix()
    render(lastProgress)
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  return {
    render,
    dispose() {
      observer.disconnect()
      for (const obj of scene.children) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
      boundaries.dispose()
      texture.dispose()
      renderer.dispose()
    },
  }
}
