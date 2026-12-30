import * as THREE from 'three'
import { Kit, instanced, lights, type V3 } from '../kit'
import { mat, container, facade, rng } from '../materials'

const BOX_COLORS = ['#2a4596', '#1b2b63', '#4a3691', '#6a55b4', '#31406f', '#8794b8', '#1d2650', '#bcc6de', '#9a5a48', '#4463b8', '#3d4a6b', '#23315c']

/** 40 ft containers, metres: 12.2 x 2.6 x 2.44 */
export function containerBlock(o: { bays: number; rows: number; tiers: number; seed?: number; gapX?: number; vary?: number; rowsAt?: (bay: number) => number; tiersAt?: (bay: number, row: number) => number }) {
  const r = rng(o.seed ?? 1), list: { p: V3; c: string }[] = []
  for (let b = 0; b < o.bays; b++) {
    const rows = o.rowsAt?.(b) ?? o.rows
    for (let k = 0; k < rows; k++) {
      const t = o.tiersAt?.(b, k) ?? Math.max(1, o.tiers - Math.floor(r() * (o.vary ?? 2)))
      for (let y = 0; y < t; y++) list.push({ p: [(b - (o.bays - 1) / 2) * (12.2 + (o.gapX ?? 1)), 1.3 + y * 2.62, (k - (rows - 1) / 2) * 2.5], c: BOX_COLORS[Math.floor(r() * BOX_COLORS.length)] })
    }
  }
  return instanced(new THREE.BoxGeometry(12.2, 2.58, 2.42), container(), list)
}

/** Container carrier, 210 m, bow towards +X, waterline at y = 0 */
export function ship() {
  const L = 210, B = 16.5, D = 19, draft = 6
  const half = (u: number, v: number) => {
    const bow = u > 0.74 ? Math.pow(Math.max(0, 1 - Math.pow((u - 0.74) / 0.26, 1.7 + v * 1.7)), 0.72 - v * 0.14) : 1
    const stern = u < 0.13 ? 0.78 + 0.22 * Math.sin((u / 0.13) * Math.PI / 2) - (1 - v) * 0.42 * (1 - u / 0.13) : 1
    return B * bow * stern * Math.pow(Math.min(1, 0.32 + v * 1.9), 0.55)
  }
  const pt = (u: number, v: number, side: number) => {
    const sheer = u > 0.8 ? Math.pow((u - 0.8) / 0.2, 2) * 5 : 0
    const rake = u > 0.86 ? ((u - 0.86) / 0.14) * (v * 13 - 3 + (v < 0.28 ? (0.28 - v) * 26 : 0)) : 0
    return new THREE.Vector3((u - 0.5) * L + rake, -draft + v * (D + sheer), side * half(u, v))
  }
  const strip = (v0: number, v1: number, nv: number, m: THREE.Material) => {
    const pos: number[] = [], idx: number[] = [], nu = 72
    for (const side of [-1, 1]) {
      const base = pos.length / 3
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = pt(i / nu, v0 + ((v1 - v0) * j) / nv, side); pos.push(p.x, p.y, p.z) }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1
        if (side > 0) idx.push(a, b, d, a, d, c); else idx.push(a, d, b, a, c, d)
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals()
    const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
  const g = new THREE.Group()
  const navy = new THREE.MeshStandardMaterial({ color: '#141f4e', metalness: 0.4, roughness: 0.36, side: THREE.DoubleSide }); navy.userData.own = true
  g.add(strip(0, 0.36, 5, mat.hullRed()), strip(0.36, 1, 9, navy))
  // glowing sheer line and deck
  const deck: number[] = [], di: number[] = []
  for (const side of [-1, 1]) {
    const c: THREE.Vector3[] = []; for (let i = 0; i <= 72; i++) c.push(pt(i / 72, 1.004, side * 1.004))
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 90, 0.16, 5), mat.glowWarm()))
    const w: THREE.Vector3[] = []; for (let i = 2; i <= 70; i++) w.push(pt(i / 72, 0.366, side * 1.01))
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w), 90, 0.09, 4), mat.glowBlue()))
  }
  for (let i = 0; i <= 72; i++) { const a = pt(i / 72, 0.985, -1), b = pt(i / 72, 0.985, 1); deck.push(a.x, a.y, a.z, b.x, b.y, b.z); if (i < 72) di.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(deck, 3)); dg.setIndex(di); dg.computeVertexNormals()
  const dm = new THREE.Mesh(dg, mat.rusty()); dm.receiveShadow = true; g.add(dm)

  const y0 = 13, k = new Kit()
  // hatch coamings, lashing bridges
  for (let b = 0; b < 13; b++) { const x = -88 + b * 13.2 + (b > 2 ? 14 : 0); if (x > 82) continue; k.box(12.4, 1.4, 27, mat.structureDark(), [x, y0 + 0.3, 0]); for (const z of [-14.4, 14.4]) { k.box(0.5, 8, 0.5, mat.structure(), [x + 6.6, y0 + 4, z]); k.box(0.5, 0.4, 29, mat.structure(), [x + 6.6, y0 + 8, 0]) } }
  // accommodation block
  const X = -45
  k.tower(9, 25, 25, facade(2), [X, y0, 0], 0, 1 / 12)
  k.box(11, 0.7, 34, mat.paintWhite(), [X + 0.5, y0 + 25.2, 0]); k.box(8, 3.4, 26, mat.paintWhite(), [X, y0 + 27.2, 0]); k.box(8.3, 1.4, 25, mat.glowWarm(), [X, y0 + 27.6, 0]); k.box(9, 0.6, 27, mat.paintWhite(), [X, y0 + 29.2, 0])
  for (const s of [-1, 1]) { k.bar([X, y0 + 18, s * 12.5], [X, y0 + 25, s * 16.8], 0.3, mat.paintWhite()); k.box(0.12, 1.1, 0.12, mat.glowWarm(), [X + 5.8, y0 + 26, s * 16.8]) }
  k.bar([X, y0 + 29, -3], [X, y0 + 40, 0], 0.25, mat.paintWhite()); k.bar([X, y0 + 29, 3], [X, y0 + 40, 0], 0.25, mat.paintWhite()); k.bar([X + 3, y0 + 29, 0], [X, y0 + 40, 0], 0.25, mat.paintWhite())
  k.box(0.4, 0.4, 9, mat.paintWhite(), [X, y0 + 36, 0]); k.box(0.5, 0.9, 5, mat.paintWhite(), [X + 1, y0 + 33.5, 0]); k.cyl(1.1, 2.2, mat.paintWhite(), [X - 2, y0 + 30.6, 8], [0, 0, 0], 16)
  // funnel
  k.box(9, 18, 9, mat.paintBlue(), [X - 13, y0 + 9, 0]); k.box(9.2, 2.6, 9.2, mat.glowViolet(), [X - 13, y0 + 14, 0]); for (const z of [-2, 0, 2]) k.cyl(0.7, 5, mat.dark(), [X - 13, y0 + 20, z])
  // foremast, windlass
  k.bar([95, 15, 0], [95, 31, 0], 0.45, mat.paintWhite()); k.box(0.3, 0.3, 6, mat.paintWhite(), [95, 27, 0]); k.box(5, 1.5, 8, mat.structure(), [98, 16, 0])
  g.add(k.build())

  const lh = [5, 5, 6, 7, 7, 7, 7, 7, 6, 6, 5, 4]
  let i = 0
  for (const x of [-88.5, -75.3, -29, -15.8, -2.6, 10.6, 23.8, 37, 50.2, 63.4, 76.6]) {
    const rows = x > 70 ? 9 : x > 60 ? 11 : 12, c = containerBlock({ bays: 1, rows, tiers: lh[i], vary: 2, seed: 20 + i }); c.position.set(x, y0 + 1, 0); g.add(c); i++
  }
  const pts: { p: V3; c?: string; s?: number }[] = []
  for (let n = 0; n < 30; n++) for (const s of [-1, 1]) { const p = pt(0.04 + n * 0.031, 1.03, s); pts.push({ p: [p.x, p.y, p.z], s: 1.6 }) }
  pts.push({ p: [X, y0 + 40.5, 0], s: 5, c: '#ffd9a0' }, { p: [95, 31, 0], s: 5, c: '#eaf0ff' }, { p: [X, y0 + 27, 17], s: 5, c: '#52ffb0' }, { p: [X, y0 + 27, -17], s: 5, c: '#ff5a4a' })
  g.add(lights(pts, 1))
  return g
}

/** Ship-to-shore gantry crane, metres, boom towards +Z (water) */
export function stsCrane(k: Kit, m: THREE.Material = mat.paintBlue()) {
  const H = 46, zs = [-9, 9]
  for (const x of [-9, 9]) {
    k.box(1.6, H, 1.8, m, [x, H / 2, 9]); k.box(1.6, H, 1.8, m, [x, H / 2, -9])
    k.box(1.4, 1.8, 18, m, [x, 14, 0]); k.box(1.4, 1.8, 18, m, [x, H - 1, 0]); k.bar([x, 15, 9], [x, H - 2, -9], 0.45, m)
    for (const z of zs) { k.box(5, 1.6, 1.6, mat.structureDark(), [x, 0.9, z]) }
    k.bar([x, H, 9], [x * 0.35, H + 24, 6], 0.6, m); k.bar([x, H, -9], [x * 0.35, H + 24, 6], 0.4, m)
  }
  k.box(18, 2, 1.6, m, [0, 14, 9]); k.box(18, 2, 1.6, m, [0, 14, -9]); k.box(18, 2, 1.6, m, [0, H - 1, 9]); k.box(18, 2, 1.6, m, [0, H - 1, -9])
  for (const x of [-2.4, 2.4]) { k.box(1, 2.4, 88, m, [x, H + 1, 22]); k.bar([x, H + 24, 6], [x, H + 2, 36], 0.24, m); k.bar([x, H + 24, 6], [x, H + 2, 62], 0.24, m); k.bar([x, H + 24, 6], [x, H + 2, -20], 0.24, m) }
  for (let z = -18; z < 66; z += 7) k.box(5, 0.5, 0.5, m, [0, H + 1, z])
  k.box(7, 5, 11, mat.paintWhite(), [0, H + 5, -13]); k.box(3, 2.6, 3, mat.paintWhite(), [0, H - 2.4, 26]); k.box(3.05, 1, 3.05, mat.glowWarm(), [0, H - 2.4, 26])
  k.box(5, 1.4, 7, mat.structureDark(), [0, H - 0.6, 32])
  for (const x of [-1.6, 1.6]) for (const z of [30.5, 33.5]) k.bar([x, H - 1, z], [x, 27, z], 0.07, mat.structureDark(), 4)
  k.box(12.4, 0.8, 2.4, mat.paintAmber(), [0, 26.6, 32]); k.box(12.2, 2.6, 2.44, mat.paintViolet(), [0, 24.8, 32])
}
export const craneLights = (x: number, z: number): { p: V3; c?: string; s?: number }[] => [
  { p: [x, 71, z + 6], c: '#ff5a4a', s: 7 }, { p: [x, 47, z + 66], c: '#ff5a4a', s: 6 }, ...[-16, 0, 14, 28, 42, 56].map((d) => ({ p: [x, 45.5, z + d] as V3, c: '#ffd7a0', s: 5 })), { p: [x - 9, 44, z + 9], s: 6 }, { p: [x + 9, 44, z + 9], s: 6 },
]

const bogie = (k: Kit, x: number) => { k.box(3.4, 0.5, 2, mat.structureDark(), [x, 0.75, 0]); for (const dx of [-0.95, 0.95]) for (const z of [-0.75, 0.75]) k.cyl(0.46, 0.14, mat.steelDark(), [x + dx, 0.48, z], [Math.PI / 2, 0, 0], 18) }

/** Rail wagons, metres, running along X */
export function tankCar(k: Kit, body: THREE.Material = mat.paintWhite(), band: THREE.Material = mat.paintBlue()) {
  bogie(k, -4.2); bogie(k, 4.2)
  k.box(12.4, 0.35, 0.8, mat.structureDark(), [0, 1.25, 0]); k.box(0.5, 0.5, 2.6, mat.structureDark(), [-6.1, 1.25, 0]); k.box(0.5, 0.5, 2.6, mat.structureDark(), [6.1, 1.25, 0])
  k.cyl(1.5, 10.4, body, [0, 2.95, 0], [0, 0, Math.PI / 2], 36)
  for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1.5, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.32, 1); k.add(g, body, [s * 5.2, 2.95, 0], [0, 0, -s * Math.PI / 2]) }
  for (const x of [-3.4, 0, 3.4]) k.cyl(1.515, x ? 0.12 : 1, x ? mat.steelDark() : band, [x, 2.95, 0], [0, 0, Math.PI / 2], 36)
  k.cyl(0.42, 0.5, mat.steel(), [0, 4.6, 0]); k.box(4.4, 0.08, 1.4, mat.steelDark(), [0, 4.52, 0])
  for (const z of [-0.7, 0.7]) { k.bar([-2.2, 5.3, z], [2.2, 5.3, z], 0.03, mat.steel(), 4); for (const x of [-2.2, -0.8, 0.8, 2.2]) k.bar([x, 4.5, z], [x, 5.3, z], 0.03, mat.steel(), 4) }
  for (const x of [-0.25, 0.25]) k.bar([x + 1.5, 1.3, 1.62], [x + 1.5, 4.55, 1], 0.03, mat.steel(), 4); for (let y = 0; y < 8; y++) k.box(0.5, 0.04, 0.04, mat.steel(), [1.5, 1.6 + y * 0.38, 1.6 - (y > 4 ? (y - 4) * 0.14 : 0)])
}
export function flatCar(k: Kit) { bogie(k, -4.6); bogie(k, 4.6); k.box(13.4, 0.4, 2.7, mat.structure(), [0, 1.3, 0]); k.box(13.4, 0.1, 0.1, mat.glowBlue(), [0, 1.3, 1.38]); k.box(13.4, 0.1, 0.1, mat.glowBlue(), [0, 1.3, -1.38]) }
export function locomotive(k: Kit) {
  bogie(k, -5); bogie(k, 5)
  k.box(17, 0.6, 2.9, mat.structureDark(), [0, 1.3, 0]); k.box(11, 2.6, 2.3, mat.paintBlue(), [-2.4, 2.9, 0]); k.box(11.02, 0.25, 2.34, mat.glowSoft(), [-2.4, 2.2, 0])
  k.box(3, 3.2, 2.9, mat.paintBlue(), [5, 3.2, 0]); k.box(3.04, 0.9, 2.94, mat.dark(), [5, 4, 0]); k.box(2, 1.6, 2.5, mat.paintViolet(), [7.3, 2.4, 0]); for (let i = 0; i < 4; i++) k.cyl(0.55, 0.2, mat.steelDark(), [-6 + i * 1.7, 4.25, 0])
  for (const z of [-0.8, 0.8]) k.cyl(0.16, 0.08, mat.glowWhite(), [8.34, 2.6, z], [0, 0, Math.PI / 2])
}
export function rails(k: Kit, len: number) {
  for (const z of [-0.75, 0.75]) { k.box(len, 0.14, 0.09, mat.polished(), [0, -0.02, z]); k.box(len, 0.03, 0.22, mat.steelDark(), [0, -0.12, z]) }
  for (let x = -len / 2; x < len / 2; x += 0.75) k.box(0.28, 0.14, 2.5, mat.concrete(), [x, -0.18, 0])
}

export function forklift(k: Kit) {
  const b = mat.paintBlue()
  k.box(2.1, 0.75, 1.2, b, [-0.1, 0.85, 0]); k.box(0.6, 0.95, 1.16, b, [-1.1, 0.98, 0]); k.box(0.2, 0.6, 1, mat.structureDark(), [-1.42, 0.9, 0]); k.box(0.75, 0.5, 0.9, mat.rubber(), [-0.35, 1.45, 0]); k.box(0.2, 0.7, 0.8, mat.rubber(), [-0.75, 1.75, 0])
  for (const [x, r] of [[0.75, 0.42], [-0.95, 0.34]] as const) for (const z of [-0.6, 0.6]) { k.cyl(r, 0.28, mat.rubber(), [x, r, z], [Math.PI / 2, 0, 0], 28); k.cyl(r * 0.5, 0.3, mat.paintWhite(), [x, r, z], [Math.PI / 2, 0, 0], 16) }
  for (const z of [-0.52, 0.52]) { k.bar([0.55, 1.2, z], [0.3, 2.75, z], 0.045, mat.structureDark()); k.bar([-1.05, 1.2, z], [-0.85, 2.75, z], 0.045, mat.structureDark()); k.bar([0.3, 2.75, z], [-0.85, 2.75, z], 0.045, mat.structureDark()); k.box(0.1, 3, 0.12, mat.structureDark(), [1.28, 1.6, z * 0.7]) }
  k.box(1.25, 0.06, 1.1, b, [-0.28, 2.78, 0]); k.box(0.1, 0.1, 0.9, mat.structureDark(), [1.28, 3.05, 0]); k.box(0.08, 0.7, 1.1, mat.structureDark(), [1.38, 0.55, 0])
  for (const z of [-0.3, 0.3]) k.box(1.25, 0.06, 0.14, mat.steelDark(), [2, 0.2, z])
  for (const z of [-0.42, 0.42]) k.cyl(0.09, 0.08, mat.glowWarm(), [0.52, 2.55, z], [0, 0, Math.PI / 2]); k.cyl(0.08, 0.14, mat.glowWarm(), [-0.6, 2.88, 0]); k.bar([0.45, 1.3, 0], [0.2, 1.75, 0], 0.03, mat.dark()); k.torus(0.18, 0.025, mat.dark(), [0.2, 1.77, 0], [Math.PI / 2, 0.5, 0], 20)
}

export function truck(k: Kit, box: THREE.Material = mat.paintViolet()) {
  k.box(2.2, 2.5, 2.4, mat.paintBlue(), [5.6, 1.95, 0]); k.box(0.1, 0.9, 2.1, mat.dark(), [6.72, 2.5, 0]); k.box(0.12, 0.1, 2.2, mat.glowSoft(), [6.74, 1.9, 0]); k.box(13, 0.3, 1, mat.structureDark(), [-1, 0.95, 0])
  k.box(11, 2.6, 2.44, box, [-2, 2.45, 0])
  for (const x of [5.8, 3.4, -4.4, -5.6, -6.8]) for (const z of [-1.05, 1.05]) k.cyl(0.5, 0.32, mat.rubber(), [x, 0.5, z], [Math.PI / 2, 0, 0], 22)
  for (const z of [-0.85, 0.85]) k.cyl(0.14, 0.1, mat.glowWhite(), [6.75, 1.15, z], [0, 0, Math.PI / 2])
}

export function haulTruck(k: Kit) {
  const y = mat.paintAmber()
  for (const x of [-2.6, 2.4]) for (const z of [-1.9, 1.9]) { k.cyl(1.25, 1, mat.rubber(), [x, 1.25, z], [Math.PI / 2, 0, 0], 32); k.cyl(0.65, 1.04, y, [x, 1.25, z], [Math.PI / 2, 0, 0], 20); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; k.box(0.18, 0.12, 1, mat.rubber(), [x + Math.cos(a) * 1.28, 1.25 + Math.sin(a) * 1.28, z], [0, 0, a + Math.PI / 2]) } }
  k.box(7.6, 0.8, 1.8, y, [0, 1.8, 0]); k.box(2.2, 1.4, 4.2, y, [3.5, 2.6, 0]); k.box(0.12, 1.2, 1.9, mat.dark(), [4.62, 2.4, 0]); k.box(1.5, 1.5, 1.5, y, [2.9, 4.1, 1.2]); k.box(1.54, 0.7, 1.54, mat.dark(), [2.9, 4.3, 1.2])
  const s = new THREE.Shape(); s.moveTo(-4.4, 3.4); s.lineTo(-3.2, 2.6); s.lineTo(2, 3); s.lineTo(2.3, 4.9); s.lineTo(4.4, 5.2); s.lineTo(4.4, 5.45); s.lineTo(1.9, 5.3); s.lineTo(-4.6, 4.8); s.closePath()
  k.add(new THREE.ExtrudeGeometry(s, { depth: 4.2, bevelEnabled: false }), y, [0, 0, -2.1])
  for (let x = -3.4; x < 2; x += 1.1) for (const z of [-2.18, 2.18]) k.box(0.2, 1.9, 0.18, y, [x, 3.95, z])
  for (const z of [-1.3, 1.3]) k.box(0.1, 0.24, 0.4, mat.glowWarm(), [4.64, 1.7, z])
}

export function excavator(k: Kit) {
  const y = mat.paintAmber()
  for (const z of [-1.4, 1.4]) { k.box(4.4, 0.9, 0.7, mat.rubber(), [0, 0.6, z]); for (const x of [-2.2, 2.2]) k.cyl(0.45, 0.7, mat.rubber(), [x, 0.6, z], [Math.PI / 2, 0, 0], 18); for (let x = -1.6; x <= 1.6; x += 0.8) k.cyl(0.22, 0.76, mat.steelDark(), [x, 0.42, z], [Math.PI / 2, 0, 0], 12) }
  k.cyl(1.1, 0.5, mat.dark(), [0, 1.2, 0]); k.box(4, 1.5, 2.8, y, [-0.6, 2.2, 0]); k.box(1.5, 1.8, 1.1, y, [1, 3, 0.85]); k.box(1.54, 1, 1.14, mat.dark(), [1.02, 3.2, 0.85])
  k.bar([1, 2.4, -0.3], [4.2, 6.2, -0.3], 0.34, y, 4); k.bar([4.2, 6.2, -0.3], [7.4, 3.6, -0.3], 0.26, y, 4); k.bar([1.2, 3.4, -0.3], [3.2, 5.4, -0.3], 0.1, mat.polished()); k.bar([3.6, 6.7, -0.3], [5.4, 6, -0.3], 0.09, mat.polished())
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-1.5, -0.2, -1.3, -1.5); s.lineTo(0.1, -1.2); s.closePath(); k.add(new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }), mat.steelDark(), [7.6, 3.6, -1.1])
  k.box(0.08, 0.2, 0.3, mat.glowWarm(), [1.8, 4, 0.85])
}
