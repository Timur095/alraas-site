import * as THREE from 'three'
import type { StageFactory } from '../engine'
import { lights, type V3 } from '../kit'
import { rng } from '../materials'
import { earth, geo } from '../earth'

/**
 * Interactive presence globe. The page passes markers and listens for projected label positions;
 * no lines are drawn between regions, because presence is not a delivery route.
 */
export interface Marker { id: string; lat: number; lon: number; hq?: boolean }
export interface GlobeApi { setMarkers(m: Marker[]): void; focus(id: string | null): void; zoom(d: number): void; onLabels(fn: (l: { id: string; x: number; y: number; v: number }[]) => void): void; onPick(fn: (id: string) => void): void }

const globe: StageFactory = (ctx) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200), R = 10, r = rng(9)
  scene.background = null
  const st: { p: V3; c: string; s: number }[] = []; for (let i = 0; i < 380; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(90); st.push({ p: v.toArray() as V3, c: r() < 0.6 ? '#9db4ff' : '#c4a8ff', s: 0.4 + r() }) }
  scene.add(lights(st, 0.45, 0.55))
  const e = earth(ctx.base, R, { highlight: 1, onLoad: ctx.invalidate }), root = new THREE.Group(); root.add(e.group); scene.add(root, e.atmo)
  // base ring in the spirit of a holographic table
  const ringM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, o: { value: 1 } }, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t,o; varying vec2 p; void main(){ float r=length(p), a=atan(p.y,p.x); float l=smoothstep(.05,.0,abs(r-12.6))+smoothstep(.03,.0,abs(r-13.5))*.5+smoothstep(.35,.0,abs(r-13.05))*step(.72,fract(a*19.1))*.35; float s=pow(.5+.5*cos(a-t*.35),12.); gl_FragColor=vec4(mix(vec3(.2,.38,1.),vec3(.5,.28,1.),.5+.5*cos(a))*l*(.35+s*2.2)*o,l*o); }' }); ringM.userData.own = true
  const ring = new THREE.Mesh(new THREE.RingGeometry(12, 14, 160, 1), ringM); ring.rotation.x = Math.PI / 2 - 0.12; scene.add(ring)

  let markers: Marker[] = [], labels: ((l: { id: string; x: number; y: number; v: number }[]) => void) | null = null, pick: ((id: string) => void) | null = null
  const pins = new THREE.Group(); e.group.add(pins)
  const pinM = (hq: boolean) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0 }, c: { value: new THREE.Color(hq ? '#ffd9a0' : '#a99bff') } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t,a; uniform vec3 c; varying vec2 u; void main(){ float d=length(u); float dot_=smoothstep(.2,.14,d); float f=fract(t*.45); float ring=smoothstep(.05,.0,abs(d-(.2+f*.75)))*(1.-f); float hold=smoothstep(.04,.0,abs(d-.42))*(.35+a); float g=exp(-d*d*9.)*.5; float v=dot_*2.4+ring*(.8+a)+hold+g; gl_FragColor=vec4(c*v,v); }' }); m.userData.own = true; return m }
  // start with the Gulf, Caucasus and Central Asia in view
  let yaw = 0, pitch = 0, tyaw = 0, tpitch = 0, dist = 1, tdist = 1, active: string | null = null, idle = 0, id = -1, lx = 0, ly = 0, moved = 0
  const toYaw = (lon: number) => -((lon + 90) * Math.PI) / 180, near = (a: number, b: number) => a + Math.round((b - a) / (2 * Math.PI)) * 2 * Math.PI
  yaw = tyaw = toYaw(52); pitch = tpitch = 0.5
  const el = ctx.canvas; el.style.touchAction = 'pan-y'; el.style.cursor = 'grab'
  const pointers = new Map<number, [number, number]>(); let pinch = 0
  const spread = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) }
  el.addEventListener('pointerdown', (ev) => { pointers.set(ev.pointerId, [ev.clientX, ev.clientY]); if (pointers.size === 2) pinch = spread(); id = ev.pointerId; lx = ev.clientX; ly = ev.clientY; moved = 0; el.setPointerCapture(id); el.style.cursor = 'grabbing' })
  el.addEventListener('pointermove', (ev) => {
    if (!pointers.has(ev.pointerId)) return
    pointers.set(ev.pointerId, [ev.clientX, ev.clientY])
    if (pointers.size === 2) { const s = spread(); tdist = THREE.MathUtils.clamp(tdist * (pinch / s), 0.5, 1.15); pinch = s }
    else { const k = 0.005 * dist; tyaw += (ev.clientX - lx) * k; tpitch = THREE.MathUtils.clamp(tpitch + (ev.clientY - ly) * k, -1.1, 1.2) }
    moved += Math.abs(ev.clientX - lx) + Math.abs(ev.clientY - ly); lx = ev.clientX; ly = ev.clientY; idle = -9; ctx.invalidate()
  })
  const ray = new THREE.Raycaster()
  const up = (ev: PointerEvent) => {
    pointers.delete(ev.pointerId); el.style.cursor = 'grab'; if (ev.pointerId === id) id = -1
    if (ev.type === 'pointerup' && moved < 6 && pick) {
      const b = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1), camera)
      const hit = ray.intersectObject(e.ball)[0]; if (!hit) return
      const p = e.group.worldToLocal(hit.point.clone()); let best = '', bd = 1.5
      markers.forEach((m) => { const d = p.distanceTo(geo(m.lat, m.lon, R)); if (d < bd) { bd = d; best = m.id } }); if (best) pick(best)
    }
  }
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
  const api: GlobeApi = {
    setMarkers(m) { markers = m; pins.clear(); m.forEach((x) => { const s = x.hq ? 1.5 : 1.05, p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), pinM(!!x.hq)); p.position.copy(geo(x.lat, x.lon, R * 1.004)); p.lookAt(p.position.clone().multiplyScalar(2)); p.userData.id = x.id; pins.add(p) }); ctx.invalidate() },
    focus(i) { active = i; const m = markers.find((x) => x.id === i); if (m) { tyaw = near(yaw, toYaw(m.lon)); tpitch = THREE.MathUtils.clamp((m.lat * Math.PI) / 180, -1, 1.1); tdist = Math.min(tdist, 0.72) } else tdist = 1; idle = m ? -1e9 : -2; ctx.invalidate() },
    zoom(d) { tdist = THREE.MathUtils.clamp(tdist * (d > 0 ? 0.8 : 1.25), 0.5, 1.15); ctx.invalidate() },
    onLabels(fn) { labels = fn }, onPick(fn) { pick = fn },
  }
  const v = new THREE.Vector3(), n = new THREE.Vector3()
  return {
    scene, camera, bloom: { strength: 0.3, radius: 0.5, threshold: 0.85 }, api: api as never,
    update(s) {
      const still = s.dt === 0
      idle += s.dt; if (idle > 0 && id < 0) tyaw += Math.sin(s.t * 0.12) * 0.0009
      const k = still ? 1 : 1 - Math.exp(-5 * s.dt)
      yaw += (tyaw - yaw) * k; pitch += (tpitch - pitch) * k; dist += (tdist - dist) * k
      e.group.rotation.y = yaw; root.rotation.x = pitch
      const fit = s.aspect < 1 ? 1 / s.aspect : 1
      camera.position.set(s.px * 0.8, -s.py * 0.5, 47 * dist * Math.min(1.6, fit)); camera.lookAt(0, 0, 0)
      e.tick(s.t); ringM.uniforms.t.value = s.t; ringM.uniforms.o.value = THREE.MathUtils.smoothstep(dist, 0.82, 0.98)
      root.updateMatrixWorld(true); camera.updateMatrixWorld()
      const out: { id: string; x: number; y: number; v: number }[] = []
      pins.children.forEach((p, i) => { const m = (p as THREE.Mesh).material as THREE.ShaderMaterial, on = p.userData.id === active ? 1 : 0; m.uniforms.t.value = s.t + i * 0.37; m.uniforms.a.value += (on - m.uniforms.a.value) * k; p.scale.setScalar(Math.max(0.55, dist) * (1 + m.uniforms.a.value * 0.35))
        p.getWorldPosition(v); n.copy(v).normalize(); const f = n.dot(camera.position.clone().sub(v).normalize()); v.project(camera); out.push({ id: p.userData.id, x: (v.x * 0.5 + 0.5) * s.width, y: (-v.y * 0.5 + 0.5) * s.height, v: THREE.MathUtils.smoothstep(f, 0.12, 0.4) }) })
      labels?.(out)
    },
  }
}
export default globe
