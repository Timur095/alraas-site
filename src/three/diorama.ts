import * as THREE from 'three'
import type { FrameState, StageContext } from './engine'
import { mat, pbr } from './materials'

/**
 * Orbit-style camera for product scenes: drifts on its own, follows the cursor, swings on hover,
 * and can be dragged when the canvas carries data-orbit.
 */
export function orbitCam(ctx: StageContext, camera: THREE.PerspectiveCamera, o: { target: [number, number, number]; r: number; az: number; el: number; fov?: number; swing?: number; hoverIn?: number; narrow?: number; minAz?: number; maxAz?: number; shift?: number }) {
  camera.fov = o.fov ?? 32; camera.near = 0.1; camera.far = 400; camera.updateProjectionMatrix()
  let drag = 0, dragEl = 0, vel = 0, id = -1, lx = 0, ly = 0
  const el = ctx.canvas
  if (el.dataset.orbit !== undefined) {
    el.style.touchAction = 'pan-y'; el.style.cursor = 'grab'
    el.addEventListener('pointerdown', (e) => { id = e.pointerId; lx = e.clientX; ly = e.clientY; el.setPointerCapture(id); el.style.cursor = 'grabbing' })
    el.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; vel = (e.clientX - lx) * 0.005; drag += vel; if (e.pointerType !== 'touch') dragEl = THREE.MathUtils.clamp(dragEl + (e.clientY - ly) * 0.003, -0.16, 0.45); lx = e.clientX; ly = e.clientY; ctx.invalidate() })
    const end = () => { id = -1; el.style.cursor = 'grab' }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end)
  }
  const T = new THREE.Vector3()
  return (s: FrameState) => {
    if (id < 0) { drag += vel; vel *= 0.92; if (o.minAz !== undefined) { const lim = THREE.MathUtils.clamp(drag, o.minAz, o.maxAz!); drag += (lim - drag) * 0.08 } }
    const narrow = THREE.MathUtils.clamp((1.5 - s.aspect) / 1, 0, 1)
    const az = o.az + drag + Math.sin(s.t * 0.16) * 0.07 + s.px * 0.12 + s.hover * (o.swing ?? 0.3) + (s.progress - 0) * 0.25
    const e = o.el + dragEl - s.py * 0.05 + s.hover * 0.04
    const r = o.r * (1 + narrow * (o.narrow ?? 0.55)) * (1 - s.hover * (o.hoverIn ?? 0.1))
    T.set(...o.target)
    camera.position.set(T.x + Math.sin(az) * Math.cos(e) * r, T.y + Math.sin(e) * r, T.z + Math.cos(az) * Math.cos(e) * r)
    camera.lookAt(T)
    if (o.shift && s.aspect > 1.25) camera.setViewOffset(s.width, s.height, -s.width * o.shift, 0, s.width, s.height); else if (camera.view) camera.clearViewOffset()
  }
}

/** Backdrop: fog, gradient dome and a worn concrete floor */
export function studio(ctx: StageContext, scene: THREE.Scene, o: { fog: [number, number]; floor?: number; repeat?: number; tint?: string; glow?: string; floorColor?: string }) {
  scene.fog = new THREE.Fog('#070c22', o.fog[0], o.fog[1])
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(o.tint ?? '#0a1236') }, g: { value: new THREE.Color(o.glow ?? '#2a1a7a') } },
    vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 a,g; varying vec3 p; void main(){ float h=p.y; vec3 c=mix(a,vec3(.0025,.004,.014),smoothstep(-.02,.55,h)); c+=g*exp(-abs(h)*6.)*(.35+.5*sin(p.x*2.+1.)); gl_FragColor=vec4(c*.55,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })
  m.userData.own = true
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(200, 24, 12), m))
  if (o.floor) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(o.floor, o.floor), pbr(ctx.base, 'concrete_floor_worn_001', o.repeat ?? o.floor / 6, { color: o.floorColor ?? '#77809c', metalness: 0.25, roughness: 0.62, envMapIntensity: 0.9 }, ctx.invalidate))
    f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f)
  }
}

/** Freezes a light's shadow map after the first frames: nothing in the scene that casts shadows moves. */
export function freezeShadow(l: THREE.DirectionalLight) { l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; return () => { l.shadow.needsUpdate = true } }
export { mat }
