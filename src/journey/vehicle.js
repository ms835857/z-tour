import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Model axes: +Z is the bonnet, +Y is up. Combine the painted parts once,
// leaving the four wheels as one independently animated instanced mesh.
export function createVehicle() {
  const parts = []
  const paint = 0xff9223
  const ivory = 0xfff1cb
  const trim = 0x14202a
  const alloy = 0x9eafb4
  const glass = 0x27526b
  const rubber = 0x101115
  const point = new T.Vector3()
  const tint = new T.Color()
  function add(shape, color, x, y, z) {
    shape.translate(x, y, z)
    const n = shape.attributes.position.count
    const colors = new Float32Array(3 * n)
    tint.setHex(color)
    for (let i = 0; i < n; i++) tint.toArray(colors, 3 * i)
    shape.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(shape)
  }
  function box(color, x, y, z, w, h, d, angle = 0) {
    add(new T.BoxGeometry(w, h, d).rotateX(angle), color, x, y, z)
  }
  function join() {
    const geometry = mergeGeometries(parts)
    for (const part of parts) part.dispose()
    parts.length = 0
    return geometry
  }

  const model = new T.Group()
  const material = new T.MeshLambertMaterial({ vertexColors: true, fog: false })
  // A tapered cabin with a raked windscreen and sloping rear glass.
  box(trim, 0, 0.54, 0, 1.92, 0.44, 4.34)
  box(paint, 0, 0.95, 0, 1.96, 0.65, 4.32)
  const cabin = new T.BoxGeometry(1.88, 0.7, 3.4)
  const vertices = cabin.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    point.fromBufferAttribute(vertices, i)
    if (point.y > 0) {
      point.x *= 0.89
      point.z += point.z > 0 ? -0.58 : 0.19
      vertices.setXYZ(i, point.x, point.y, point.z)
    }
  }
  cabin.computeVertexNormals()
  add(cabin, glass, 0, 1.59, -0.44)
  box(ivory, 0, 1.96, -0.63, 1.8, 0.12, 2.72)
  box(trim, 0, 0.87, 2.18, 1.27, 0.5, 0.07)
  for (const y of [0.73, 0.87, 1.01]) box(alloy, 0, y, 2.23, 1.12, 0.038, 0.04)
  for (const side of [-1, 1]) {
    box(trim, 0, 0.53, side * 2.2, 2.02, 0.22, 0.19)
    box(alloy, 0, 0.47, side * 2.31, 0.95, 0.19, 0.05)
    box(0xfff9d1, side * 0.78, 0.98, 2.18, 0.34, 0.26, 0.09)
    box(0xef362c, side * 0.84, 1.02, -2.18, 0.22, 0.47, 0.09)
    box(trim, side * 1.07, 1.33, 0.85, 0.27, 0.17, 0.18)
    box(trim, side * 1.0, 0.51, 0, 0.14, 0.12, 1.84)
    box(ivory, side * 0.99, 1.12, 0, 0.04, 0.095, 4.23)
    box(paint, side * 0.88, 1.6, 0.98, 0.14, 0.87, 0.1, -0.69)
    for (const z of [-1.91, -1.01, 0.07])
      box(trim, side * 0.896, 1.58, z, 0.13, 0.72, 0.105)
    box(trim, side * 0.73, 2.065, -0.66, 0.08, 0.1, 2.35)
    box(trim, 0, 2.1, -1 + side * 0.44, 1.63, 0.08, 0.08)
    box(trim, side * 0.97, 0.82, 1.42, 0.2, 0.13, 0.91)
    box(trim, side * 0.97, 0.82, -1.42, 0.2, 0.13, 0.91)
  }
  // Expedition roof case, straps and tailgate spare.
  box(0xf46221, 0, 2.24, -1, 1.23, 0.25, 1.1)
  for (const z of [-1.36, -0.64]) box(trim, 0, 2.38, z, 1.24, 0.05, 0.075)
  add(
    new T.CylinderGeometry(0.435, 0.435, 0.29, 16).rotateX(Math.PI / 2),
    rubber,
    0,
    1.08,
    -2.3,
  )
  add(
    new T.CylinderGeometry(0.29, 0.29, 0.07, 16).rotateX(Math.PI / 2),
    alloy,
    0,
    1.08,
    -2.44,
  )
  model.add(new T.Mesh(join(), material))

  function axle(color, radius, width) {
    add(
      new T.CylinderGeometry(radius, radius, width, 16).rotateZ(Math.PI / 2),
      color,
      0,
      0,
      0,
    )
  }
  axle(rubber, 0.43, 0.37)
  axle(alloy, 0.265, 0.38)
  axle(trim, 0.21, 0.39)
  for (let i = 0; i < 3; i++)
    box(alloy, 0, 0, 0, 0.4, 0.44, 0.045, (Math.PI * i) / 3)
  const wheels = new T.InstancedMesh(join(), material, 4)
  wheels.instanceMatrix.setUsage(T.DynamicDrawUsage)
  model.add(wheels)

  // Soft contact shadow without a second render pass or a shadow-map texture.
  const shadow = new T.Mesh(
    new T.PlaneGeometry(3.55, 6.7).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 st;
        void main(){
          st=uv*2.-1.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec2 st;
        void main(){
          gl_FragColor=vec4(.01,.03,.04,.68*(1.-smoothstep(.48,1.,dot(st,st))));
        }`,
    }),
  )
  shadow.position.set(-0.1, 0.045, 0.12)
  model.add(shadow)

  const matrix = new T.Matrix4()
  function place(here, direction, travelled) {
    model.position.copy(here)
    const pitch = Math.atan2(direction.y, Math.hypot(direction.x, direction.z))
    model.rotation.set(
      -T.MathUtils.clamp(pitch, -0.22, 0.22),
      Math.atan2(direction.x, direction.z),
      0,
      'YXZ',
    )
    matrix.makeRotationX(travelled / 0.43)
    for (let i = 0; i < 4; i++) {
      matrix.setPosition(i % 2 ? -0.91 : 0.91, 0.43, i < 2 ? -1.42 : 1.42)
      wheels.setMatrixAt(i, matrix)
    }
    wheels.instanceMatrix.needsUpdate = true
  }
  return { model, place }
}
