import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { Kit, instanced, lights, rig, type V3 } from '../kit'
import { mat, pbr, rng } from '../materials'
import { orbitCam, studio, freezeShadow } from '../diorama'
import { excavator, haulTruck } from '../models/transport'

const ore: StageFactory = async (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(), r = rng(8)
  studio(ctx, scene, { fog: [60, 170], glow: '#3b1f86', tint: '#0c1238' })
  // terraced open pit
  const S = 170, N = ctx.tier ? 220 : 120, g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2)
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), pal = ['#5a5f86', '#7a5a66', '#4b5686', '#8a6a5c', '#565a92', '#6d4f74'].map((x) => new THREE.Color(x))
  const nz = (x: number, z: number) => Math.sin(x * 0.11 + Math.cos(z * 0.09) * 2) * 1.8 + Math.sin(z * 0.17 + x * 0.05) * 1.2 + Math.sin(x * 0.43 + z * 0.31) * 0.35
  const height = (x: number, z: number) => { const d = Math.hypot(x * 0.82, (z + 8) * 1.05) + nz(x, z) * 1.3 - 17; if (d <= 0) return nz(x * 2, z * 2) * 0.05; const st = 5.2, q = d / st, f = Math.floor(q), u = q - f; const face = THREE.MathUtils.smoothstep(u, 0, 0.32); const open = THREE.MathUtils.smoothstep(z, -7, 5); return Math.min(8, f + face) * 3.5 * (1 - open) + nz(x * 3, z * 3) * 0.12 * (1 - open) }
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = height(x, z); p.setY(i, h); const l = Math.max(0, h / 3.5 + nz(x, z) * 0.12); c.copy(pal[Math.floor(l) % 6]).lerp(pal[(Math.floor(l) + 1) % 6], l % 1).multiplyScalar(0.75 + r() * 0.25); c.toArray(col, i * 3) }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals()
  const ground = new THREE.Mesh(g, pbr(ctx.base, 'rock_face_03', 30, { vertexColors: true, color: '#d9deff', roughness: 1, metalness: 0 }, ctx.invalidate)); ground.receiveShadow = ground.castShadow = true; scene.add(ground)

  const k = new Kit()
  k.at(-11, 0, -7, () => excavator(k), 0.5, 1.25); k.at(1, 0.1, -9, () => haulTruck(k), 2.75, 1.05); k.at(20, 0, -20, () => haulTruck(k), 0.4)
  // conveyor line to the stockpile
  const A: V3 = [27, 1.5, -2], B: V3 = [7, 9.6, -17], d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), side = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(0.8), at = (f: number, s: number, y = 0): V3 => [A[0] + d.x * f + side.x * s, A[1] + d.y * f + y, A[2] + d.z * f + side.z * s]
  for (const s of [-1, 1]) { k.bar(at(0, s), at(1, s), 0.14, mat.paintBlue(), 4); k.bar(at(0, s, -1.1), at(1, s, -1.1), 0.12, mat.paintBlue(), 4); for (let i = 0; i < 18; i++) { k.bar(at(i / 18, s), at((i + 1) / 18, s, -1.1), 0.06, mat.paintBlue(), 4); k.bar(at(i / 18, s), at(i / 18, s, 1), 0.04, mat.steel(), 4) } k.bar(at(0, s, 1), at(1, s, 1), 0.04, mat.glowBlue(), 4) }
  for (let i = 0; i <= 18; i++) k.bar(at(i / 18, -1), at(i / 18, 1), 0.1, mat.steel()); for (const f of [0.3, 0.62, 0.92]) for (const s of [-1, 1]) { const q = at(f, s, -1.1); k.bar(q, [q[0] + side.x * s * 1.2, 0, q[2] + side.z * s * 1.2], 0.16, mat.structure()) }
  const belt = new Kit(); belt.bar(at(0, 0, 0.12), at(1, 0, 0.12), 0.5, mat.rubber(), 3)
  k.box(5, 4.2, 5, mat.paintViolet(), [28.5, 2.1, -1]); k.cyl(1.6, 2.4, mat.steelDark(), [28, 5.2, -1.2], [0, 0, 0], 4, 3)
  scene.add(k.build(), belt.build())
  const rockM = pbr(ctx.base, 'rock_face_03', 1, { color: '#c8c2e6', roughness: 0.95 }, ctx.invalidate), lump = new THREE.IcosahedronGeometry(1, 1); { const q = lump.attributes.position; for (let i = 0; i < q.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(q, i), s = 0.78 + 0.3 * Math.abs(Math.sin(v.x * 7.1 + v.y * 3.3) * Math.cos(v.z * 5.7)); q.setXYZ(i, v.x * s, v.y * s * 0.86, v.z * s) } lump.computeVertexNormals() }
  const tint = ['#8a7f9c', '#a3725e', '#6f78a8', '#b08a62', '#5c6188'], heap: { p: V3; s: number; r: V3; c: string }[] = []
  const pile = (x: number, z: number, R: number, H: number, n: number, sc: number) => { for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()); heap.push({ p: [x + Math.cos(a) * q * R, Math.max(0.05, H * (1 - q)) + r() * 0.2, z + Math.sin(a) * q * R], s: sc * (0.5 + r()), r: [r() * 6, r() * 6, r() * 6], c: tint[Math.floor(r() * 5)] }) } }
  pile(5.4, -18.6, 6.4, 5.2, 900, 0.55); pile(-7, -11, 3.4, 1.8, 260, 0.42); pile(20, 10, 60, 0.05, 160, 0.3); heap.push(...Array.from({ length: 60 }, () => ({ p: [2.6 - r() * 4.4, 5.6 + r() * 1.1, -8.6 - (r() - 0.5) * 3.4] as V3, s: 0.35 + r() * 0.4, r: [r() * 6, r() * 6, 0] as V3, c: tint[Math.floor(r() * 5)] })))
  scene.add(instanced(lump, rockM, heap))
  const n = 70, run = instanced(lump, rockM, Array.from({ length: n }, () => ({ p: [0, 0, 0] as V3, c: tint[Math.floor(r() * 5)] })), false); run.frustumCulled = false; scene.add(run)
  const sd = Array.from({ length: n }, () => [r(), r() - 0.5, 0.16 + r() * 0.2, r() * 6]), O = new THREE.Object3D()

  // mineral samples: scanned rocks (CC0, Poly Haven) with tinted, partly metallic surfaces
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const defs = [['moon_rock_01', '#c98a6a', 0.55, 0.5, -6.2, 1.55, 0.6], ['moon_rock_03', '#7fa0ff', 0.75, 0.38, -2.2, 1.5, 2.2], ['moon_rock_05', '#d8b27a', 0.85, 0.34, 1.6, 1.55, 1], ['moon_rock_01', '#a08cff', 0.7, 0.42, 5.4, 1.5, 3.6]] as const
  const stand = new Kit(), samples = new THREE.Group()
  defs.forEach(([, , , , x], i) => { stand.cyl(1.5, 0.5, mat.structureDark(), [x, 0.85, 15.6 + (i % 2) * 0.9], [0, 0, 0], 48); stand.torus(1.46, 0.035, i % 2 ? mat.glowViolet() : mat.glowBlue(), [x, 1.1, 15.6 + (i % 2) * 0.9], undefined, 64); stand.cyl(1.1, 1, mat.structureDark(), [x, 0.3, 15.6 + (i % 2) * 0.9], [0, 0, 0], 48) })
  scene.add(stand.build(), samples)
  await Promise.all(defs.map(async ([f, tone, metal, rough, x, size, rot], i) => {
    const m = await loader.loadAsync(`${ctx.base}${f}.glb`).catch(() => null); if (!m) return
    const o = m.scene, bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3()), k2 = (size * 1.35) / Math.max(sz.x, sz.y, sz.z), ct = bb.getCenter(new THREE.Vector3())
    o.traverse((q) => { const e = q as THREE.Mesh; if (!e.isMesh) return; const M = (e.material as THREE.MeshStandardMaterial).clone(); M.color.set(tone).multiplyScalar(2.4); M.metalness = metal; M.metalnessMap = null; M.roughness = rough * 1.6; M.envMapIntensity = 1.6; M.userData.own = true; e.material = M; e.castShadow = true })
    o.position.sub(ct); const h = new THREE.Group(); h.add(o); h.scale.setScalar(k2); h.position.set(x, 1.15 + (sz.y * k2) / 2, 15.6 + (i % 2) * 0.9); h.rotation.y = rot; samples.add(h)
  }))
  scene.add(lights([[2, 5.4, -6.8], [-1.5, 3, -5.6], [-9.5, 5.4, -5], [28, 7, 1], [7, 10.8, -17], [17, 6.6, -9], [22, 3.6, -18]].map((q) => ({ p: q as V3, s: 1.6 })), 1))
  const L = rig(scene, { size: 30, pos: [-20, 30, 22], keyI: 2.6, key: '#ffe2c8', k: 0.6 }); freezeShadow(L.key)
  const w = new THREE.PointLight('#ffad66', 300, 36); w.position.set(-3, 7, -2); scene.add(w); const v = new THREE.PointLight('#8f6bff', 90, 16); v.position.set(6, 4.5, 19); const b = new THREE.PointLight('#5f86ff', 90, 16); b.position.set(-8, 4.5, 19); scene.add(v, b)
  scene.environmentIntensity = 0.8
  const cam = orbitCam(ctx, camera, { target: [0.6, 3.6, 4], r: 31, az: 0, el: 0.17, narrow: 0.3, minAz: -0.5, maxAz: 0.5, shift: ctx.canvas.dataset.shift ? 0.16 : 0 })
  return { scene, camera, bloom: { strength: 0.22, radius: 0.5, threshold: 0.95 }, update(s) {
    sd.forEach(([a, q, z, t], i) => { const f = (a + s.t * 0.05) % 1, w2 = at(f, q * 0.7, 0.62); O.position.set(...w2); O.rotation.set(t, t * 2, 0); O.scale.setScalar(z); O.updateMatrix(); run.setMatrixAt(i, O.matrix) }); run.instanceMatrix.needsUpdate = true
    samples.children.forEach((h, i) => (h.rotation.y += s.dt * (0.1 + i * 0.02))); cam(s) } }
}
export default ore
