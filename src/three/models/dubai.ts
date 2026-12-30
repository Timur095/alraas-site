import * as THREE from 'three'
import { Kit, lights, type V3 } from '../kit'
import { mat, facade, rng } from '../materials'

/**
 * Dubai skyline, 1 unit = 10 m. Recognisable towers are modelled individually,
 * the rest of the city is generated around them.
 */
export function burjKhalifa(k: Kit, x: number, z: number) {
  const U = 1 / 3, w = facade(1)
  k.at(x, 0, z, () => {
    // three wings step back in a rising spiral
    const steps = 9
    for (let wing = 0; wing < 3; wing++) {
      const a = (wing * Math.PI * 2) / 3
      for (let s = 0; s < steps; s++) {
        const h = 18 + (s * 3 + wing) * 1.62, len = 6.2 - s * 0.62
        if (len < 0.7) continue
        k.at(0, 0, 0, () => { k.tower(len, h, 1.75 - s * 0.07, w, [len / 2, 0, 0], 0, U); k.cyl(0.88 - s * 0.035, h + 0.25, w, [len, (h + 0.25) / 2, 0], [0, 0, 0], 14) }, a)
      }
    }
    let y = 0
    for (const [r, h] of [[1.7, 62], [1.15, 5], [0.75, 5], [0.42, 5], [0.2, 6]] as const) { k.cyl(r, h, r > 1.5 ? w : mat.steel(), [0, y + h / 2, 0], [0, 0, 0], 16); y += h - (r > 1.5 ? 0 : 0.2) }
    for (const h of [20, 33, 46, 58]) k.torus(1.76, 0.06, mat.glowSoft(), [0, h, 0])
  })
}
export function burjAlArab(k: Kit, x: number, z: number, rot = 0) {
  k.at(x, 0, z, () => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 30); s.bezierCurveTo(5.4, 24, 9.4, 13, 9.6, 0); s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.8, bevelSegments: 3, curveSegments: 24 })
    k.add(g, mat.paintWhite(), [0, 0.6, -1.7])
    k.box(0.5, 32, 4.4, mat.steel(), [-0.3, 16, 0])
    for (const z2 of [-2.6, 2.6]) { k.bar([0, 1, z2], [8.7, 9, z2], 0.16, mat.glowSoft()); k.bar([0, 17, z2], [8.7, 9, z2], 0.16, mat.glowSoft()); k.bar([0, 17, z2], [4.9, 23, z2], 0.14, mat.glowSoft()); const c = new THREE.CubicBezierCurve3(new THREE.Vector3(0, 30.6, z2), new THREE.Vector3(5.4, 24.6, z2), new THREE.Vector3(9.5, 13.6, z2), new THREE.Vector3(9.8, 0.4, z2)); k.add(new THREE.TubeGeometry(c, 30, 0.13, 5), mat.glowBlue()) }
    for (let y = 2; y < 26; y += 1.4) { const w = 9.4 * Math.sqrt(Math.max(0, 1 - Math.pow(y / 30, 1.35))); if (w > 1) k.box(w * 0.86, 0.3, 5.1, mat.glowWarm(), [w * 0.45 + 0.3, y, 0]) }
    k.bar([0, 30, 0], [0, 38, 0], 0.16, mat.steel()); k.cyl(1.7, 0.35, mat.steel(), [-1.6, 27, 0]); k.box(16, 1, 12, mat.concrete(), [4, 0, 0])
  }, rot)
}
function emirates(k: Kit, x: number, z: number, h: number, rot: number) {
  k.at(x, 0, z, () => { const g = new THREE.CylinderGeometry(2.5, 2.5, h, 3, 1); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * h / 3); k.add(g, facade(0), [0, h / 2, 0]); const c = new THREE.CylinderGeometry(0.04, 2.5, 7, 3); k.add(c, mat.steel(), [0, h + 3.5, 0]); k.bar([0, h + 5, 0], [0, h + 11, 0], 0.09, mat.steel()) }, rot)
}
function twisted(k: Kit, x: number, z: number, h = 30) { const n = 46; for (let i = 0; i < n; i++) k.tower(3.3, h / n + 0.01, 3.3, i % 6 === 5 ? mat.glowSoft() : facade(0), [x, (i * h) / n, z], (i / n) * Math.PI / 2, 1 / 3) }
function frame(k: Kit, x: number, z: number, rot: number) { k.at(x, 0, z, () => { for (const s of [-1, 1]) k.box(1.1, 15, 1.1, mat.paintAmber(), [s * 4.4, 7.5, 0]); k.box(9.9, 1.1, 1.2, mat.paintAmber(), [0, 14.6, 0]); k.box(8, 0.2, 1.3, mat.glowWarm(), [0, 14, 0]); for (const s of [-1, 1]) k.box(0.16, 13, 1.25, mat.glowWarm(), [s * 3.8, 7, 0]) }, rot) }
function futureMuseum(k: Kit, x: number, z: number, rot: number) { k.at(x, 0, z, () => { const g = new THREE.TorusGeometry(3.3, 1.35, 18, 48); g.scale(1, 1.15, 1.15); k.add(g, mat.polished(), [0, 5.4, 0]); for (const a of [0.9, 1.35]) { const t = new THREE.TorusGeometry(2.3 + a, 0.05, 5, 60); t.scale(1, 1.15, 1); k.add(t, mat.glowBlue(), [0, 5.4, 1.3]) } k.dome(4.6, 0.25, mat.dark(), [0, 0, 0]) }, rot) }
function wheel(k: Kit, x: number, z: number, rot: number) { k.at(x, 0, z, () => { const y = 13.5; k.torus(12, 0.22, mat.glowViolet(), [0, y, 0], [0, 0, 0], 72); k.torus(11.4, 0.12, mat.steel(), [0, y, 0], [0, 0, 0], 72); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; k.bar([0, y, 0], [Math.cos(a) * 11.4, y + Math.sin(a) * 11.4, 0], 0.035, mat.steel(), 3); k.box(0.7, 0.7, 0.9, mat.paintWhite(), [Math.cos(a) * 12.5, y + Math.sin(a) * 12.5, 0]) } for (const s of [-1, 1]) for (const z2 of [-3, 3]) k.bar([0, y, z2 * 0.2], [s * 6, 0, z2], 0.3, mat.paintWhite()) }, rot) }

export function dubai(o: { seed?: number; width?: number; landmarks?: boolean; density?: number } = {}) {
  const k = new Kit(), r = rng(o.seed ?? 7), W = o.width ?? 150, pts: { p: V3; c?: string; s?: number }[] = []
  const taken: [number, number][] = []
  if (o.landmarks !== false) {
    burjKhalifa(k, 6, -6); pts.push({ p: [6, 83, -6], c: '#ff6a5a', s: 5 }); taken.push([6, 9])
    burjAlArab(k, -52, 10, 0.35); taken.push([-50, 13])
    emirates(k, 27, 0, 30, 0.4); emirates(k, 34, -5, 25, 1.5); taken.push([30, 8])
    twisted(k, -27, 2); taken.push([-27, 3.5]); twisted(k, -34, -7, 24)
    frame(k, 48, 6, -0.4); taken.push([48, 6]); futureMuseum(k, 18, 8, 0.3); taken.push([18, 6]); wheel(k, 70, 4, -0.5); taken.push([70, 13])
  }
  const n = Math.round(90 * (o.density ?? 1))
  for (let i = 0; i < n; i++) {
    const x = (r() - 0.5) * W, z = -r() * 30 - (r() < 0.35 ? -8 : 0), front = z > -6
    if (front && taken.some(([a, b]) => Math.abs(a - x) < b * 0.7)) continue
    const centre = Math.exp(-Math.pow((x - 4) / 40, 2)), h = 4 + Math.pow(r(), 1.7) * (10 + centre * 26), w = 1.6 + r() * 2.2, d = 1.6 + r() * 2.2
    const f = facade((i % 3) as 0 | 1 | 2), rot = (r() - 0.5) * 0.9, kind = r()
    if (kind < 0.5) k.tower(w, h, d, f, [x, 0, z], rot, 1 / 3)
    else if (kind < 0.8) { k.tower(w, h * 0.72, d, f, [x, 0, z], rot, 1 / 3); k.tower(w * 0.66, h, d * 0.66, f, [x, 0, z], rot, 1 / 3) }
    else { const g = new THREE.CylinderGeometry(w * 0.55, w * 0.6, h, 20, 1); const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * w, uv.getY(j) * h / 3); k.add(g, f, [x, h / 2, z]) }
    if (h > 19) { k.bar([x, h, z], [x, h + 2 + r() * 4, z], 0.07, mat.steel(), 4); pts.push({ p: [x, h + 3, z], c: '#ff5a4a', s: 2.4 }) }
    if (r() < 0.3) k.box(w * 1.02, 0.12, d * 1.02, r() < 0.5 ? mat.glowBlue() : mat.glowViolet(), [x, h, z], [0, rot, 0])
    if (r() < 0.5) k.tower(w * 1.7, 1.2, d * 1.7, facade(2), [x, 0, z], rot, 1 / 3)
  }
  for (let i = 0; i < 260; i++) pts.push({ p: [(r() - 0.5) * W * 1.1, 0.3 + r() * 0.8, 8 - r() * 30], c: r() < 0.75 ? '#ffc07a' : '#8fa9ff', s: 0.7 + r() * 1.3 })
  k.box(W * 1.2, 0.5, 50, mat.structureDark(), [0, -0.15, -12])
  const g = k.build(false); g.add(lights(pts, 1)); return g
}
