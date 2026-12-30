import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { Kit, instanced, lights, rig, type V3 } from '../kit'
import { mat, canvasTex, once, facade, rng } from '../materials'
import { stsCrane, craneLights, containerBlock, ship, truck } from '../models/transport'
import { water } from '../water'
import { studio } from '../diorama'

const paper = (key: string, draw: (c: CanvasRenderingContext2D) => void, glow = 0) => once('paper' + key, () => { const t = canvasTex('paperT' + key, 512, 704, draw); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, emissive: '#ffffff', emissiveMap: glow ? t : null, emissiveIntensity: glow }) })
const line = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h = 9) => { c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill() }

/** Four stages laid out along one track; scroll drives the camera from the request to the consignee. */
const process: StageFactory = (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1.6, 0.1, 500), G = 26, r = rng(6)
  studio(ctx, scene, { fog: [40, 130], glow: '#2a1a80' })
  const k = new Kit()
  for (let i = 0; i < 4; i++) { const x = i * G; k.cyl(5.6, 0.5, mat.structureDark(), [x, 0.25, 0], [0, 0, 0], 72); k.cyl(4.9, 0.3, mat.structure(), [x, 0.62, 0], [0, 0, 0], 72); k.torus(5.62, 0.04, i % 2 ? mat.glowViolet() : mat.glowBlue(), [x, 0.5, 0], undefined, 96); k.torus(4.92, 0.02, mat.glowSoft(), [x, 0.78, 0], undefined, 96) }

  // 1. request: a tablet with the enquiry form and a rising envelope
  const screen = paper('req', (c) => { const g = c.createLinearGradient(0, 0, 512, 704); g.addColorStop(0, '#0d1a4a'); g.addColorStop(1, '#241058'); c.fillStyle = g; c.fillRect(0, 0, 512, 704); c.fillStyle = '#eaf0ff'; line(c, 48, 60, 230, 22); c.fillStyle = 'rgba(169,155,255,.7)'; line(c, 48, 100, 330, 10); for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(169,155,255,.55)'; c.lineWidth = 2; c.beginPath(); c.roundRect(48, 150 + i * 82, 416, 58, 14); c.stroke(); c.fillStyle = 'rgba(234,240,255,.75)'; line(c, 70, 174 + i * 82, 110 + ((i * 67) % 180), 10) } const b = c.createLinearGradient(48, 0, 464, 0); b.addColorStop(0, '#315bff'); b.addColorStop(1, '#7438f5'); c.fillStyle = b; c.beginPath(); c.roundRect(48, 584, 416, 70, 35); c.fill(); c.fillStyle = '#fff'; line(c, 176, 612, 160, 14) }, 0.75)
  k.at(0, 0, 0, () => { k.box(3.5, 4.9, 0.18, mat.polished(), [0, 3.7, 0], [-0.2, 0, 0]); k.box(1.4, 0.2, 1.4, mat.steelDark(), [0, 0.9, -0.5]); k.bar([0, 0.9, -0.6], [0, 2.6, 0.1], 0.16, mat.steel(), 12) })
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 4.7), screen); sc.position.set(0, 3.7 + 0.02, 0.1); sc.rotation.x = -0.2; scene.add(sc)
  const ek = new Kit(); ek.box(1.5, 1, 0.08, mat.paintWhite()); ek.bar([-0.74, 0.49, 0.05], [0, -0.06, 0.05], 0.02, mat.glowBlue()); ek.bar([0.74, 0.49, 0.05], [0, -0.06, 0.05], 0.02, mat.glowBlue()); const env = ek.build(); scene.add(env)

  // 2. specification sheets around product samples
  const doc = (n: number) => paper('doc' + n, (c) => { c.fillStyle = '#eef2ff'; c.fillRect(0, 0, 512, 704); const g = c.createLinearGradient(0, 0, 512, 0); g.addColorStop(0, '#315bff'); g.addColorStop(1, '#7438f5'); c.fillStyle = g; c.fillRect(0, 0, 512, 14); line(c, 44, 52, 200, 20); c.fillStyle = '#8f9bc4'; for (let i = 0; i < 4; i++) line(c, 44, 104 + i * 24, 300 + ((i * 53) % 120)); if (n === 1) { c.strokeStyle = '#b8c2e6'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.strokeRect(44, 230 + i * 48, 212, 48); c.strokeRect(256, 230 + i * 48, 212, 48); c.fillStyle = '#6f7db0'; line(c, 62, 250 + i * 48, 90 + ((i * 37) % 70)); c.fillStyle = '#315bff'; line(c, 276, 250 + i * 48, 60 + ((i * 59) % 90)) } } else { for (let i = 0; i < 12; i++) line(c, 44, 240 + i * 26, 260 + ((i * 97) % 160)); c.strokeStyle = '#315bff'; c.lineWidth = 5; c.beginPath(); c.moveTo(60, 620); c.bezierCurveTo(100, 560, 120, 660, 150, 604); c.bezierCurveTo(170, 570, 190, 640, 240, 600); c.stroke() } })
  const sheets: THREE.Mesh[] = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.7, 0.03), [mat.paintWhite(), mat.paintWhite(), mat.paintWhite(), mat.paintWhite(), doc(1), mat.paintWhite()]); m.castShadow = true; m.userData.i = i; sheets.push(m); scene.add(m) }
  k.at(G, 0.77, 0, () => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) k.box(1.3, 0.3, 0.4, mat.alu(), [-1.6 + 0, 0.15 + i * 0.32, 2 + (j - (2 - i) / 2) * 0.44]); k.torus(0.5, 0.12, mat.copper(), [0.4, 0.12, 2.4], undefined, 40, undefined, 12); k.torus(0.5, 0.12, mat.copper(), [0.4, 0.36, 2.4], undefined, 40, undefined, 12); k.cyl(0.42, 1.1, mat.paintBlue(), [2, 0.55, 1.9], [0, 0, 0], 32); for (const y of [0.05, 0.4, 0.75, 1.08]) k.torus(0.425, 0.02, mat.steel(), [2, y, 1.9]) })

  // 3. contract, pen and seal
  const con = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.7, 0.06), [mat.paintWhite(), mat.paintWhite(), mat.paintWhite(), mat.paintWhite(), doc(2), mat.paintWhite()]); con.position.set(G * 2, 3.4, -0.4); con.rotation.set(-0.34, 0.16, 0); con.castShadow = true; scene.add(con)
  k.at(G * 2, 0.77, 0, () => { k.box(5, 0.12, 0.5, mat.steelDark(), [0, 0.06, 0.7]); k.bar([0.8, 0.06, -1.2], [0.4, 2.3, -1], 0.12, mat.steel(), 12) })
  const seal = new Kit(); seal.cyl(0.72, 0.16, mat.copper(), [0, 0, 0], [0, 0, 0], 48); seal.torus(0.56, 0.03, mat.polished(), [0, 0.09, 0], undefined, 48); seal.cyl(0.3, 0.22, mat.polished(), [0, 0.06, 0], [0, 0, 0], 6); seal.cyl(0.2, 0.7, mat.steelDark(), [0, 0.5, 0], [0, 0, 0], 32, 0.14); seal.add(new THREE.SphereGeometry(0.34, 32, 20), mat.paintViolet(), [0, 1.06, 0]); const sg = seal.build(); scene.add(sg)
  const pk = new Kit(); pk.cyl(0.09, 2, mat.paintBlue(), [0, 1.3, 0], [0, 0, 0], 24); pk.cyl(0.02, 0.36, mat.copper(), [0, 0.15, 0], [0, 0, 0], 20, 0.09); pk.cyl(0.095, 0.1, mat.polished(), [0, 1.1, 0], [0, 0, 0], 24); const pen = pk.build(); scene.add(pen)

  // 4. terminal, vessel, truck and the consignee's plant
  const px = G * 3; scene.add(k.build())
  const tk = new Kit(); tk.box(620, 3, 120, mat.structureDark(), [80, -1.4, 60]); for (const x of [-30, 60]) tk.at(x, 0, 18, () => stsCrane(tk, x < 0 ? mat.paintBlue() : mat.paintViolet()), Math.PI)
  tk.at(6, 0.2, 52, () => truck(tk), 0); tk.at(58, 0.2, 62, () => truck(tk, mat.paintBlue()), 0)
  tk.at(170, 0, 50, () => { tk.tower(60, 20, 36, facade(2), [0, 0, 0], 0, 1 / 5); for (let i = 0; i < 6; i++) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(10, 0); s.lineTo(0, 7); s.closePath(); tk.add(new THREE.ExtrudeGeometry(s, { depth: 36, bevelEnabled: false }), mat.structure(), [-30 + i * 10, 20, -18]) } for (const x of [38, 47]) { tk.cyl(2.6, 44, mat.paintWhite(), [x, 22, 6], [0, 0, 0], 24, 1.9); tk.torus(2.2, 0.2, mat.glowViolet(), [x, 36, 6]) } })
  const term = new THREE.Group(); term.add(tk.build(), lights([...craneLights(0, 0).map((l) => ({ ...l, p: [-30 - l.p[0], l.p[1], 18 - l.p[2]] as V3 })), ...craneLights(0, 0).map((l) => ({ ...l, p: [60 - l.p[0], l.p[1], 18 - l.p[2]] as V3 })), { p: [208, 46, 56] as V3, c: '#ff5a4a', s: 6 }, { p: [217, 46, 56] as V3, c: '#ff5a4a', s: 6 }], 1))
  const c1 = containerBlock({ bays: 4, rows: 5, tiers: 4, vary: 3, seed: 5 }); c1.position.set(20, 0.1, 88); term.add(c1)
  const v = ship(); v.position.set(16, 0, -32); term.add(v); term.scale.setScalar(0.17); term.position.set(px + 1, 0.86, -4); scene.add(term)
  const sea = water({ size: 260, ripple: 0.9, tier: ctx.tier ? 1 : 0, fade: 46, grid: 9, lanes: 0.7 }); sea.mesh.position.set(px, -0.02, -40); scene.add(sea.mesh)
  // glowing track that links the stages
  const pts = [new THREE.Vector3(-14, 1.05, 6.6)]; for (let i = 0; i < 4; i++) pts.push(new THREE.Vector3(i * G - 4, 1.05, 6.1), new THREE.Vector3(i * G + 5, 1.05, 6.4), new THREE.Vector3(i * G + G / 2, 1.05, 7.4)); const curve = new THREE.CatmullRomCurve3(pts)
  const tm = new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { p: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying float u; void main(){ u=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float p,t; varying float u; void main(){ float on=smoothstep(p+.004,p-.004,u); float f=pow(fract(u*14.-t*.5),6.); vec3 c=mix(vec3(.19,.36,1.),vec3(.5,.26,1.),u); gl_FragColor=vec4(c*(.18+on*(1.5+f*2.5)),1.); }' }); tm.userData.own = true
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 300, 0.045, 6), tm))
  const crate = containerBlock({ bays: 1, rows: 1, tiers: 1, seed: 4 }); crate.scale.setScalar(0.13); scene.add(crate)
  const mk = (x: number) => { const m = instanced(new THREE.BoxGeometry(0.05, 0.05, 0.05), mat.glowSoft(), Array.from({ length: 60 }, () => { const a = r() * 6.283, q = 3 + r() * 3; return { p: [x + Math.cos(a) * q, 1 + r() * 6, Math.sin(a) * q] as V3, s: 0.4 + r() } }), false); scene.add(m) }
  for (let i = 0; i < 3; i++) mk(i * G)
  const L = rig(scene, { size: 13, pos: [-6, 14, 12], keyI: 2.1, k: 0.4, shadow: 1024 }); scene.add(L.key.target)
  const p1 = new THREE.PointLight('#5f86ff', 90, 22); const p2 = new THREE.PointLight('#9a5cff', 100, 22); scene.add(p1, p2); scene.environmentIntensity = 0.75
  const T = new THREE.Vector3(), tan = new THREE.Vector3()
  return {
    scene, camera, bloom: { strength: 0.28, radius: 0.5, threshold: 0.92 },
    update(s) {
      const raw = s.progress * 3, i = Math.min(2, Math.floor(raw)), f = THREE.MathUtils.smootherstep(raw - i, 0.18, 0.82), q = i + f, x = q * G, mid = Math.sin((raw - i) * Math.PI) * (raw < 3 ? 1 : 0), last = THREE.MathUtils.smoothstep(q, 2, 3), narrow = THREE.MathUtils.clamp((1.4 - s.aspect) / 0.9, 0, 1), t = s.t
      const side = s.aspect > 1.2 ? 3.4 : 0
      camera.position.set(x - side * 0.4 + s.px * 1.1 - 2.5 + last * 1.5, 4.6 + mid * 1.6 + last * 3.4 - s.py * 0.5, 17.5 + mid * 5 + narrow * 11 + last * 6.5); T.set(x - side + last * 1.6, 3 - narrow * 1.6 - last * 0.2, -last * 3); camera.lookAt(T)
      env.position.set(2.6 + Math.sin(t * 0.6) * 0.12, 5.2 + Math.sin(t * 0.9) * 0.18, 0.9); env.rotation.set(0.1, -0.4 + Math.sin(t * 0.5) * 0.16, 0.08)
      sheets.forEach((m, j) => { const o = j - 1, w = THREE.MathUtils.clamp(1 - Math.abs(q - 1) * 1.2, 0, 1); m.position.set(G + o * 2.9 * (0.4 + w * 0.6), 3.7 + Math.sin(t * 0.7 + j) * 0.09 + (o ? 0 : 0.35), -0.6 - Math.abs(o) * 0.5); m.rotation.set(-0.06, -o * 0.34, 0) })
      const st = THREE.MathUtils.smoothstep(q, 1.55, 2); sg.position.set(G * 2 + 1.25, 6.6 - st * 4.45, 1.9 - st * 0.42); sg.rotation.set(Math.PI / 2 - 0.34, 0.16, 0); pen.position.set(G * 2 - 1.15 + Math.sin(t * 1.1) * 0.3, 1.55, 0.72); pen.rotation.set(0.7, 0, -0.5 + Math.sin(t * 1.1) * 0.05)
      v.position.x = 16 + Math.sin(t * 0.1) * 5; sea.tick(t); 
      const u = THREE.MathUtils.clamp(0.09 + (q / 3) * 0.72, 0, 1); tm.uniforms.p.value = u; tm.uniforms.t.value = t; curve.getPointAt(u, crate.position); curve.getTangentAt(u, tan); crate.position.y += 0.02; crate.rotation.y = -Math.atan2(tan.z, tan.x)
      L.key.position.set(x - 6, 14, 12); L.key.target.position.set(x, 1, 0); p1.position.set(x - 6, 5, 6); p2.position.set(x + 6, 5, 5)
    },
  }
}
export default process
