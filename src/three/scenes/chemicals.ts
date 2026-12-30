import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { Kit, rig, lights, type V3 } from '../kit'
import { mat, once } from '../materials'
import { orbitCam, studio, freezeShadow } from '../diorama'
import { hall, ibc, drum, pallet, rack, column } from '../models/industry'

const liquid = (c: string, e = 0.22) => once('liq' + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.82, emissive: c, emissiveIntensity: e, clearcoat: 1 }))
function lathe(k: Kit, pts: [number, number][], m: THREE.Material, p: V3) { k.add(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40), m, p) }
const flask = (k: Kit, p: V3, s: number, c: string) => k.at(...p, () => { const q = (a: [number, number][]) => a.map(([x, y]) => [x * s, y * s] as [number, number]); lathe(k, q([[0, 0], [0.42, 0], [0.45, 0.04], [0.14, 0.72], [0.13, 1.02], [0.17, 1.05]]), mat.glass(), [0, 0, 0]); lathe(k, q([[0, 0.02], [0.41, 0.02], [0.42, 0.05], [0.28, 0.36], [0, 0.36]]), liquid(c, 0.5), [0, 0, 0]) })
const round = (k: Kit, p: V3, s: number, c: string) => k.at(...p, () => { const g = new THREE.SphereGeometry(0.4 * s, 36, 24); k.add(g, mat.glass(), [0, 0.42 * s, 0]); k.cyl(0.1 * s, 0.5 * s, mat.glass(), [0, 1.02 * s, 0], [0, 0, 0], 24); const l = new THREE.SphereGeometry(0.37 * s, 36, 18, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54); k.add(l, liquid(c, 0.5), [0, 0.42 * s, 0]); k.cyl(0.365 * s, 0.004, liquid(c, 0.5), [0, 0.465 * s, 0], [0, 0, 0], 36); k.torus(0.2 * s, 0.025 * s, mat.steel(), [0, 0.03 * s, 0]) })
const cylinder = (k: Kit, p: V3, h: number, c: string) => k.at(...p, () => { k.cyl(0.11, h, mat.glass(), [0, h / 2 + 0.03, 0], [0, 0, 0], 28); k.cyl(0.18, 0.03, mat.glass(), [0, 0.015, 0], [0, 0, 0], 28); k.cyl(0.1, h * 0.6, liquid(c, 0.5), [0, h * 0.3 + 0.03, 0], [0, 0, 0], 28); for (let i = 1; i < 9; i++) k.torus(0.112, 0.002, mat.glowSoft(), [0, (h * i) / 9, 0], undefined, 24, undefined, 3) })

const chemicals: StageFactory = (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera()
  studio(ctx, scene, { fog: [13, 42], floor: 50, glow: '#2c1a80' })
  const k = new Kit(); k.at(0, 0, -5, () => hall(k, 32, 9, 13, 6))
  const B = '#4f7bff', V = '#8a55ff', S = '#b8c6ff'
  k.at(-3.5, 0, 0.3, () => ibc(k, liquid(B)), 0.12); k.at(-2.15, 0, 0.2, () => ibc(k, liquid(V)), 0.05); k.at(-3.45, 1.2, 0.25, () => ibc(k, liquid(S, 0.12)), 0.1); k.at(-5, 0, 0.1, () => ibc(k, liquid(S, 0.12)), 0.16); k.at(-4.6, 0, -1.6, () => ibc(k, liquid(B))); k.at(-3.2, 0, -1.7, () => ibc(k, liquid(V)))
  k.at(5.2, 0, 0.4, () => { pallet(k, 1.3, 1.3); for (const x of [-0.31, 0.31]) for (const z of [-0.31, 0.31]) { drum(k, x * z > 0 ? mat.paintBlue() : mat.paintViolet(), [x, 0.145, z]); if (z < 0) drum(k, mat.paintBlue(), [x, 1.03, z]) } }, -0.25); k.at(6.8, 0, -0.5, () => { pallet(k, 1.3, 1.3); for (const x of [-0.31, 0.31]) for (const z of [-0.31, 0.31]) drum(k, mat.paintWhite(), [x, 0.145, z]) }, -0.15)
  // process vessels
  for (const [x, h, r2] of [[-1.2, 3.6, 0.95], [1.3, 4.2, 1.05], [3.9, 3.4, 0.9]]) k.at(x, 0, -4.4, () => { for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.78; k.bar([Math.cos(a) * r2 * 0.9, 0, Math.sin(a) * r2 * 0.9], [Math.cos(a) * r2 * 0.9, 1.5, Math.sin(a) * r2 * 0.9], 0.07, mat.steelDark()) } k.cyl(r2, h, mat.steel(), [0, 1.3 + h / 2, 0], [0, 0, 0], 44); k.dome(r2, 0.45, mat.steel(), [0, 1.3 + h, 0], 44); k.cyl(r2, 0.7, mat.steel(), [0, 0.95, 0], [Math.PI, 0, 0], 44, 0.25); for (const f of [0.15, 0.5, 0.85]) k.torus(r2 + 0.01, 0.035, mat.steelDark(), [0, 1.3 + h * f, 0], undefined, 48); k.torus(r2 + 0.015, 0.03, x > 0 && x < 3 ? mat.glowViolet() : mat.glowBlue(), [0, 1.3 + h * 0.68, 0], undefined, 48); k.cyl(0.26, 0.08, mat.steel(), [0, 1.3 + h * 0.3, r2], [Math.PI / 2, 0, 0], 28); k.cyl(0.18, 0.1, mat.glowSoft(), [0, 1.3 + h * 0.3, r2 + 0.01], [Math.PI / 2, 0, 0], 28); k.cyl(0.16, 0.5, mat.steel(), [0, 1.5 + h + r2 * 0.4, 0]); k.box(0.36, 0.5, 0.36, mat.paintBlue(), [0, 1.9 + h + r2 * 0.4, 0]) })
  k.pipe([[-1.2, 0.6, -4.4], [-1.2, 0.4, -3], [1.3, 0.4, -3], [1.3, 0.6, -4.4]], 0.09, mat.polished(), 0.25); k.pipe([[-0.6, 5.4, -4.4], [-0.6, 6.4, -4.4], [3.6, 6.4, -4.4], [3.6, 5.2, -4.4]], 0.1, mat.polished(), 0.3); k.pipe([[1.9, 5.9, -4.2], [1.9, 7, -4.2], [6.2, 7, -4.2], [6.2, 0.4, -4.2], [8, 0.4, -4.2]], 0.12, mat.paintViolet(), 0.3)
  for (const x of [-7.6, 9]) k.at(x, 0, -8.4, () => rack(k, 6, 6, 4, (_, y, l) => { for (let i = 0; i < 4; i++) k.at(-2.2 + i * 1.48, y, 0, () => ((i + l) % 2 ? ibc(k, liquid(i % 3 ? B : S, 0.12)) : (pallet(k), [-0.3, 0.3].forEach((dx) => drum(k, mat.paintBlue(), [dx, 0.145, 0]))))) }))
  k.at(-9.4, 0, -3.6, () => column(k, 0.6, 5, mat.polished(), 3))
  // laboratory bench in the foreground
  const T = 0.95, z = 2.4; k.box(4.6, 0.07, 1.1, mat.structureDark(), [1.5, T - 0.035, z]); k.box(4.62, 0.02, 0.02, mat.glowViolet(), [1.5, T - 0.07, z + 0.55]); for (const x of [-0.6, 3.6]) k.box(0.1, T, 0.9, mat.structure(), [x, T / 2, z])
  flask(k, [0.1, T, z + 0.1], 0.62, B); round(k, [0.85, T, z - 0.14], 0.72, V); flask(k, [1.55, T, z + 0.18], 0.46, S); cylinder(k, [2.05, T, z - 0.12], 0.82, B); cylinder(k, [2.4, T, z + 0.1], 0.62, V); round(k, [3.05, T, z], 0.55, S)
  k.box(1.2, 0.05, 0.16, mat.steel(), [3.1, T + 0.34, z - 0.36]); k.pipe([[0.85, T + 0.92, z - 0.14], [0.85, T + 1.12, z - 0.14], [2.05, T + 1.12, z - 0.14], [2.05, T + 0.86, z - 0.12]], 0.022, mat.glass(), 0.08)
  scene.add(k.build(), lights([[-6, 7, -3], [0, 7, -3], [6, 7, -3]].map((p) => ({ p: p as V3, s: 0.8, c: '#cfd8ff' })), 1))
  const L = rig(scene, { size: 9, pos: [-4, 9, 8], keyI: 2, k: 0.28 }); freezeShadow(L.key)
  const a = new THREE.PointLight('#4f7bff', 18, 14); a.position.set(-5, 3, 3); const b = new THREE.PointLight('#8a55ff', 20, 14); b.position.set(5, 3, 3); scene.add(a, b)
  const cam = orbitCam(ctx, camera, { target: [0.3, 1.75, -0.4], r: 11.5, az: 0.05, el: 0.12, narrow: 0.36, minAz: -0.6, maxAz: 0.6, shift: ctx.canvas.dataset.shift ? 0.16 : 0 })
  return { scene, camera, bloom: { strength: 0.24, radius: 0.5, threshold: 0.95 }, update(s) { a.position.x = -5 + Math.sin(s.t * 0.4) * 2; b.position.x = 5 + Math.cos(s.t * 0.35) * 2; cam(s) } }
}
export default chemicals
