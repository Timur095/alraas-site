import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { Kit, lights, rig, type V3 } from '../kit'
import { mat, rng } from '../materials'
import { orbitCam, studio, freezeShadow } from '../diorama'
import { tank, column, pipeRack, flare } from '../models/industry'
import { tankCar, rails, locomotive } from '../models/transport'
import { water } from '../water'

const oil: StageFactory = (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(), r = rng(12)
  studio(ctx, scene, { fog: [70, 190], glow: '#3a2280' })
  const k = new Kit()
  k.box(150, 1, 88, mat.structureDark(), [0, -0.5, -23])
  k.at(-14, 0, 2, () => tank(k, 6.4, 8)); k.at(-27, 0, -8, () => tank(k, 6.2, 8.5, mat.glowViolet())); k.at(-11, 0, -14, () => tank(k, 5, 7)); k.at(-24, 0, -25, () => tank(k, 5, 7))
  const cols: [number, number, number, number][] = [[8, -14, 1.7, 27], [14, -17, 1.3, 21], [19, -12, 1.9, 17], [25, -18, 1.2, 25], [31, -13, 1.6, 19], [4, -23, 1.2, 19], [37, -20, 1.3, 23]]
  cols.forEach(([x, z, a, h], i) => k.at(x, 0, z, () => column(k, a, h, i % 3 === 1 ? mat.paintWhite() : mat.steel(), 5), i * 1.1))
  k.at(20, 0, -4.5, () => pipeRack(k, 44)); k.at(20, 0, -26, () => pipeRack(k, 40, { h: 8, w: 3 }))
  for (const x of [6, 13]) { k.box(5, 6, 5, mat.structure(), [x, 4, -34]); k.cyl(0.8, 12, mat.steelDark(), [x, 13, -34]) }
  for (let i = 0; i < 3; i++) { k.cyl(1.2, 6, i % 2 ? mat.paintWhite() : mat.steel(), [12 + i * 9, 2.2, 1.6], [0, 0, Math.PI / 2], 28); for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1.2, 20, 14); g.scale(0.4, 1, 1); k.add(g, mat.steel(), [12 + i * 9 + s * 3, 2.2, 1.6]); k.box(0.4, 1.4, 1.8, mat.concrete(), [12 + i * 9 + s * 1.8, 0.7, 1.6]) } k.pipe([[12 + i * 9, 3.3, 1.6], [12 + i * 9, 5.6, 1.6], [12 + i * 9, 5.6, -3.4]], 0.16, mat.polished(), 0.5) }
  for (const [x, z] of [[-3, -30], [-9, -34]] as const) { k.add(new THREE.SphereGeometry(3.2, 36, 24), mat.paintWhite(), [x, 5, z]); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; k.bar([x + Math.cos(a) * 3, 0, z + Math.sin(a) * 3], [x + Math.cos(a) * 3, 5, z + Math.sin(a) * 3], 0.14, mat.steel()) } k.torus(3.22, 0.06, mat.glowViolet(), [x, 5, z]) }
  k.pipe([[-7.4, 1, 3], [-3.5, 1, 3], [-3.5, 1, -4.5], [0, 1, -4.5]], 0.34, mat.polished(), 1); k.pipe([[-7.4, 1.8, 4], [-2.4, 1.8, 4], [-2.4, 1.8, -3.6], [0, 1.8, -3.6]], 0.26, mat.paintViolet(), 1); k.pipe([[-24, 0.8, -1.6], [-24, 0.8, 9.6], [2, 0.8, 9.6], [2, 0.8, -2]], 0.3, mat.steel(), 1.2)
  k.at(44, 0, -30, () => flare(k, 30)); k.at(0, 0.4, 14.5, () => rails(k, 130)); k.box(130, 0.25, 0.3, mat.glowBlue(), [0, 0.02, 20.9])
  // loading gantry above the tracks
  for (let x = -18; x <= 24; x += 7) { for (const z of [11.6, 17.4]) k.box(0.25, 6.6, 0.25, mat.structure(), [x, 3.3, z]); k.box(0.25, 0.25, 6, mat.structure(), [x, 6.6, 14.5]); k.pipe([[x, 6.4, 12.4], [x, 6.4, 14.5], [x, 5, 14.5]], 0.09, mat.polished(), 0.3) }
  k.box(42, 0.12, 1, mat.steelDark(), [3, 6.75, 12.3]); k.cyl(0.22, 42, mat.copper(), [3, 6.95, 12.4], [0, 0, Math.PI / 2])
  scene.add(k.build())
  const tk = new Kit(); tk.at(9.4 * 2.6, 0, 0, () => locomotive(tk)); for (let i = 0; i < 9; i++) tk.at(9.2 - i * 13.4, 0, 0, () => tankCar(tk, i % 2 ? mat.paintWhite() : mat.polished(), i % 2 ? mat.paintBlue() : mat.paintViolet()))
  const train = tk.build(); train.position.set(0, 0.4, 14.5); scene.add(train)

  const pts: { p: V3; c?: string; s?: number }[] = []
  cols.forEach(([x, z, a, h]) => { for (let i = 0; i < 26; i++) { const t = r() * 6.28; pts.push({ p: [x + Math.cos(t) * (a + 0.9), 1 + r() * h, z + Math.sin(t) * (a + 0.9)], c: r() < 0.8 ? '#ffc98a' : '#a9b8ff', s: 0.6 + r() * 0.8 }) } pts.push({ p: [x, h + 3, z], c: '#ff5a4a', s: 1.6 }) })
  for (let i = 0; i < 130; i++) pts.push({ p: [r() * 90 - 40, 0.6 + r() * 6, -r() * 34 - 3], c: r() < 0.7 ? '#ffbe78' : '#8aa4ff', s: 0.5 + r() })
  for (let i = 0; i < 340; i++) pts.push({ p: [r() * 260 - 130, 0.2 + Math.pow(r(), 5) * 9, -70 - r() * 30], c: r() < 0.7 ? '#ffca90' : '#8aa4ff', s: 0.5 + r() * 0.9 })
  scene.add(lights(pts, 1.1))
  const flame = lights([{ p: [44, 32.6, -30], c: '#ffab5a', s: 9 }, { p: [44.4, 34, -30], c: '#ff7a4a', s: 6 }], 1.2); scene.add(flame)
  const sea = water({ size: 420, ripple: 0.5, tier: Math.min(ctx.tier, 1) as 0 | 1, fade: 70, grid: 12, lanes: 0.5 }); sea.mesh.position.y = -1.2; scene.add(sea.mesh)
  const L = rig(scene, { size: 40, pos: [-26, 34, 30], keyI: 1.1, key: '#cdd8ff', k: 0.3 })
  for (const [x, y, z, i] of [[21, 7, -9, 190], [-18, 3, -2, 70], [6, 5, 9, 90]]) { const p = new THREE.PointLight('#ffae66', i, 46, 1.7); p.position.set(x, y, z); scene.add(p) }
  scene.environmentIntensity = 0.6
  freezeShadow(L.key)
  const cam = orbitCam(ctx, camera, { target: [4, 9.5, -6], r: 74, az: -0.34, el: 0.17, narrow: 0.35, minAz: -0.7, maxAz: 0.9, shift: ctx.canvas.dataset.shift ? 0.16 : 0 })
  return { scene, camera, bloom: { strength: 0.24, radius: 0.5, threshold: 1 }, update(s) { sea.tick(s.t); train.position.x = ((s.t * 1.6 + 40) % 190) - 60; flame.scale.setScalar(1); (flame.material as THREE.ShaderMaterial).uniforms.uO.value = 0.8 + Math.sin(s.t * 11) * 0.12 + Math.sin(s.t * 5.3) * 0.1; cam(s) } }
}
export default oil
