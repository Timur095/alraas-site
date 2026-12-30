import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { Kit, rig, lights, type V3 } from '../kit'
import { mat, rng, normalTex, once } from '../materials'
import { orbitCam, studio, freezeShadow } from '../diorama'
import { hall } from '../models/industry'

const ribbed = () => once('ribbed', () => { const n = normalTex('ribs', 128, 32, (x, y) => { const p = (x * 8 + y) % 1; return p < 0.28 ? Math.sin((p / 0.28) * Math.PI) : 0 }, 1.6).clone(); n.repeat.set(1, 1); n.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: '#9aa3bb', metalness: 0.95, roughness: 0.5, normalMap: n }) })
/** Rolled coil: lathe profile with visible strip windings on the side faces */
export function coil(k: Kit, R: number, ri: number, w: number, m: THREE.Material, p: V3, ry = 0) {
  const pts: THREE.Vector2[] = [], h = w / 2, n = 26, r = rng(Math.round(R * 100 + p[0] * 7))
  pts.push(new THREE.Vector2(ri, -h)); for (let i = 1; i < n; i++) { const q = ri + ((R - ri) * i) / n, j = (r() - 0.5) * 0.02; pts.push(new THREE.Vector2(q - 0.004, -h + j), new THREE.Vector2(q, -h + j + 0.012), new THREE.Vector2(q + 0.004, -h + j)) }
  pts.push(new THREE.Vector2(R, -h), new THREE.Vector2(R, -h), new THREE.Vector2(R, h), new THREE.Vector2(R, h)); for (let i = n - 1; i > 0; i--) { const q = ri + ((R - ri) * i) / n, j = (r() - 0.5) * 0.02; pts.push(new THREE.Vector2(q + 0.004, h + j), new THREE.Vector2(q, h + j - 0.012), new THREE.Vector2(q - 0.004, h + j)) }
  pts.push(new THREE.Vector2(ri, h), new THREE.Vector2(ri, h), new THREE.Vector2(ri, -h))
  const g = new THREE.LatheGeometry(pts, 72); g.rotateZ(Math.PI / 2)
  k.add(g, m, [p[0], p[1] + R, p[2]], [0, ry, 0])
  for (const s of [-0.28, 0.28]) k.at(p[0], p[1] + R, p[2], () => { const b = new THREE.CylinderGeometry(R + 0.008, R + 0.008, 0.05, 72, 1, true); b.rotateZ(Math.PI / 2); k.add(b, mat.dark(), [s * w, 0, 0]) }, ry)
}
export function hollow(k: Kit, R: number, t: number, L: number, m: THREE.Material, p: V3, seg = 32) {
  const g = new THREE.LatheGeometry([new THREE.Vector2(R - t, -L / 2), new THREE.Vector2(R, -L / 2), new THREE.Vector2(R, -L / 2), new THREE.Vector2(R, L / 2), new THREE.Vector2(R, L / 2), new THREE.Vector2(R - t, L / 2), new THREE.Vector2(R - t, L / 2), new THREE.Vector2(R - t, -L / 2)], seg); g.rotateX(Math.PI / 2); k.add(g, m, p)
}
const beam = (k: Kit, h: number, w: number, L: number, m: THREE.Material, p: V3) => { const t = h * 0.07, s = new THREE.Shape(); const H = h / 2, W = w / 2; [[-W, -H], [W, -H], [W, -H + t], [t / 2, -H + t], [t / 2, H - t], [W, H - t], [W, H], [-W, H], [-W, H - t], [-t / 2, H - t], [-t / 2, -H + t], [-W, -H + t]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); k.add(new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }), m, [p[0], p[1] + H, p[2] - L / 2]) }

const steel: StageFactory = (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(), r = rng(2)
  studio(ctx, scene, { fog: [18, 58], floor: 64, glow: '#2a1a80' })
  const k = new Kit(); k.at(0, 0, -5, () => hall(k, 38, 10, 14, 7))
  // coils
  const cz = -0.4; [[-6.6, 1.25], [-3.95, 1.25], [-1.3, 1.25]].forEach(([x, R], i) => { coil(k, R, 0.42, 1.7, i === 1 ? mat.polished() : mat.steel(), [x, 0.12, cz], Math.PI / 2); for (const s of [-0.6, 0.6]) k.box(0.22, 0.24, 1.8, mat.wood(), [x + s, 0.12, cz]) })
  coil(k, 1.2, 0.42, 1.7, mat.steel(), [-5.27, 2.15, cz], Math.PI / 2); coil(k, 1.2, 0.42, 1.7, mat.polished(), [-2.62, 2.15, cz], Math.PI / 2)
  for (let i = 0; i < 5; i++) coil(k, 1.1, 0.4, 1.5, mat.steelDark(), [-10 + i * 2.5, 0, -8], Math.PI / 2); for (let i = 0; i < 4; i++) coil(k, 1.1, 0.4, 1.5, mat.steel(), [-8.75 + i * 2.5, 1.9, -8], Math.PI / 2)
  coil(k, 1, 0.38, 1.1, mat.polished(), [-4.9, 0, 3.6], 0.5)
  // pipes
  const R = 0.36, gap = 0.735; for (let y = 0; y < 4; y++) for (let i = 0; i < 6 - y; i++) hollow(k, R, 0.045, 6.4, (i + y) % 3 ? mat.steel() : mat.polished(), [2.2 + i * gap + (y * gap) / 2, 0.16 + R + y * gap * 0.866, -0.6]); for (const z of [-2.4, 1.4]) { k.box(5, 0.16, 0.2, mat.wood(), [4, 0.08, z]); for (const x of [1.72, 6.4]) k.box(0.12, 1.4, 0.2, mat.structure(), [x, 0.7, z]) }
  // beams
  for (let y = 0; y < 3; y++) for (let i = 0; i < 4; i++) beam(k, 0.5, 0.42, 7, mat.steelDark(), [8.2 + i * 0.5, 0.1 + y * 0.52, -2]); k.box(2.4, 0.1, 0.2, mat.wood(), [8.95, 0.05, 0.6])
  // square billets
  for (let y = 0; y < 4; y++) for (let i = 0; i < 5; i++) k.box(0.3, 0.3, 3.4, y === 3 && i > 2 ? mat.polished() : mat.steelDark(), [-1.7 + i * 0.33, 0.24 + y * 0.33, 3.6 + (r() - 0.5) * 0.14]); for (const z of [2.6, 4.6]) k.box(2, 0.1, 0.12, mat.wood(), [-1.04, 0.05, z])
  // rebar bundles
  const bundle = (x: number, y: number, z: number, a: number) => k.at(x, y, z, () => { for (let i = 0; i < 37; i++) { const q = Math.sqrt(i / 37) * 0.23, t = i * 2.4, g = new THREE.CylinderGeometry(0.034, 0.034, 5 + r() * 0.2, 10); const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setY(j, uv.getY(j) * 16); g.rotateZ(Math.PI / 2); k.add(g, ribbed(), [(r() - 0.5) * 0.2, 0.27 + Math.sin(t) * q, Math.cos(t) * q]) } for (const s of [-1.7, 0, 1.7]) k.torus(0.275, 0.016, mat.copper(), [s, 0.27, 0], [0, Math.PI / 2, 0], 24) }, a)
  bundle(4.2, 0.06, 3.5, 0.06); bundle(4.2, 0.06, 4.15, -0.02); bundle(4.2, 0.5, 3.83, 0.03)
  // plate stack and overhead crane
  for (let i = 0; i < 9; i++) k.box(3.6, 0.045, 2, i % 3 ? mat.steel() : mat.polished(), [-9.2 + (r() - 0.5) * 0.06, 0.16 + i * 0.075, 2.4 + (r() - 0.5) * 0.06], [0, (r() - 0.5) * 0.02, 0]); for (const z of [1.7, 3.1]) k.box(3.6, 0.12, 0.12, mat.wood(), [-9.2, 0.06, z])
  k.box(38, 0.7, 0.5, mat.paintAmber(), [0, 7.4, -3.4]); k.box(1.6, 0.8, 1.2, mat.paintAmber(), [-3.9, 7.2, -3]); for (const x of [-4.1, -3.7]) k.bar([x, 7, -2.6], [x, 5.4, -2.4], 0.025, mat.dark(), 4); k.box(0.7, 0.35, 0.3, mat.paintAmber(), [-3.9, 5.3, -2.4]); k.torus(0.2, 0.05, mat.steel(), [-3.9, 4.95, -2.4], [0, 0, 0.6], 16, 4.6)
  scene.add(k.build(), lights([[-3.9, 6.7, -2.4], [-12, 7.6, -3], [12, 7.6, -3]].map((p) => ({ p: p as V3, s: 1.2 })), 1))
  const L = rig(scene, { size: 13, pos: [-6, 13, 9], keyI: 2.1, k: 0.42 }); freezeShadow(L.key)
  const a = new THREE.PointLight('#5f86ff', 80, 20); a.position.set(-9, 4, 5); const b = new THREE.PointLight('#9a5cff', 90, 20); b.position.set(9, 4, 5); scene.add(a, b)
  const cam = orbitCam(ctx, camera, { target: [-0.4, 1.6, 0], r: 17, az: -0.16, el: 0.15, narrow: 0.3, minAz: -0.6, maxAz: 0.7, shift: ctx.canvas.dataset.shift ? 0.16 : 0 })
  return { scene, camera, bloom: { strength: 0.24, radius: 0.5, threshold: 0.95 }, update(s) { a.position.x = -9 + Math.sin(s.t * 0.3) * 4; b.position.x = 9 + Math.cos(s.t * 0.26) * 4; cam(s) } }
}
export default steel
