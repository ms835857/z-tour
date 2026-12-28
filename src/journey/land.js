import * as T from 'three'

// The offline processor assigns more texture space to the populated valley.
// Lighting is baked in display space, so each pixel needs just one texture read.
export function createLand(raw, texture) {
  const count = new Uint32Array(raw, 0, 1)[0]
  const vertices = new Int16Array(raw, 4, count * 5)
  const indices = new Uint16Array(raw, 4 + 10 * count)
  if (!count || !indices.length || indices.length % 3)
    throw Error('Invalid terrain')
  const mesh = new T.BufferGeometry()
  const buffer = new T.InterleavedBuffer(vertices, 5)
  mesh.setAttribute('position', new T.InterleavedBufferAttribute(buffer, 3, 0))
  mesh.setAttribute('uv', new T.InterleavedBufferAttribute(buffer, 2, 3))
  mesh.setIndex(new T.BufferAttribute(indices, 1))
  const material = new T.ShaderMaterial({
    uniforms: {
      atlas: { value: texture },
      pixel: {
        value: new T.Vector2(1 / texture.image.width, 1 / texture.image.height),
      },
      hazeStart: { value: 3500 },
    },
    vertexShader: `
      uniform vec2 pixel;
      uniform float hazeStart;
      varying vec2 st;
      varying float mist;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        st=vec2(uv.x*pixel.x,1.-uv.y*pixel.y);
        mist=smoothstep(hazeStart,hazeStart+6500.,-view.z);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: `
      uniform sampler2D atlas;
      varying vec2 st;
      varying float mist;
      void main(){
        vec3 rgb=texture2D(atlas,st,-0.45).rgb;
        gl_FragColor=vec4(mix(rgb,vec3(.769,.867,.894),mist),1.);
      }`,
  })
  return new T.Mesh(mesh, material)
}

// One screen-width ribbon for the entire route, including the travelled part.
export function createTrack(path, fractions) {
  const geometry = new T.BufferGeometry()
  const positions = [],
    tangents = [],
    coords = [],
    indices = []
  const last = path.length - 1
  let length = 0
  path.forEach((point, i) => {
    if (i) length += point.distanceTo(path[i - 1])
    const tangent = path[Math.min(i + 1, last)]
      .clone()
      .sub(path[Math.max(i - 1, 0)])
      .normalize()
    for (const side of [-1, 1]) {
      positions.push(...point.toArray())
      tangents.push(...tangent.toArray())
      coords.push(fractions?.[i] ?? i / last, side)
    }
    const n = i * 2
    if (i) indices.push(n - 2, n - 1, n, n, n - 1, n + 1)
  })
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('direction', new T.Float32BufferAttribute(tangents, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  geometry.setIndex(indices)
  return new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        progress: { value: 0 },
        viewport: { value: new T.Vector2() },
        focusDepth: { value: 3000 },
        stripes: { value: Math.max(1, length / 74) },
      },
      transparent: true,
      forceSinglePass: true,
      depthWrite: false,
      vertexShader: `
      attribute vec3 direction;
      uniform vec2 viewport;
      uniform float focusDepth;
      varying vec2 road;
      void main(){
        vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
        vec4 delta=projectionMatrix*modelViewMatrix*vec4(direction,0.);
        vec2 dir=(delta.xy*clip.w-clip.xy*delta.w)*viewport;
        dir/=max(.00001,length(dir));
        // Taper into the valley while retaining an identifiable line far away.
        float width=clamp(19.*focusDepth/max(clip.w,1.),4.5,25.);
        clip.xy+=vec2(-dir.y,dir.x)*uv.y*clip.w*width/viewport;
        road=uv;
        gl_Position=clip;
      }`,
      fragmentShader: `
      uniform float progress;
      uniform float stripes;
      varying vec2 road;
      void main(){
        float lateral=abs(road.y);
        float aa=max(.025,fwidth(road.y)*.55);
        float marking=road.x*stripes;
        float dashWidth=fwidth(marking);
        float dash=1.-smoothstep(.2,.26+dashWidth,abs(fract(marking)-.5));
        float centre=1.-smoothstep(.035,.07+aa,lateral);
        float curb=smoothstep(.61-aa,.63+aa,lateral)*(1.-smoothstep(.82-aa,.84+aa,lateral));
        float edge=smoothstep(.85-aa,.85+aa,lateral);
        vec3 asphalt=vec3(.095,.17,.19);
        vec3 ink=vec3(1.,.94,.79);
        if(road.x<=progress){
          asphalt=vec3(.54,.255,.085);
          ink=vec3(1.,.71,.26);
        }
        vec3 colour=mix(asphalt,vec3(.035,.085,.12),edge);
        colour=mix(colour,ink,curb);
        colour=mix(colour,vec3(1.,.96,.81),centre*dash*(1.-smoothstep(.18,.45,dashWidth)));
        gl_FragColor=vec4(colour,1.-smoothstep(1.-aa,1.,lateral));
      }`,
    }),
  )
}

// One tile per day, in a 20,000-unit local reference frame. Relief is
// exaggerated on long transfers so the Indus valley stays visible.
export function createRegion(raw, texture, route) {
  const heights = new Int16Array(raw)
  if (heights.length !== 101 * 101) throw Error('Missing elevation samples')
  const scale = Math.min(0.36, (20000 / (route.box[3] * 111200)) * 3)
  const datum = heights[5100]
  const h = (i, j) => (heights[j * 101 + i] - datum) * scale
  const mesh = new T.PlaneGeometry(20000, 20000, 100, 100)
  mesh.rotateX(-Math.PI / 2)
  for (let i = 0; i < heights.length; i++)
    mesh.attributes.position.setY(i, h(i % 101, Math.floor(i / 101)))
  texture.colorSpace = T.SRGBColorSpace
  const land = new T.Mesh(mesh, new T.MeshBasicMaterial({ map: texture }))
  function ground(p) {
    const [x, z] = route.project(route.at(p))
    const u = T.MathUtils.clamp(x * 100, 0, 99.999),
      v = T.MathUtils.clamp(z * 100, 0, 99.999)
    const i = Math.floor(u),
      j = Math.floor(v),
      a = u - i,
      b = v - j
    const elevation =
      a + b <= 1
        ? h(i, j) * (1 - a - b) + h(i + 1, j) * a + h(i, j + 1) * b
        : h(i + 1, j + 1) * (a + b - 1) +
          h(i + 1, j) * (1 - b) +
          h(i, j + 1) * (1 - a)
    return new T.Vector3((x - 0.5) * 20000, elevation + 32, (z - 0.5) * 20000)
  }
  return { land, ground }
}
