import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { Kit, rig, lights, type V3 } from '../kit'
import { mat, rng } from '../materials'
import { orbitCam, studio, freezeShadow } from '../diorama'
import { hall, pallet, rack } from '../models/industry'
import { forklift } from '../models/transport'

/** Cast ingot: trapezoid bar with bevelled edges */
function ingot(L: number, w: number, h: number) {
  const s = new THREE.Shape(), a = w / 2, b = w * 0.34, c = 0.02
  s.moveTo(-a + c, 0); s.lineTo(a - c, 0); s.quadraticCurveTo(a, 0, a - 0.004, c); s.lineTo(b + 0.006, h - c); s.quadraticCurveTo(b, h, b - c, h); s.lineTo(-b + c, h); s.quadraticCurveTo(-b, h, -b - 0.006, h - c); s.lineTo(-a + 0.004, c); s.quadraticCurveTo(-a, 0, -a + c, 0)
  const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -L / 2)
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (1 - (p.getY(i) / h) * 0.07)); g.computeVertexNormals(); return g
}
function ingots(k: Kit, m: THREE.Material, layers: number, seed: number, top = 3) {
  const L = 1.5, w = 0.36, h = 0.24, r = rng(seed)
  for (let y = 0; y < layers; y++) for (let i = 0; i < (y === layers - 1 ? top : 4); i++) { const o = (i - 1.5) * (w + 0.022), j = (r() - 0.5) * 0.03; k.add(ingot(L, w, h), m, y % 2 ? [j, y * (h + 0.014), o] : [o, y * (h + 0.014), j], [0, (y % 2 ? Math.PI / 2 : 0) + (r() - 0.5) * 0.015, 0]) }
}
function wireCoil(k: Kit, m: THREE.Material, p: V3, R = 0.52, turns = 17, wire = 0.026) {
  const pts: THREE.Vector3[] = []; for (let l = 0; l < 3; l++) for (let i = 0; i <= turns * 22; i++) { const a = (i / 22) * 6.2832, f = i / (turns * 22), y = l % 2 ? 1 - f : f; pts.push(new THREE.Vector3(Math.cos(a) * (R - l * wire * 2.1), wire + y * turns * wire * 2, Math.sin(a) * (R - l * wire * 2.1))) }
  k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length, wire, 6), m, p)
}
/** Cathode sheets with hanging lugs, strapped in a stack */
function cathodes(k: Kit, n: number, seed: number) {
  const r = rng(seed); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 0.03, z = (r() - 0.5) * 0.03, y = 0.02 + i * 0.05; const g = new THREE.BoxGeometry(1.1, 0.036, 1.1, 10, 1, 10), p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setY(j, p.getY(j) + Math.sin(p.getX(j) * 9 + i) * Math.cos(p.getZ(j) * 8 + i * 2) * 0.004); g.computeVertexNormals(); k.add(g, mat.copper(), [x, y, z]); for (const s of [-0.3, 0.3]) k.box(0.12, 0.03, 0.16, mat.copper(), [x + s, y, z - 0.61]) }
  for (const s of [-0.32, 0.32]) { k.box(0.035, n * 0.05 + 0.03, 1.16, mat.steelDark(), [s, (n * 0.05) / 2, 0]) }
}

const nonferrous: StageFactory = (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera()
  studio(ctx, scene, { fog: [11, 36], floor: 50, glow: '#221a70' })
  const k = new Kit(); k.at(0, 0, -4, () => hall(k, 30, 7.4, 11, 6))
  // display table
  const T = 0.92; k.box(7.6, 0.1, 2.7, mat.structureDark(), [0, T - 0.05, 0]); k.box(7.62, 0.02, 0.03, mat.glowBlue(), [0, T - 0.09, 1.36]); for (const x of [-3.6, 0, 3.6]) for (const z of [-1.2, 1.2]) k.box(0.14, T - 0.1, 0.14, mat.structure(), [x, (T - 0.1) / 2, z]); k.box(7.3, 0.08, 0.1, mat.structure(), [0, 0.3, 1.2]); k.box(7.3, 0.08, 0.1, mat.structure(), [0, 0.3, -1.2])
  k.at(-2.35, T, 0.05, () => ingots(k, mat.alu(), 6, 3), 0.42)
  const P = mat.copper(); wireCoil(k, P, [0.25, T, 0.42]); wireCoil(k, P, [0.25, T + 0.92, 0.42], 0.52, 9); wireCoil(k, P, [-0.55, T, -0.72]); wireCoil(k, P, [0.75, T, -0.75], 0.52, 20)
  k.at(2.35, T, 0.1, () => cathodes(k, 15, 4), -0.35)
  k.at(3.42, T, 0.92, () => { for (let i = 0; i < 3; i++) k.add(ingot(0.55, 0.2, 0.13), mat.zinc(), [(i - 1) * 0.22, 0, 0]); for (let i = 0; i < 2; i++) k.add(ingot(0.55, 0.2, 0.13), mat.zinc(), [(i - 0.5) * 0.22, 0.14, 0]) }, -0.2)
  // warehouse behind
  for (const [x, z, m, s] of [[-7.4, -2.4, mat.alu(), 11], [-9.4, -2.2, mat.alu(), 12], [-5.4, -4.4, mat.zinc(), 13], [-7.6, -4.6, mat.alu(), 14], [1.8, -4.8, mat.alu(), 15]] as const) k.at(x, 0, z, () => { pallet(k, 1.6, 1.6); k.at(0, 0.145, 0, () => ingots(k, m, 5, s, 4)) }, 0.05)
  for (const [x, z] of [[7.6, -1.8], [9, -3], [-3.2, -5]]) k.at(x, 0, z, () => { pallet(k, 1.3, 1.3); k.at(0, 0.145, 0, () => cathodes(k, 18, 9)) }, 0.1)
  for (const x of [-9.2, 9.6]) k.at(x, 0, -8, () => rack(k, 6, 5.8, 4, (_, y, l) => { for (let i = 0; i < 3; i++) k.at(-2 + i * 2, y, 0, () => { pallet(k, 1.2, 1); if ((i + l) % 3) k.at(0, 0.145, 0, () => cathodes(k, 8, i)); else wireCoil(k, P, [0, 0.145, 0], 0.46, 10) }) }))
  k.at(5, 0, -4, () => forklift(k), 2.3)
  k.box(30, 0.5, 0.36, mat.paintAmber(), [0, 5.9, -4]); k.box(1.2, 0.6, 0.9, mat.paintAmber(), [2.4, 5.6, -3.8])
  scene.add(k.build(), lights([[4.4, 2.6, -3.3], [5, 2.6, -3], [2.4, 5.2, -3.6]].map((p) => ({ p: p as V3, s: 0.8 })), 1))
  const L = rig(scene, { size: 7.5, pos: [-3.5, 7.5, 5], keyI: 2.4, k: 0.4, key: '#fff2e2' }); L.key.target.position.set(0, 0.6, -1); scene.add(L.key.target); freezeShadow(L.key)
  const a = new THREE.PointLight('#6a8cff', 34, 12); a.position.set(-5, 3, 2.6); const b = new THREE.PointLight('#a066ff', 40, 12); b.position.set(5, 3, 2.4); const w = new THREE.PointLight('#ffb27a', 16, 9); w.position.set(0.6, 3.2, 2); scene.add(a, b, w)
  const cam = orbitCam(ctx, camera, { target: [0.15, 1.5, 0], r: 9, az: 0.06, el: 0.17, narrow: 0.42, minAz: -0.8, maxAz: 0.8, shift: ctx.canvas.dataset.shift ? 0.16 : 0 })
  return { scene, camera, bloom: { strength: 0.2, radius: 0.45, threshold: 1 }, update(s) { a.position.x = -5 + Math.sin(s.t * 0.4) * 2.5; b.position.x = 5 + Math.sin(s.t * 0.33) * 2.5; cam(s) } }
}
export default nonferrous
