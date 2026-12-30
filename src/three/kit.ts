import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { glowSprite } from './materials'

type V3 = [number, number, number]
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)

/**
 * Collects primitives and merges them per material, so that a refinery made of a thousand parts
 * costs only a handful of draw calls.
 */
export class Kit {
  private buckets = new Map<THREE.Material, THREE.BufferGeometry[]>()
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()]

  at(x: number, y: number, z: number, fn: () => void, rotY = 0, scale = 1) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, rotY), new THREE.Vector3(scale, scale, scale))
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m)); fn(); this.stack.pop(); return this
  }
  add(g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) {
    let geo = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k)
    geo.morphAttributes = {}
    _m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), _s.set(1, 1, 1)).premultiply(this.stack[this.stack.length - 1])
    geo = geo.applyMatrix4(_m)
    const b = this.buckets.get(m); if (b) b.push(geo); else this.buckets.set(m, [geo])
    return this
  }
  box(w: number, h: number, d: number, m: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) { return this.add(new THREE.BoxGeometry(w, h, d), m, p, r) }
  cyl(r: number, h: number, m: THREE.Material, p: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], seg = 20, r2 = r) { return this.add(new THREE.CylinderGeometry(r2, r, h, seg), m, p, rot) }
  dome(r: number, k: number, m: THREE.Material, p: V3, seg = 24) { const g = new THREE.SphereGeometry(r, seg, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, k, 1); return this.add(g, m, p) }
  torus(R: number, r: number, m: THREE.Material, p: V3, rot: V3 = [Math.PI / 2, 0, 0], seg = 32, arc = Math.PI * 2, rs = 6) { return this.add(new THREE.TorusGeometry(R, r, rs, seg, arc), m, p, rot) }
  /** straight strut between two points */
  bar(a: V3, b: V3, r: number, m: THREE.Material, seg = 6) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length()
    const g = new THREE.CylinderGeometry(r, r, l, seg, 1)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()))
    const c = A.add(B).multiplyScalar(0.5)
    return this.add(g, m, [c.x, c.y, c.z])
  }
  /** pipe through points with rounded elbows */
  pipe(pts: V3[], r: number, m: THREE.Material, bend = r * 3, seg = 10) {
    const v = pts.map((p) => new THREE.Vector3(...p)), path = new THREE.CurvePath<THREE.Vector3>()
    let prev = v[0]
    for (let i = 1; i < v.length - 1; i++) {
      const a = v[i].clone().add(v[i - 1].clone().sub(v[i]).setLength(Math.min(bend, v[i].distanceTo(v[i - 1]) / 2)))
      const b = v[i].clone().add(v[i + 1].clone().sub(v[i]).setLength(Math.min(bend, v[i].distanceTo(v[i + 1]) / 2)))
      this.straight(prev, a, r, m, seg)
      path.curves = [new THREE.QuadraticBezierCurve3(a, v[i], b)]
      this.add(new THREE.TubeGeometry(path.curves[0], 6, r, seg), m)
      prev = b
    }
    return this.straight(prev, v[v.length - 1], r, m, seg)
  }
  private straight(a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, seg: number) { return a.distanceTo(b) < 1e-4 ? this : this.bar(a.toArray() as V3, b.toArray() as V3, r, m, seg) }
  /** square lattice beam along X from the origin */
  truss(len: number, s: number, bays: number, r: number, m: THREE.Material) {
    const h = s / 2, c: [number, number][] = [[-h, -h], [h, -h], [h, h], [-h, h]]
    c.forEach(([y, z]) => this.bar([0, y, z], [len, y, z], r, m, 4))
    for (let i = 0; i < bays; i++) {
      const a = (len * i) / bays, b = (len * (i + 1)) / bays
      c.forEach(([y, z], k) => { const n = c[(k + 1) % 4]; this.bar([a, y, z], [b, n[0], n[1]], r * 0.6, m, 4); this.bar([b, y, z], [b, n[0], n[1]], r * 0.6, m, 4) })
    }
    return this
  }
  /** tower block with UVs in metres so facade textures keep their scale */
  tower(w: number, h: number, d: number, m: THREE.Material, p: V3 = [0, 0, 0], rotY = 0, unit = 1) {
    const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, 0], [w, 0], [w, h], [w, h]]
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] * unit, uv.getY(k) * dims[f][1] * unit) }
    return this.add(g, m, [p[0], p[1] + h / 2, p[2]], [0, rotY, 0])
  }
  build(shadows = true) {
    const g = new THREE.Group()
    for (const [m, list] of this.buckets) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), m)
      list.forEach((x) => x.dispose())
      const lit = !(m instanceof THREE.MeshBasicMaterial) && !m.transparent
      mesh.castShadow = shadows && lit; mesh.receiveShadow = shadows && lit
      g.add(mesh)
    }
    this.buckets.clear()
    return g
  }
}

/** Soft light points (lamps, windows, beacons) with distance attenuation */
export function lights(pts: { p: V3; c?: string; s?: number }[], size = 1, opacity = 1) {
  const g = new THREE.BufferGeometry(), pos: number[] = [], col: number[] = [], siz: number[] = [], c = new THREE.Color()
  pts.forEach((o) => { pos.push(...o.p); c.set(o.c ?? '#ffcf94'); col.push(c.r, c.g, c.b); siz.push(o.s ?? 1) })
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(siz, 1))
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uMap: { value: glowSprite() }, uSize: { value: size }, uH: { value: 800 }, uO: { value: opacity } },
    vertexShader: `attribute float aS; attribute vec3 color; uniform float uSize,uH; varying vec3 vC; void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(length(modelMatrix[0].xyz)*uSize*aS*uH*projectionMatrix[1][1]*.5/-mv.z,1.,140.); }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uO; varying vec3 vC; void main(){ float a=texture2D(uMap,gl_PointCoord).a; gl_FragColor=vec4(vC*a*1.15*uO,a); }`,
  })
  m.userData.own = true
  const p = new THREE.Points(g, m); p.frustumCulled = false
  p.onBeforeRender = (r) => { const v = r.getRenderTarget(); m.uniforms.uH.value = v ? v.height : r.getViewport(new THREE.Vector4()).w }
  return p
}

/** Key, rim and fill rig shared by the industrial scenes */
export function rig(scene: THREE.Scene, o: { size?: number; key?: string; keyI?: number; pos?: V3; blue?: V3; violet?: V3; k?: number; shadow?: number } = {}) {
  const s = o.size ?? 12, k = o.k ?? 1
  const key = new THREE.DirectionalLight(o.key ?? '#e8edff', (o.keyI ?? 2.4)); key.position.set(...(o.pos ?? [s * 0.5, s * 1.1, s * 0.7]))
  key.castShadow = true; key.shadow.mapSize.setScalar(o.shadow ?? 2048)
  const c = key.shadow.camera; c.left = c.bottom = -s; c.right = c.top = s; c.near = 0.1; c.far = s * 4; key.shadow.bias = -0.0006; key.shadow.normalBias = s * 0.0022; key.shadow.radius = 3
  const blue = new THREE.DirectionalLight('#315bff', 5 * k); blue.position.set(...(o.blue ?? [-s, s * 0.5, -s * 0.6]))
  const vio = new THREE.DirectionalLight('#8a4bff', 4.4 * k); vio.position.set(...(o.violet ?? [s, s * 0.35, -s * 0.8]))
  scene.add(key, blue, vio, new THREE.HemisphereLight('#6d86ff', '#0a0d20', 0.55))
  return { key, blue, vio }
}

export const instanced = (g: THREE.BufferGeometry, m: THREE.Material, list: { p: V3; r?: V3; s?: V3 | number; c?: THREE.ColorRepresentation }[], shadows = true) => {
  const mesh = new THREE.InstancedMesh(g, m, list.length), o = new THREE.Object3D(), c = new THREE.Color()
  list.forEach((x, i) => { o.position.set(...x.p); o.rotation.set(...(x.r ?? [0, 0, 0])); if (Array.isArray(x.s)) o.scale.set(...x.s); else o.scale.setScalar(x.s ?? 1); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); if (x.c !== undefined) mesh.setColorAt(i, c.set(x.c)) })
  mesh.castShadow = mesh.receiveShadow = shadows
  return mesh
}
export type { V3 }
