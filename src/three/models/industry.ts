import * as THREE from 'three'
import { Kit, type V3 } from '../kit'
import { mat } from '../materials'

const railing = (k: Kit, r: number, y: number, m: THREE.Material, n = 28, h = 1.1) => { k.torus(r, 0.035, m, [0, y + h, 0], undefined, 40, undefined, 4); k.torus(r, 0.025, m, [0, y + h * 0.55, 0], undefined, 40, undefined, 4); for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; k.bar([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * r, y + h, Math.sin(a) * r], 0.025, m, 4) } }

/** Storage tank with roof trusses, handrail and a spiral stair */
export function tank(k: Kit, r: number, h: number, band: THREE.Material = mat.glowBlue()) {
  k.cyl(r, h, mat.paintWhite(), [0, h / 2, 0], [0, 0, 0], 64); k.cyl(r + 0.35, 0.3, mat.concrete(), [0, 0.15, 0], [0, 0, 0], 64)
  for (const f of [0.25, 0.5, 0.75]) k.torus(r + 0.01, 0.03, mat.steelDark(), [0, h * f, 0], undefined, 64, undefined, 4)
  k.torus(r + 0.03, 0.06, band, [0, h * 0.86, 0], undefined, 72, undefined, 5); k.torus(r, 0.12, mat.structure(), [0, h, 0], undefined, 64)
  k.cyl(r, r * 0.12, mat.steelDark(), [0, h + r * 0.06, 0], [0, 0, 0], 64, 0.4)
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; k.bar([Math.cos(a) * r, h + 0.05, Math.sin(a) * r], [Math.cos(a) * 0.4, h + r * 0.12 + 0.04, Math.sin(a) * 0.4], 0.035, mat.paintBlue(), 4) }
  k.cyl(0.5, 0.5, mat.steel(), [0, h + r * 0.12, 0]); railing(k, r, h, mat.steel(), 36)
  const n = 44; let prev: V3 | null = null
  for (let i = 0; i <= n; i++) { const a = 0.4 + (i / n) * 2.3, y = (i / n) * h; k.box(0.9, 0.05, 0.28, mat.steelDark(), [Math.cos(a) * (r + 0.5), y, Math.sin(a) * (r + 0.5)], [0, -a, 0]); const q: V3 = [Math.cos(a) * (r + 0.95), y + 1, Math.sin(a) * (r + 0.95)]; if (prev) k.bar(prev, q, 0.035, mat.steel(), 4); if (i % 3 === 0) k.bar([q[0], y, q[2]], q, 0.02, mat.steel(), 4); prev = q }
}
/** Distillation column with service platforms, ladder and an overhead line */
export function column(k: Kit, r: number, h: number, m: THREE.Material = mat.steel(), floors = 6) {
  k.cyl(r * 1.35, 1.2, mat.concrete(), [0, 0.6, 0]); k.cyl(r, h, m, [0, 1 + h / 2, 0], [0, 0, 0], 32); k.dome(r, 0.55, m, [0, 1 + h, 0])
  for (let i = 1; i <= floors; i++) { const y = 1 + (h * i) / (floors + 0.3), a = i % 2 ? 0 : 0; k.at(0, 0, 0, () => { const g = new THREE.CylinderGeometry(r + 0.95, r + 0.95, 0.1, 28, 1); k.add(g, mat.steelDark(), [0, y, 0]); railing(k, r + 0.92, y, mat.steel(), 14, 0.95) }, a); k.torus(r + 0.02, 0.05, mat.steelDark(), [0, y - (h / floors) * 0.5, 0], undefined, 32, undefined, 4) }
  for (const s of [-0.22, 0.22]) k.bar([s, 1, r + 0.35], [s, h, r + 0.35], 0.03, mat.steel(), 4); for (let y = 1.4; y < h; y += 0.45) k.box(0.44, 0.03, 0.03, mat.steel(), [0, y, r + 0.35])
  k.pipe([[0, 1 + h + r * 0.5, 0], [0, 2.2 + h + r * 0.5, 0], [r + 0.75, 2.2 + h + r * 0.5, 0], [r + 0.75, 1.6, 0], [r + 3, 1.6, 0]], 0.2, mat.polished(), 0.6)
}
export function pipeRack(k: Kit, len: number, o: { h?: number; w?: number; lines?: number } = {}) {
  const h = o.h ?? 5, w = o.w ?? 3.4, n = Math.round(len / 5)
  for (let i = 0; i <= n; i++) { const x = -len / 2 + (len * i) / n; for (const z of [-w / 2, w / 2]) { k.box(0.24, h + 1.6, 0.24, mat.structure(), [x, (h + 1.6) / 2, z]); k.box(0.7, 0.25, 0.7, mat.concrete(), [x, 0.12, z]) } for (const y of [h, h + 1.5]) k.box(0.22, 0.24, w, mat.structure(), [x, y, 0]); if (i < n) for (const z of [-w / 2, w / 2]) { k.box(len / n, 0.16, 0.12, mat.structure(), [x + len / n / 2, h, z]); if (i % 2 === 0) k.bar([x, 0.3, z], [x + len / n, h, z], 0.06, mat.structure(), 4) } }
  const ms = [mat.polished(), mat.steel(), mat.paintBlue(), mat.polished(), mat.copper(), mat.paintViolet()], c = o.lines ?? 6
  for (let i = 0; i < c; i++) { const z = -w / 2 + 0.45 + ((w - 0.9) * i) / (c - 1), r = [0.24, 0.15, 0.2, 0.12, 0.26, 0.16][i % 6]; for (const y of [h, h + 1.5]) k.cyl(r, len + 1, ms[(i + (y > h ? 2 : 0)) % 6], [0, y + 0.12 + r, z], [0, 0, Math.PI / 2], 14) }
}
export function flare(k: Kit, h: number) { k.cyl(0.32, h, mat.steel(), [0, h / 2, 0]); k.cyl(0.5, 1.2, mat.steelDark(), [0, h + 0.4, 0]); for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.2832, p: V3 = [Math.cos(a) * h * 0.2, 0, Math.sin(a) * h * 0.2]; k.bar(p, [0, h * 0.72, 0], 0.03, mat.steel(), 4); for (let j = 0; j < 9; j++) { const y = (j / 9) * h; k.torus(0.55, 0.03, mat.structure(), [0, y + 1, 0], undefined, 12, undefined, 4) } } }

export function pallet(k: Kit, w = 1.2, d = 1) { for (let i = 0; i < 7; i++) k.box(w, 0.022, d / 9, mat.wood(), [0, 0.133, -d / 2 + d / 18 + (i * (d - d / 9)) / 6]); for (const z of [-d / 2 + 0.06, 0, d / 2 - 0.06]) { k.box(w, 0.02, 0.1, mat.wood(), [0, 0.01, z]); for (const x of [-w / 2 + 0.07, 0, w / 2 - 0.07]) k.box(0.13, 0.09, 0.1, mat.wood(), [x, 0.07, z]) } for (const x of [-w / 2 + 0.07, 0, w / 2 - 0.07]) k.box(0.1, 0.02, d, mat.wood(), [x, 0.118, 0]) }
/** Portal-frame hall with corrugated back wall, racks light lines and roof trusses */
export function hall(k: Kit, W: number, H: number, D: number, bays = 5) {
  const s = mat.structure(), d = mat.structureDark()
  k.box(W, H, 0.2, d, [0, H / 2, -D / 2 - 0.3]); for (let x = -W / 2; x < W / 2; x += 0.6) k.box(0.18, H, 0.12, d, [x, H / 2, -D / 2 - 0.16])
  for (let i = 0; i <= bays; i++) { const x = -W / 2 + (W * i) / bays; k.box(0.34, H, 0.34, s, [x, H / 2, -D / 2]); k.box(0.1, H * 0.86, 0.05, i % 2 ? mat.glowBlue() : mat.glowViolet(), [x, H / 2, -D / 2 + 0.2]) }
  for (let i = 0; i <= 3; i++) k.at(-W / 2, H - 0.4, -D / 2 + (D * i) / 3, () => k.truss(W, 0.7, Math.round(W / 1.1), 0.05, s))
  for (let i = 0; i < 3; i++) for (const x of [-W / 4, 0, W / 4]) { k.box(3.2, 0.06, 0.14, mat.glowWhite(), [x, H - 0.95, -D / 2 + (D * (i + 0.5)) / 3]) }
}
export function rack(k: Kit, w: number, h: number, levels: number, fill?: (x: number, y: number, l: number) => void) {
  for (const x of [-w / 2, 0, w / 2]) for (const z of [-0.5, 0.5]) k.box(0.1, h, 0.08, mat.paintBlue(), [x, h / 2, z])
  for (const x of [-w / 2, 0, w / 2]) for (let y = 0.4; y < h - 0.8; y += 1) k.bar([x, y, -0.5], [x, y + 0.9, 0.5], 0.02, mat.paintBlue(), 4)
  for (let l = 0; l < levels; l++) { const y = 0.15 + (l * (h - 0.6)) / levels; if (l) for (const z of [-0.5, 0.5]) k.box(w, 0.12, 0.06, mat.paintAmber(), [0, y, z]); fill?.(0, y + 0.07, l) }
}
export function drum(k: Kit, m: THREE.Material, p: V3) { const [x, y, z] = p; k.cyl(0.29, 0.86, m, [x, y + 0.44, z], [0, 0, 0], 28); for (const f of [0.02, 0.31, 0.58, 0.87]) k.torus(0.292, 0.014, f > 0.8 || f < 0.1 ? mat.steel() : m, [x, y + f, z], undefined, 28, undefined, 5); k.cyl(0.035, 0.02, mat.steel(), [x + 0.18, y + 0.88, z]) }
/** Intermediate bulk container: caged translucent tank on a pallet */
export function ibc(k: Kit, liquid: THREE.Material) {
  pallet(k, 1.2, 1); k.box(1.02, 0.66, 0.82, liquid, [0, 0.51, 0]); k.box(1.1, 0.98, 0.9, mat.plastic(), [0, 0.66, 0]); k.cyl(0.12, 0.06, mat.dark(), [0, 1.18, 0])
  const m = mat.steel(); for (const y of [0.2, 0.42, 0.64, 0.86, 1.08]) { for (const z of [-0.49, 0.49]) k.bar([-0.59, y, z], [0.59, y, z], 0.012, m, 5); for (const x of [-0.59, 0.59]) k.bar([x, y, -0.49], [x, y, 0.49], 0.012, m, 5) }
  for (let i = 0; i <= 6; i++) { const x = -0.59 + (1.18 * i) / 6; for (const z of [-0.49, 0.49]) k.bar([x, 0.16, z], [x, 1.18, z], 0.012, m, 5) } for (let i = 1; i < 5; i++) { const z = -0.49 + (0.98 * i) / 5; for (const x of [-0.59, 0.59]) k.bar([x, 0.16, z], [x, 1.18, z], 0.012, m, 5) }
  k.box(0.42, 0.26, 0.012, mat.paintWhite(), [0, 0.75, 0.505]); k.cyl(0.05, 0.14, mat.paintViolet(), [0, 0.24, 0.52], [Math.PI / 2, 0, 0])
}
