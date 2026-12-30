import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { brandEnvironment } from './env'
import { detectSupport, motionOff, type Tier } from './support'

/**
 * One WebGL context for the whole site. Every <canvas> on the page is a cheap 2D canvas;
 * the shared renderer draws a scene off screen and the result is copied over. This avoids
 * the browser's limit on live WebGL contexts and shares geometry, materials and textures.
 */
export type { Tier }
export interface FrameState {
  t: number
  dt: number
  /** pointer relative to the canvas centre, -1..1, already smoothed */
  px: number
  py: number
  /** 0..1, smoothed */
  hover: number
  /** scroll progress set by the page, 0..1, smoothed */
  progress: number
  aspect: number
  width: number
  height: number
}
export interface Stage {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  update(s: FrameState): void
  /** null turns bloom off for the stage */
  bloom?: { strength: number; radius: number; threshold: number } | null
  /** transparent background */
  alpha?: boolean
  dispose?(): void
  /** extra controls the page can call (globe focus, zoom...) */
  api?: Record<string, (...a: never[]) => unknown>
}
export interface StageContext { tier: Tier; canvas: HTMLCanvasElement; renderer: THREE.WebGLRenderer; base: string; invalidate(): void }
export type StageFactory = (ctx: StageContext) => Stage | Promise<Stage>
export interface ViewOptions { priority?: 'hero' | 'card' | 'icon'; onReady?(stage: Stage): void; hoverTarget?: HTMLElement | null }

const lerp = THREE.MathUtils.damp
const MAX_DPR = [1, 1.25, 1.75]

class View {
  ctx: CanvasRenderingContext2D
  stage: Stage | null = null
  loading = false
  visible = false
  dead = false
  w = 0
  h = 0
  dirty = true
  state: FrameState = { t: 0, dt: 0, px: 0, py: 0, hover: 0, progress: 0, aspect: 1, width: 1, height: 1 }
  target = { px: 0, py: 0, hover: 0, progress: 0 }
  composer: EffectComposer | null = null
  bloomPass: UnrealBloomPass | null = null
  last = 0
  lost = 0
  constructor(public canvas: HTMLCanvasElement, public factory: StageFactory, public opts: ViewOptions) {
    this.ctx = canvas.getContext('2d', { alpha: true })!
  }
}

export class Engine {
  private static inst: Engine | null = null
  static get() { return (this.inst ??= new Engine()) }

  renderer: THREE.WebGLRenderer
  env: THREE.Texture
  tier: Tier
  paused = false
  base = '/3d/'
  private views = new Set<View>()
  private io: IntersectionObserver
  private ro: ResizeObserver
  private byEl = new Map<Element, View>()
  private raf = 0
  private queue: Promise<unknown> = Promise.resolve()
  private samples: number[] = []
  private cardTurn = 0
  private bufW = 0
  private bufH = 0

  private constructor() {
    this.tier = detectSupport().tier
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }))
    r.setPixelRatio(1)
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 1
    r.shadowMap.enabled = this.tier > 0
    r.shadowMap.type = THREE.PCFShadowMap
    this.env = brandEnvironment(r)
    this.io = new IntersectionObserver((es) => {
      for (const e of es) {
        const v = this.byEl.get(e.target)
        if (!v) continue
        v.visible = e.isIntersecting
        if (v.visible) this.load(v)
        else this.release(v)
      }
      this.wake()
    }, { rootMargin: '25% 0px' })
    this.ro = new ResizeObserver((es) => { for (const e of es) { const v = this.byEl.get(e.target); if (v) { this.measure(v); v.dirty = true } } this.wake() })
    window.addEventListener('pointermove', this.onPointer, { passive: true })
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.wake() })
    r.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.documentElement.dataset.gl = 'lost' })
    r.domElement.addEventListener('webglcontextrestored', () => { delete document.documentElement.dataset.gl; this.env = brandEnvironment(r); this.wake() })
    this.paused = motionOff()
    window.addEventListener('motionchange', () => { this.paused = motionOff(); for (const v of this.views) v.dirty = true; this.wake() })
  }

  add(canvas: HTMLCanvasElement, factory: StageFactory, opts: ViewOptions = {}) {
    const v = new View(canvas, factory, opts)
    this.views.add(v)
    this.byEl.set(canvas, v)
    this.measure(v)
    this.io.observe(canvas)
    this.ro.observe(canvas)
    const h = opts.hoverTarget ?? canvas
    const on = () => { v.target.hover = 1; this.wake() }
    const off = () => { v.target.hover = 0; this.wake() }
    h.addEventListener('pointerenter', on); h.addEventListener('pointerleave', off)
    h.addEventListener('focusin', on); h.addEventListener('focusout', off)
    return {
      setProgress: (p: number) => { if (v.target.progress !== p) { v.target.progress = p; v.dirty = true; this.wake() } },
      invalidate: () => { v.dirty = true; this.wake() },
      stage: () => v.stage,
      remove: () => {
        v.dead = true
        h.removeEventListener('pointerenter', on); h.removeEventListener('pointerleave', off)
        h.removeEventListener('focusin', on); h.removeEventListener('focusout', off)
        this.io.unobserve(canvas); this.ro.unobserve(canvas)
        this.byEl.delete(canvas); this.views.delete(v)
        this.release(v)
        if (v.stage) { disposeScene(v.stage.scene); v.stage.dispose?.(); v.stage = null }
      },
    }
  }

  private measure(v: View) {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR[this.tier]) * (v.opts.priority === 'icon' ? 1.2 : 1)
    const w = Math.max(1, Math.round(v.canvas.clientWidth * dpr)), h = Math.max(1, Math.round(v.canvas.clientHeight * dpr))
    if (w === v.w && h === v.h) return
    v.w = w; v.h = h
    v.composer?.setSize(w, h)
  }

  /** Scenes are built one at a time so that scrolling never triggers several builds in one frame. */
  private load(v: View) {
    if (v.stage || v.loading) return
    v.loading = true
    this.queue = this.queue.then(() => new Promise<void>((res) => requestAnimationFrame(() => res()))).then(async () => {
      if (v.dead) return
      if (!v.visible) { v.loading = false; return }
      const stage = await v.factory({ tier: this.tier, canvas: v.canvas, renderer: this.renderer, base: this.base, invalidate: () => { v.dirty = true; this.wake() } })
      if (v.dead) { disposeScene(stage.scene); return }
      stage.scene.environment ??= this.env
      if (!stage.alpha) stage.scene.background ??= new THREE.Color(0x050817)
      v.stage = stage
      v.state.progress = v.target.progress
      const parallel = this.renderer.compileAsync(stage.scene, stage.camera)
      await Promise.race([parallel, new Promise((r) => setTimeout(r, 4000))]).catch(() => {})
      v.loading = false; v.dirty = true
      this.wake()
    }).catch((e) => { v.loading = false; console.error('3D scene failed', e) })
  }

  private release(v: View) {
    v.composer?.passes.forEach((p) => p.dispose())
    v.composer?.dispose(); v.composer = null; v.bloomPass = null
  }

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    for (const v of this.views) {
      if (!v.visible) continue
      const r = v.canvas.getBoundingClientRect()
      v.target.px = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1)
      v.target.py = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1)
    }
  }

  wake() { if (!this.raf) this.raf = requestAnimationFrame(this.tick) }

  private tick = (now: number) => {
    this.raf = 0
    if (document.hidden) return
    const live = [...this.views].filter((v) => v.visible && v.stage && !v.loading && onScreen(v.canvas))
    const cards = live.filter((v) => v.opts.priority === 'card')
    this.cardTurn++
    let drew = 0
    for (const v of live) {
      if (v.opts.priority === 'card' && !v.dirty && v.target.hover === 0 && cards.length > 1 && cards[this.cardTurn % cards.length] !== v) continue
      if (this.paused && !v.dirty) continue
      this.draw(v, now); drew++
    }
    if (drew && !this.paused) this.adapt(now)
    if (live.length && !this.paused) this.wake()
    else if (live.some((v) => v.dirty)) this.wake()
  }

  private draw(v: View, now: number) {
    const st = v.stage!, s = v.state
    const first = v.last === 0
    const dt = Math.min(0.06, (now - v.last) / 1000 || 0.016)
    v.last = now
    if (this.paused) { s.dt = 0; s.progress = v.target.progress; s.px = s.py = 0; s.hover = v.target.hover }
    else {
      s.dt = dt; s.t += dt
      s.px = lerp(s.px, v.target.px, 3, dt); s.py = lerp(s.py, v.target.py, 3, dt)
      s.hover = lerp(s.hover, v.target.hover, 5, dt); s.progress = lerp(s.progress, v.target.progress, 6, dt)
    }
    v.dirty = false
    s.width = v.canvas.clientWidth; s.height = v.canvas.clientHeight; s.aspect = v.w / v.h
    if (st.camera.aspect !== s.aspect) { st.camera.aspect = s.aspect; st.camera.updateProjectionMatrix() }
    st.update(s)
    const r = this.renderer
    if (v.w > this.bufW || v.h > this.bufH) {
      this.bufW = Math.max(this.bufW, v.w); this.bufH = Math.max(this.bufH, v.h)
      r.setSize(this.bufW, this.bufH, false)
    }
    r.setViewport(0, 0, v.w, v.h)
    r.setClearColor(0x050817, st.alpha ? 0 : 1)
    if (st.bloom && this.tier > 0) {
      if (!v.composer) {
        const rt = new THREE.WebGLRenderTarget(v.w, v.h, { type: THREE.HalfFloatType, samples: this.tier === 2 ? 4 : 2 })
        v.composer = new EffectComposer(r, rt)
        v.composer.setPixelRatio(1); v.composer.setSize(v.w, v.h)
        v.composer.addPass(new RenderPass(st.scene, st.camera))
        v.bloomPass = new UnrealBloomPass(new THREE.Vector2(v.w / 2, v.h / 2), st.bloom.strength, st.bloom.radius, st.bloom.threshold)
        v.composer.addPass(v.bloomPass)
        v.composer.addPass(new OutputPass())
      }
      v.composer.render(dt)
    } else {
      r.setRenderTarget(null); r.clear(); r.render(st.scene, st.camera)
    }
    if (v.canvas.width !== v.w || v.canvas.height !== v.h) { v.canvas.width = v.w; v.canvas.height = v.h }
    else if (st.alpha) v.ctx.clearRect(0, 0, v.w, v.h)
    v.ctx.drawImage(r.domElement, 0, this.bufH - v.h, v.w, v.h, 0, 0, v.w, v.h)
    if (first) { v.canvas.dataset.ready = '1'; v.opts.onReady?.(st) }
  }

  /** Lowers quality when the device cannot hold a comfortable frame rate. */
  private lastFrame = 0
  private adapt(now: number) {
    const d = now - this.lastFrame
    this.lastFrame = now
    if (d > 400 || new URLSearchParams(location.search).has('gfx')) return
    this.samples.push(d)
    if (this.samples.length < 90) return
    const sorted = [...this.samples].sort((a, b) => a - b), median = sorted[45]
    this.samples = []
    if (median > 30 && this.tier > 0) {
      this.tier = (this.tier - 1) as Tier
      if (this.tier === 0) this.renderer.shadowMap.autoUpdate = false
      for (const v of this.views) { this.release(v); this.measure(v); v.dirty = true }
    }
  }
}

function onScreen(c: HTMLCanvasElement) {
  const r = c.getBoundingClientRect()
  return r.bottom > -40 && r.top < innerHeight + 40 && r.width > 0
}

export function disposeScene(scene: THREE.Object3D) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh
    m.geometry?.dispose()
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose()
    if ((o as THREE.Light).isLight) (o as THREE.DirectionalLight).shadow?.dispose?.()
    // materials and textures from the shared library stay cached; scene-only ones are flagged
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
    mats.forEach((x) => { if (x.userData.own) x.dispose() })
  })
}
