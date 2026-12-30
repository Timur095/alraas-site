/** Device checks kept apart from three.js so that unsupported devices never download the 3D code. */
export type Tier = 0 | 1 | 2
export type Support = { ok: boolean; tier: Tier; reason?: string }
let support: Support | null = null

/** Decides whether to run live 3D and at which starting quality. `?gfx=high|medium|low|off` overrides. */
export function detectSupport(): Support {
  if (support) return support
  const q = new URLSearchParams(location.search).get('gfx')
  if (q === 'off') return (support = { ok: false, tier: 0, reason: 'disabled' })
  const forced = q ? ({ low: 0, medium: 1, high: 2 } as Record<string, Tier>)[q] : undefined
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: forced === undefined })
  if (!probe) return (support = { ok: false, tier: 0, reason: 'webgl2' })
  const info = probe.getExtension('WEBGL_debug_renderer_info')
  const gpu = String(info ? probe.getParameter(info.UNMASKED_RENDERER_WEBGL) : '')
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  if (forced !== undefined) return (support = { ok: true, tier: forced })
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return (support = { ok: false, tier: 0, reason: 'software' })
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2) return (support = { ok: false, tier: 0, reason: 'device' })
  const mobile = matchMedia('(pointer: coarse)').matches
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4
  return (support = { ok: true, tier: mobile ? (weak ? 0 : 1) : weak ? 1 : 2 })
}


/** The visitor's own choice wins; otherwise the system "reduce motion" setting applies. */
export function motionOff() { const m = localStorage.getItem('motion'); return m ? m === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches }
export function setMotionOff(off: boolean) { localStorage.setItem('motion', off ? 'off' : 'on'); document.documentElement.classList.toggle('still', off); window.dispatchEvent(new Event('motionchange')) }
