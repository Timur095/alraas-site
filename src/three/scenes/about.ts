import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { Kit, lights, rig, type V3 } from '../kit'
import { mat, facade, once } from '../materials'
import { dubai } from '../models/dubai'
import { ship } from '../models/transport'
import { water } from '../water'

/** Waterfront office tower against the Dubai skyline */
const about: StageFactory = (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1.6, 0.5, 700)
  const sm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 p; void main(){ float h=max(p.y,0.); vec3 c=mix(vec3(.018,.03,.12),vec3(.004,.006,.022),smoothstep(0.,.5,h)); c+=vec3(.10,.05,.30)*exp(-h*7.)+vec3(.34,.13,.16)*exp(-h*22.)*(.4+.6*exp(-pow((p.x+.25)*2.2,2.))); gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` }); sm.userData.own = true; scene.add(new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), sm))
  const city = dubai({ width: 240, density: 1.5, seed: 21 }); city.scale.setScalar(0.6); city.position.set(6, 0, -84); scene.add(city)
  const k = new Kit(), pts: { p: V3; c?: string; s?: number }[] = []
  // cluster of lakeside towers; the central one is the office building
  k.box(70, 1, 24, mat.structureDark(), [20, -0.2, -10]); k.box(70, 0.12, 0.16, mat.glowBlue(), [20, 0.34, 2.1])
  k.at(19, 0.3, -7, () => {
    const H = 30; k.box(10, 1.6, 9, mat.structure(), [0, 0.8, 0]); k.box(9.8, 1.2, 9.05, facade(2), [0, 0.8, 0])
    for (let i = 0; i < 38; i++) { const y = 1.6 + i * 0.78, a = 1 - Math.pow(i / 46, 3) * 0.25; k.tower(5.6 * a, 0.62, 5 * a, facade(i % 4 === 3 ? 2 : 1), [0, y, 0], 0, 0.7); k.box(5.9 * a, 0.16, 5.3 * a, mat.paintWhite(), [0, y + 0.7, 0]) }
    for (const x of [-2.6, 2.6]) k.box(0.36, H - 1, 0.5, mat.polished(), [x, H / 2 + 1, 2.4]); k.box(0.1, H - 2, 0.1, mat.glowViolet(), [-2.6, H / 2 + 1, 2.72]); k.box(0.1, H - 2, 0.1, mat.glowBlue(), [2.6, H / 2 + 1, 2.72])
    k.box(3.4, 2, 3, mat.structure(), [0, H + 2.2, 0]); k.bar([0, H + 3, 0], [0, H + 7, 0], 0.07, mat.steel()); pts.push({ p: [19, H + 7.4, -7], c: '#ff5a4a', s: 1.6 })
  }, -0.35)
  for (const [x, z, h, w, f] of [[30, -9, 22, 4.4, 0], [38, -7, 27, 4.6, 1], [46, -10, 20, 5, 2], [53, -6, 25, 4.4, 1]] as const) { k.tower(w, h, w, facade(f), [x, 0.3, z], 0.3 + x * 0.1, 0.5); k.tower(w * 0.7, h + 2, w * 0.7, facade(f), [x, 0.3, z], 0.3 + x * 0.1, 0.5); k.box(w * 1.03, 0.1, w * 1.03, x % 2 ? mat.glowViolet() : mat.glowBlue(), [x, h + 0.3, z], [0, 0.3 + x * 0.1, 0]); pts.push({ p: [x, h + 3, z], c: '#ff5a4a', s: 1 }) }
  for (let i = 0; i < 46; i++) pts.push({ p: [-14 + i * 1.5, 1.3, 1.6], s: 0.9 }); for (let i = 0; i < 40; i++) k.bar([-14 + i * 1.72, 0.3, 1.6], [-14 + i * 1.72, 1.3, 1.6], 0.025, mat.steel(), 4)
  for (let i = 0; i < 26; i++) { const x = -12 + i * 2.5; k.bar([x, 0.3, 0.4], [x + 0.1, 1.9, 0.4], 0.05, mat.wood(), 5); for (let j = 0; j < 7; j++) { const a = (j / 7) * 6.28; k.bar([x + 0.1, 1.9, 0.4], [x + 0.1 + Math.cos(a) * 0.7, 1.75, 0.4 + Math.sin(a) * 0.7], 0.04, palm(), 4) } }
  scene.add(k.build(), lights(pts, 1))
  const sea = water({ size: 700, ripple: 0.6, tier: ctx.tier, fade: 90, grid: 12, lanes: 0.55 }); scene.add(sea.mesh)
  const v = ship(); v.scale.setScalar(0.075); scene.add(v)
  const L = rig(scene, { size: 30, pos: [-14, 30, 26], keyI: 1.4, k: 0.45, key: '#c8d2ff', shadow: 1024 }); L.key.shadow.autoUpdate = false; L.key.shadow.needsUpdate = true; scene.environmentIntensity = 0.6
  return { scene, camera, bloom: { strength: 0.28, radius: 0.5, threshold: 0.9 }, update(s) {
    const p = s.progress, n = THREE.MathUtils.clamp((1.4 - s.aspect) / 0.9, 0, 1), wide = 1 - n
    sea.tick(s.t); v.position.set(-26 + ((s.t * 0.25 + 12) % 60) * 0.5, 0, 10); v.rotation.y = 0.12
    camera.position.set(-8 + p * 9 + s.px * 1.4 + n * 14, 5.5 + p * 7 - s.py * 0.8, 56 + n * 10 - p * 5); camera.lookAt(-1 + p * 6 * wide + n * 11, 12.4 + p * 2 - n * 1, -10)
  } }
}
const palm = () => once('palm', () => new THREE.MeshStandardMaterial({ color: '#26543f', roughness: 0.8 }))
export default about
