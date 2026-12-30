import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { Kit, lights, rig, type V3 } from '../kit'
import { mat, rng } from '../materials'
import { ship, stsCrane, craneLights, containerBlock, tankCar, flatCar, locomotive, rails } from '../models/transport'
import { dubai } from '../models/dubai'
import { water } from '../water'
import { earth, arc, geo } from '../earth'

const hero: StageFactory = ({ tier, base, invalidate }) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1.6, 0.5, 900)
  const r = rng(3)
  // sky
  const sm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 p; void main(){ float h=p.y; vec3 c=mix(vec3(.010,.022,.085),vec3(.0035,.005,.018),smoothstep(0.,.42,h)); float s=exp(-pow((p.x-.16)*2.4,2.)); c+=vec3(.028,.024,.135)*exp(-max(h,0.)*8.)*(.25+s); c+=vec3(.16,.06,.09)*exp(-max(h,0.)*36.)*s*.5; gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })
  sm.userData.own = true
  scene.environmentIntensity = 0.55
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), sm))
  const stars: { p: V3; c: string; s: number }[] = []
  for (let i = 0; i < 420; i++) { const a = r() * 6.28, h = 0.06 + r() * 0.8, k = 520; stars.push({ p: [Math.cos(a) * k * Math.cos(h), Math.sin(h) * k, -Math.abs(Math.sin(a)) * k * Math.cos(h)], c: r() < 0.7 ? '#b9c8ff' : '#d8c8ff', s: 0.4 + r() * 1.1 }) }
  const st = lights(stars, 1.6, 0.6); st.renderOrder = -1; scene.add(st)

  // planet rising over the gulf
  const R = 38, planet = earth(base, R, { onLoad: invalidate }), holder = new THREE.Group()
  holder.add(planet.group, planet.atmo); scene.add(holder)
  const tilt = new THREE.Group(); holder.add(tilt); tilt.add(planet.group); planet.group.rotation.y = 0
  const arcs = [[52, -18, 8, 62], [38, 20, 8, 100], [-22, 62, 30, 128], [60, 40, 22, 90], [12, 70, 44, 118], [-8, 45, 48, 12], [30, 150, 8, 80], [-30, 20, 12, 66]].map(([a, b, c, d], i) => arc(geo(a, b, R * 1.002), geo(c, d, R * 1.002), 0.16 + (i % 3) * 0.05, 0.1, i % 2 ? '#8f6bff' : '#4f86ff', i * 0.37))
  arcs.forEach((a) => planet.group.add(a.mesh))

  // the sea
  const sea = water({ size: 900, ripple: 0.55, tier, fade: 150, grid: 16, lanes: 0.85 }); sea.mesh.position.y = 0; scene.add(sea.mesh)

  const city = dubai({ width: 210, density: 1.25 }); city.scale.setScalar(0.42); city.position.set(30, 0.2, -78); scene.add(city)

  // container terminal on the right, railway along the quay
  const port = new THREE.Group(), k = new Kit()
  k.box(420, 5, 120, mat.structureDark(), [120, -0.6, -66]); k.box(420, 0.5, 0.6, mat.glowBlue(), [120, 1.7, -5.8])
  for (const x of [-40, 28, 96, 164, 232]) k.at(x, 1.9, -20, () => stsCrane(k, x === 28 ? mat.paintViolet() : mat.paintBlue()))
  k.at(100, 2.5, -42, () => rails(k, 360))
  port.add(k.build(tier > 0))
  for (const [x, z, s, b] of [[30, -72, 3, 6], [130, -74, 5, 6], [220, -72, 9, 6]] as const) { const c = containerBlock({ bays: b, rows: 9, tiers: 4, seed: s, vary: 3 }); c.position.set(x, 1.9, z); port.add(c) }
  const pl: { p: V3; c?: string; s?: number }[] = []
  for (const x of [-40, 28, 96, 164, 232]) craneLights(x, -20).forEach((l) => pl.push({ ...l, p: [l.p[0], l.p[1] + 2, l.p[2]] }))
  for (let i = 0; i < 26; i++) pl.push({ p: [-70 + i * 14, 20, -52], c: '#ffd7a0', s: 5 })
  port.add(lights(pl, 1))
  const tk = new Kit(); tk.at(0, 0, 0, () => locomotive(tk)); for (let i = 1; i < 12; i++) tk.at(-i * 14.6 - 1.5, 0, 0, () => (i % 3 === 0 ? flatCar(tk) : tankCar(tk, i % 2 ? mat.paintWhite() : mat.steel())))
  const train = tk.build(tier > 0); train.position.set(0, 2.5, -42)
  for (let i = 3; i < 12; i += 3) { const c = containerBlock({ bays: 1, rows: 1, tiers: 1, seed: i }); c.position.set(-i * 14.6 - 1.5, 1.5, 0); train.add(c) }
  port.add(train); port.scale.setScalar(0.1); port.position.set(13, 0, -11); port.rotation.y = -0.16; scene.add(port)

  const vessel = ship(); vessel.scale.setScalar(0.098); scene.add(vessel)
  const far = ship(); far.scale.setScalar(0.075); far.position.set(-46, 0, -52); far.rotation.y = 0.25; scene.add(far)
  // foam and light at the hull
  const wk = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float t; varying vec2 u; void main(){ float x=u.x; float y=abs(u.y-.5)*2.; float w=.30+.62*(1.-x); float e=exp(-pow((y-w*.92)/.055,2.)); float c=exp(-y*y*10.)*smoothstep(.45,.0,x)*.5; float n=.6+.4*sin(x*90.+t*6.+sin(y*40.+t)*2.); float a=(e*smoothstep(.95,.7,x)+c)*n*smoothstep(0.,.25,x); gl_FragColor=vec4(vec3(.22,.42,1.)*a*.55,a); }' }))
  const wm = wk.material as THREE.ShaderMaterial; wm.userData.own = true; wk.rotation.x = -Math.PI / 2; wk.scale.set(320, 62, 1); wk.position.set(-44, 0.6, 0); vessel.add(wk)

  const L = rig(scene, { size: 26, key: '#b9c6ff', keyI: 1.25, pos: [-16, 26, 22], k: 0.42, shadow: tier === 2 ? 2048 : 1024 })
  scene.add(L.key.target); L.key.target.position.set(6, 0, -4)
  const warm = new THREE.PointLight('#ffb070', 110, 40, 1.7); warm.position.set(14, 7, -9); scene.add(warm)
  const rim = new THREE.PointLight('#6a5bff', 190, 60, 1.6); rim.position.set(-8, 9, -12); scene.add(rim)

  let ang = 0
  const cam = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3()
  return {
    scene, camera, bloom: { strength: 0.3, radius: 0.5, threshold: 0.9 },
    update(s) {
      const t = s.t + 6, p = THREE.MathUtils.smootherstep(s.progress, 0, 1), wide = THREE.MathUtils.smoothstep(s.aspect, 0.7, 1.55)
      // slow full turn that lingers while Eurasia and the Middle East face the viewer
      ang += s.dt * (0.014 + 0.05 * (1 - Math.cos(ang)))
      planet.group.rotation.y = -Math.PI / 2 - THREE.MathUtils.degToRad(66) + ang; tilt.rotation.x = 0.6
      planet.tick(t); arcs.forEach((x) => x.tick(t)); sea.tick(t)
      holder.position.set(THREE.MathUtils.lerp(0, 47, wide), THREE.MathUtils.lerp(33, 31, wide), -150)
      train.position.x = ((t * 7) % 420) - 60
      vessel.position.set(THREE.MathUtils.lerp(0.5, 11, wide) - p * 4.5, Math.sin(t * 0.5) * 0.05, 5.5 + p * 2); vessel.rotation.set(Math.sin(t * 0.42) * 0.006, -2.62 + p * 0.25, Math.sin(t * 0.36) * 0.004)
      wm.uniforms.t.value = t
      far.position.x = -46 + Math.sin(t * 0.02) * 3
      a.set(-3, 6.6, 43); b.set(4, 4.2, 25)
      cam.lerpVectors(a, b, p); cam.x += s.px * 1.5; cam.y += -s.py * 0.7; cam.z += (1 - wide) * 16
      camera.position.copy(cam)
      look.set(THREE.MathUtils.lerp(1, 0.6, wide) + p * 3, THREE.MathUtils.lerp(9.5, 8.4, wide) - p * 5.4, -30 + p * 20)
      camera.lookAt(look)
    },
  }
}
export default hero
