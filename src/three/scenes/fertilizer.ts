import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { Kit, instanced, rig, lights, type V3 } from '../kit'
import { mat, rng, normalTex, once, canvasTex } from '../materials'
import { orbitCam, studio, freezeShadow } from '../diorama'
import { hall, pallet, rack } from '../models/industry'
import { forklift } from '../models/transport'

const fabric = (c: string) => once('fabric' + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, metalness: 0, normalMap: normalTex('weave', 64, 64, (x, y) => Math.abs(Math.sin(x * 100.53)) * 0.5 + Math.abs(Math.sin(y * 100.53)) * 0.5, 0.35) }))
/** Bulging big-bag: a rounded box deformed by its own load */
export function bagGeometry(seed: number, open = false) {
  const g = new THREE.BoxGeometry(1, 1.06, 1, 22, 18, 22), p = g.attributes.position, r = rng(seed), f = r() * 6
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 2, z = p.getZ(i) * 2; const y = p.getY(i) / 0.53
    const n = Math.pow(Math.pow(Math.abs(x), 5) + Math.pow(Math.abs(z), 5), 0.2), m = Math.max(Math.abs(x), Math.abs(z)) || 1
    const k = n > 0 ? m / n : 1; x *= k; z *= k
    const b = 0.5 * (1 + 0.1 * Math.cos(y * 1.45) - 0.05 * Math.pow(Math.abs(y), 6)) + 0.012 * Math.sin(x * 9 + f) * Math.cos(y * 7 + f) + 0.008 * Math.sin(z * 13 + y * 5)
    let Y = y * 0.53; if (y > 0.98) Y += open ? -0.07 * (1 - Math.max(Math.abs(x), Math.abs(z))) : 0.07 * (1 - x * x) * (1 - z * z)
    p.setXYZ(i, x * b, Y, z * b)
  }
  g.computeVertexNormals(); return g
}
const label = () => canvasTex('bagLabel', 256, 256, (c) => { c.fillStyle = '#e8edfb'; c.fillRect(0, 0, 256, 256); const g = c.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, '#315bff'); g.addColorStop(1, '#7438f5'); c.strokeStyle = g; c.lineWidth = 16; c.beginPath(); c.arc(128, 112, 58, 0, 7); c.stroke(); c.beginPath(); c.moveTo(128, 60); c.bezierCurveTo(60, 110, 90, 160, 128, 164); c.bezierCurveTo(166, 160, 196, 110, 128, 60); c.fillStyle = g; c.fill(); c.fillStyle = '#26325c'; c.fillRect(60, 200, 136, 10); c.fillRect(84, 220, 88, 8) })

const fertilizer: StageFactory = (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(), r = rng(5)
  studio(ctx, scene, { fog: [16, 52], floor: 60, glow: '#2a1a7a' })
  const k = new Kit()
  k.at(0, 0, -3, () => hall(k, 34, 9, 14, 7))
  const bag = (x: number, y: number, z: number, s: number, rot = 0, open = false) => {
    k.at(x, y, z, () => { pallet(k); k.at(0, 0.145, 0, () => {
      k.add(bagGeometry(s, open), fabric(s % 3 === 0 ? '#c9d2ee' : '#e6eaf6'), [0, 0.53, 0])
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.bar([sx * 0.47, 0.12, sz * 0.47], [sx * 0.47, 1.04, sz * 0.47], 0.02, mat.paintBlue(), 5); const c = new THREE.CatmullRomCurve3([new THREE.Vector3(sx * 0.47, 1.0, sz * 0.3), new THREE.Vector3(sx * 0.4, 1.3, sz * 0.36), new THREE.Vector3(sx * 0.3, 1.02, sz * 0.47)]); k.add(new THREE.TubeGeometry(c, 14, 0.022, 5), mat.paintBlue()) }
      const lm = once('bagLabelM', () => new THREE.MeshStandardMaterial({ map: label(), roughness: 0.7 })); k.add(new THREE.PlaneGeometry(0.46, 0.46), lm, [0, 0.56, 0.565])
    }) }, rot)
  }
  let n = 1
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { bag(-6.4 + i * 1.32, 0, -1.4 - j * 1.4, n++, (r() - 0.5) * 0.08); if (i < 4) bag(-5.8 + i * 1.32, 1.24, -1.4 - j * 1.4, n++, (r() - 0.5) * 0.1); if (i < 2) bag(-5.2 + i * 1.32, 2.48, -2.2 - j, n++, 0) }
  bag(-2.5, 0, 0.9, 31, 0.2, true); bag(-4.2, 0, 1, 32, -0.12); bag(-0.9, 0, 1.6, 33, -0.3, true)
  for (const x of [-10, 10.5]) k.at(x, 0, -8.6, () => rack(k, 6.4, 7, 4, (_, y) => { for (let i = 0; i < 4; i++) k.at(-2.4 + i * 1.6, y, 0, () => { pallet(k); k.add(bagGeometry(60 + i), fabric('#e6eaf6'), [0, 0.68, 0]) }) }))
  // loading conveyor above the heap
  k.at(8.4, 0.9, -2.4, () => { const a = 0.52; const L = 7.4; const c = Math.cos(a), s = Math.sin(a); for (const z of [-0.45, 0.45]) { k.bar([2, 0, z], [2 - L * c, L * s, z], 0.08, mat.paintBlue(), 4); k.bar([2, -0.3, z], [2 - L * c, L * s - 0.3, z], 0.06, mat.paintBlue(), 4); for (let i = 0; i < 9; i++) { const f = i / 9, g = (i + 1) / 9; k.bar([2 - L * c * f, L * s * f, z], [2 - L * c * g, L * s * g - 0.3, z], 0.03, mat.paintBlue(), 4) } } k.box(L, 0.04, 0.78, mat.rubber(), [2 - (L * c) / 2, (L * s) / 2 + 0.1, 0], [0, 0, -a]); for (let i = 0; i <= 10; i++) k.cyl(0.07, 0.8, mat.steel(), [2 - (L * c * i) / 10, (L * s * i) / 10 + 0.02, 0], [Math.PI / 2, 0, 0], 12); for (const z of [-0.5, 0.5]) { k.bar([-2.6, 2.5, z], [-1.4, -0.9, z], 0.06, mat.structure()); k.bar([-2.6, 2.5, z], [-3.4, -0.9, z], 0.06, mat.structure()); k.cyl(0.24, 0.14, mat.rubber(), [-1.4, -0.66, z], [Math.PI / 2, 0, 0], 18); k.cyl(0.24, 0.14, mat.rubber(), [-3.4, -0.66, z], [Math.PI / 2, 0, 0], 18) } k.box(1.7, 1, 1.4, mat.paintViolet(), [2.5, 0.2, 0]) })
  k.at(-8.6, 0, 1.6, () => forklift(k), 0.35)
  scene.add(k.build())
  // the heap: thousands of granules
  const H = 1.9, Rb = 2.7, hx = 3.8, hz = -2.4, count = [1800, 4500, 9000][ctx.tier], list: { p: V3; s: number; r: V3; c: string }[] = [], cs = ['#eef1fb', '#dfe5f8', '#c6cff0', '#f6f4ff', '#b9b4f0']
  for (let i = 0; i < count; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 1.16, h = Math.max(0, H * (1 - d) - 0.12 * Math.sin(a * 5 + d * 9)); list.push({ p: [hx + Math.cos(a) * d * Rb, h + 0.03, hz + Math.sin(a) * d * Rb], s: 0.7 + r() * 0.6, r: [r() * 3, r() * 3, 0], c: cs[Math.floor(r() * 5)] }) }
  for (const [x, z, s] of [[-2.5, 0.9, 0.2], [-0.9, 1.6, -0.3]]) for (let i = 0; i < count * 0.09; i++) { const u = r() * 0.8 - 0.4, v = r() * 0.8 - 0.4; list.push({ p: [x + u * Math.cos(s) + v * Math.sin(s), 1.17 + r() * 0.03 + 0.1 * (1 - (u * u + v * v) * 4), z - u * Math.sin(s) + v * Math.cos(s)], s: 0.62 + r() * 0.4, r: [r(), r(), 0], c: cs[Math.floor(r() * 5)] }) }
  const gm = once('granule', () => new THREE.MeshPhysicalMaterial({ roughness: 0.42, metalness: 0, clearcoat: 0.4, clearcoatRoughness: 0.4 }))
  scene.add(instanced(new THREE.IcosahedronGeometry(0.052, 1), gm, list))
  const cone = new THREE.Mesh(new THREE.ConeGeometry(Rb * 1.02, H, 40), fabric('#aab3da')); cone.position.set(hx, H / 2 - 0.05, hz); scene.add(cone)
  const N = 260, fall = instanced(new THREE.IcosahedronGeometry(0.045, 0), gm, Array.from({ length: N }, () => ({ p: [0, 0, 0] as V3 })), false); fall.frustumCulled = false; scene.add(fall)
  const seeds = Array.from({ length: N }, () => [r(), r() - 0.5, r() - 0.5, r()]), M = new THREE.Matrix4()
  const L = rig(scene, { size: 11, pos: [-5, 11, 9], keyI: 2.3, k: 0.32 })
  const p1 = new THREE.PointLight('#7a5cff', 60, 16); p1.position.set(9, 4, 0); const p2 = new THREE.PointLight('#4a78ff', 60, 16); p2.position.set(-9, 4, 1); scene.add(p1, p2)
  scene.add(lights([[-7.9, 2.6, 2], [-7.9, 2.6, 1]].map((p) => ({ p: p as V3, s: 0.5 })), 1))
  scene.environmentIntensity = 0.7; freezeShadow(L.key)
  const cam = orbitCam(ctx, camera, { target: [0.1, 1.75, -0.8], r: 15, az: 0.12, el: 0.16, narrow: 0.35, minAz: -0.7, maxAz: 0.6, shift: ctx.canvas.dataset.shift ? 0.16 : 0 })
  return { scene, camera, bloom: { strength: 0.22, radius: 0.5, threshold: 0.95 }, update(s) {
    seeds.forEach(([a, b, c, d], i) => { const f = (s.t * 0.42 + a) % 1; if (f < 0.55) { const u = f / 0.55; M.setPosition(9.6 - u * 5.9, 1.05 + u * 3.45, hz + b * 0.5) } else { const u = (f - 0.55) / 0.45; M.setPosition(3.7 + c * 0.24 - u * 0.12, 4.5 - u * u * 2.6, hz + b * 0.3 + d * 0.02) } fall.setMatrixAt(i, M) }); fall.instanceMatrix.needsUpdate = true
    cam(s) } }
}
export default fertilizer
