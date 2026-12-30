import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { Kit, type V3 } from '../kit'
import { mat, once } from '../materials'

const glassV = () => once('iconGlass', () => new THREE.MeshPhysicalMaterial({ color: '#7e6bff', roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.55, clearcoat: 1, envMapIntensity: 1.8, side: THREE.DoubleSide }))
const chrome = () => mat.polished()
const PI = Math.PI
/** Small sculptural objects for the seven advantages. `part` spins or slides while the card is hovered. */
const DRAW: Record<string, (k: Kit, part: Kit) => void> = {
  logistics: (k, p) => { const crate = (x: number, y: number, z: number, m: THREE.Material) => { k.box(0.94, 0.4, 0.4, m, [x, y, z]); for (let i = -4; i <= 4; i++) k.box(0.03, 0.34, 0.425, m, [x + i * 0.1, y, z]); for (const s of [-0.47, 0.47]) k.box(0.03, 0.42, 0.42, chrome(), [x + s, y, z]) }; crate(0, -0.22, 0.22, mat.paintBlue()); crate(0, -0.22, -0.22, chrome()); crate(0, 0.2, 0, glassV()); k.torus(1.25, 0.05, chrome(), [0, 0, 0], [PI / 2 - 0.3, 0, 0], 64, PI * 2, 10); k.torus(1.25, 0.03, mat.glowBlue(), [0, 0, 0], [PI / 2 + 0.5, 0.5, 0], 64); p.box(0.34, 0.2, 0.2, mat.paintViolet(), [1.25, 0, 0]); p.box(0.34, 0.2, 0.2, mat.paintBlue(), [-1.25, 0, 0]) },
  direct: (k, p) => { const g = new THREE.TorusGeometry(0.62, 0.17, 20, 56); g.scale(1.3, 1, 1); k.add(g.clone(), chrome(), [-0.5, 0, 0], [0.5, 0, 0]); p.add(g, glassV(), [0.5, 0, 0], [-1.05, 0, 0]) },
  finance: (k, p) => { for (let i = 0; i < 5; i++) { k.cyl(0.78, 0.17, i % 2 ? chrome() : mat.paintBlue(), [-0.18 + Math.sin(i * 2) * 0.05, -0.85 + i * 0.2, 0], [0, 0, 0], 56); k.torus(0.78, 0.02, mat.glowSoft(), [-0.18 + Math.sin(i * 2) * 0.05, -0.77 + i * 0.2, 0], undefined, 56) } p.cyl(0.5, 0.13, mat.paintAmber(), [0, 0.72, 0], [PI / 2, 0, 0], 48); p.torus(0.4, 0.03, chrome(), [0, 0.72, 0.07], [0, 0, 0], 48) },
  compliance: (k, p) => { const s = new THREE.Shape(); s.moveTo(0, 1.15); s.bezierCurveTo(0.4, 0.9, 0.75, 0.8, 1, 0.78); s.bezierCurveTo(1, -0.1, 0.8, -0.8, 0, -1.2); s.bezierCurveTo(-0.8, -0.8, -1, -0.1, -1, 0.78); s.bezierCurveTo(-0.75, 0.8, -0.4, 0.9, 0, 1.15); k.add(new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 20 }), glassV(), [0, 0, -0.2]); p.bar([-0.45, 0, 0.18], [-0.1, -0.36, 0.18], 0.1, chrome(), 14); p.bar([-0.1, -0.36, 0.18], [0.52, 0.42, 0.18], 0.1, chrome(), 14); for (const q of [[-0.45, 0], [-0.1, -0.36], [0.52, 0.42]]) p.add(new THREE.SphereGeometry(0.1, 16, 12), chrome(), [q[0], q[1], 0.18]) },
  support: (k, p) => { for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; p.torus(0.95, 0.13, [chrome(), glassV(), mat.paintBlue()][i], [0, 0, 0], [0, 0, a], 40, PI * 2 / 3 - 0.42, 16); const e = a + PI * 2 / 3 - 0.36, g = new THREE.ConeGeometry(0.26, 0.42, 28); p.add(g, [chrome(), glassV(), mat.paintBlue()][i], [Math.cos(e) * 0.95, Math.sin(e) * 0.95, 0], [0, 0, e]) } k.add(new THREE.SphereGeometry(0.34, 32, 20), chrome()) },
  quality: (k, p) => { k.torus(0.72, 0.1, chrome(), [-0.2, 0.24, 0], [0, 0, 0], 56, PI * 2, 16); k.cyl(0.66, 0.05, glassV(), [-0.2, 0.24, 0], [PI / 2, 0, 0], 48); k.bar([0.34, -0.3, 0], [0.98, -0.95, 0], 0.13, mat.paintBlue(), 18); p.add(new THREE.OctahedronGeometry(0.36, 0), mat.paintAmber(), [-0.2, 0.24, 0]) },
  flexibility: (k, p) => { [-0.75, 0, 0.75].forEach((x, i) => { k.cyl(0.07, 2.1, chrome(), [x, 0, 0], [0, 0, 0], 20); p.cyl(0.27, 0.26, i === 1 ? glassV() : i ? mat.paintViolet() : mat.paintBlue(), [x, [0.45, -0.4, 0.15][i], 0], [PI / 2, 0, 0], 40); p.torus(0.27, 0.03, mat.glowSoft(), [x, [0.45, -0.4, 0.15][i], 0.13], [0, 0, 0], 40) }) },
}
const icons: StageFactory = (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50), id = ctx.canvas.dataset.icon ?? 'logistics', k = new Kit(), pk = new Kit()
  DRAW[id](k, pk); const body = k.build(false), part = pk.build(false), root = new THREE.Group(); root.add(body, part); scene.add(root)
  const a = new THREE.DirectionalLight('#ffffff', 2.2); a.position.set(2, 4, 4); const b = new THREE.DirectionalLight('#315bff', 4); b.position.set(-4, 1, -1); const v = new THREE.DirectionalLight('#8a4bff', 4); v.position.set(4, -1, -2); scene.add(a, b, v)
  const P: V3 = [0, 0, 7.4]; camera.position.set(...P)
  return { scene, camera, alpha: true, bloom: null, update(s) {
    root.rotation.set(0.24 + s.py * 0.12, -0.42 + Math.sin(s.t * 0.5) * 0.16 + s.px * 0.2 + s.hover * 0.5, 0); root.position.y = Math.sin(s.t * 0.8) * 0.04
    if (id === 'logistics') { part.rotation.set(-0.3, s.t * 0.5 + s.hover * 2.4, 0) } else if (id === 'support') part.rotation.z = -s.t * 0.25 - s.hover * 2 ; else if (id === 'direct') part.position.x = 0.12 - s.hover * 0.24; else if (id === 'finance') { part.position.y = s.hover * 0.2 + Math.sin(s.t) * 0.04; part.rotation.y = s.t * 0.6 } else if (id === 'compliance') part.position.z = s.hover * 0.26; else if (id === 'quality') { part.position.set(0, 0, 0); part.children.forEach((c) => (c.scale.setScalar(1 + s.hover * 0.2))) } else if (id === 'flexibility') part.position.y = Math.sin(s.t * 0.7) * 0.12 * (1 + s.hover * 2)
  } }
}
export default icons
