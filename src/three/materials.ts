import * as THREE from 'three'

/** Shared material and texture library. Everything is created once, on first use. */
const cache = new Map<string, unknown>()
export function once<T>(k: string, f: () => T): T { if (!cache.has(k)) cache.set(k, f()); return cache.get(k) as T }

export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

export function canvasTex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) {
  return once('ct:' + key, () => {
    const c = document.createElement('canvas'); c.width = w; c.height = h
    draw(c.getContext('2d')!)
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    return t
  })
}

const loader = new THREE.TextureLoader()
export function tex(url: string, srgb: boolean, onLoad?: () => void) {
  return once('t:' + url, () => {
    const t = loader.load(url, onLoad); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    return t
  })
}

/** Normal map from a height function drawn on a canvas. */
export function normalTex(key: string, w: number, h: number, height: (x: number, y: number) => number, strength = 2) {
  return once('nt:' + key, () => {
    const d = new Uint8Array(w * h * 4)
    const at = (x: number, y: number) => height(((x + w) % w) / w, ((y + h) % h) / h)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength, dy = (at(x, y - 1) - at(x, y + 1)) * strength
      const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4
      d[i] = (dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255
    }
    const t = new THREE.DataTexture(d, w, h); t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true
    return t
  })
}

/** streaky roughness, used by every rolled or cast metal */
const brushed = () => canvasTex('brushed', 512, 512, (c) => {
  const r = rng(4); c.fillStyle = '#8a8a8a'; c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 2600; i++) { const v = 80 + r() * 150; c.fillStyle = `rgba(${v},${v},${v},.16)`; c.fillRect(r() * 512, r() * 512, 40 + r() * 300, 0.6 + r()) }
  for (let i = 0; i < 60; i++) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 60); const v = r() > 0.5 ? 200 : 50; g.addColorStop(0, `rgba(${v},${v},${v},.13)`); g.addColorStop(1, 'transparent'); c.save(); c.translate(r() * 512, r() * 512); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); c.restore() }
}, false)

const M = (key: string, p: THREE.MeshStandardMaterialParameters) => once('m:' + key, () => new THREE.MeshStandardMaterial(p))
const glow = (key: string, color: string, k: number) => once('g:' + key, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }))

export const mat = {
  steel: () => M('steel', { color: '#b9c2d6', metalness: 1, roughness: 0.42, roughnessMap: brushed() }),
  steelDark: () => M('steelDark', { color: '#5d6886', metalness: 1, roughness: 0.55, roughnessMap: brushed() }),
  polished: () => M('polished', { color: '#dde4f5', metalness: 1, roughness: 0.2, roughnessMap: brushed() }),
  alu: () => M('alu', { color: '#e3e8f2', metalness: 1, roughness: 0.44, roughnessMap: brushed() }),
  copper: () => M('copper', { color: '#e08a55', metalness: 1, roughness: 0.4, roughnessMap: brushed() }),
  zinc: () => M('zinc', { color: '#a9b4c9', metalness: 1, roughness: 0.6, roughnessMap: brushed() }),
  rusty: () => M('rusty', { color: '#7a5a50', metalness: 0.6, roughness: 0.75 }),
  structure: () => M('structure', { color: '#27345f', metalness: 0.65, roughness: 0.5 }),
  structureDark: () => M('structureDark', { color: '#131b38', metalness: 0.5, roughness: 0.6 }),
  paintBlue: () => M('paintBlue', { color: '#2446a6', metalness: 0.35, roughness: 0.38 }),
  paintViolet: () => M('paintViolet', { color: '#50309c', metalness: 0.35, roughness: 0.4 }),
  paintWhite: () => M('paintWhite', { color: '#d5dcf0', metalness: 0.15, roughness: 0.48 }),
  paintAmber: () => M('paintAmber', { color: '#e09a3c', metalness: 0.3, roughness: 0.45 }),
  hullRed: () => M('hullRed', { color: '#7d2a3a', metalness: 0.25, roughness: 0.55 }),
  rubber: () => M('rubber', { color: '#0c0f1a', metalness: 0, roughness: 0.85 }),
  concrete: () => M('concrete', { color: '#4d5778', metalness: 0, roughness: 0.9 }),
  dark: () => M('dark', { color: '#0b1124', metalness: 0.3, roughness: 0.7 }),
  wood: () => M('wood', { color: '#8a6a4c', metalness: 0, roughness: 0.85 }),
  glass: () => once('m:glass', () => new THREE.MeshPhysicalMaterial({ color: '#cfdcff', metalness: 0, roughness: 0.06, transparent: true, opacity: 0.24, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false })),
  plastic: () => once('m:plastic', () => new THREE.MeshPhysicalMaterial({ color: '#dfe8ff', metalness: 0, roughness: 0.35, transparent: true, opacity: 0.2, depthWrite: false, envMapIntensity: 1.2 })),
  glowBlue: () => glow('blue', '#4f7bff', 2.6),
  glowViolet: () => glow('violet', '#8d55ff', 2.6),
  glowSoft: () => glow('soft', '#a99bff', 1.5),
  glowWarm: () => glow('warm', '#ffc27a', 2.6),
  glowRed: () => glow('red', '#ff5a4a', 2.6),
  glowWhite: () => glow('white', '#eaf0ff', 2.2),
}

/** Facade: dark glass by day, lit windows by night. UVs are in metres, one tile is 8x8 bays. */
export const facade = (variant: 0 | 1 | 2 = 0) => once('facade' + variant, () => {
  const draw = (lit: boolean) => (c: CanvasRenderingContext2D) => {
    const r = rng(91 + variant); c.fillStyle = lit ? '#000' : '#141d3d'; c.fillRect(0, 0, 256, 256)
    const n = 8, s = 256 / n
    for (let y = 0; y < n * 2; y++) for (let x = 0; x < n; x++) {
      const on = r() < [0.42, 0.3, 0.55][variant], warm = r() < 0.62, k = 0.35 + r() * 0.65
      const X = x * s + 3, Y = y * s / 2 + 3, W = s - 6, H = s / 2 - 6
      if (!lit) { c.fillStyle = `hsl(${226 + r() * 16} 45% ${13 + r() * 9}%)`; c.fillRect(X, Y, W, H) }
      else if (on) { c.fillStyle = warm ? `rgba(255,196,128,${k})` : `rgba(150,176,255,${k})`; c.fillRect(X, Y, W, H) }
    }
  }
  return new THREE.MeshStandardMaterial({
    map: canvasTex('fc' + variant, 256, 256, draw(false)), emissiveMap: canvasTex('fe' + variant, 256, 256, draw(true)),
    emissive: '#ffffff', emissiveIntensity: 1.25, metalness: 0.6, roughness: 0.32,
  })
})

/** Corrugated container wall */
export const container = () => once('container', () => new THREE.MeshStandardMaterial({
  color: '#ffffff', metalness: 0.45, roughness: 0.46,
  normalMap: normalTex('corr', 64, 4, (x) => { const p = (x * 8) % 1; return Math.min(1, Math.max(0, (Math.abs(p - 0.5) - 0.12) * 6)) }, 0.9),
}))

export const pbr = (base: string, name: string, repeat: number, p: THREE.MeshStandardMaterialParameters = {}, onLoad?: () => void) => once(`pbr:${name}:${repeat}:${JSON.stringify(p.color ?? '')}`, () => {
  const m = new THREE.MeshStandardMaterial({ ...p })
  const l = (x: string, srgb: boolean, k: 'map' | 'normalMap' | 'roughnessMap') => loader.load(`${base}${name}_${x}.webp`, (t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace
    m[k] = t; m.needsUpdate = true; onLoad?.()
  })
  l('d', true, 'map'); l('n', false, 'normalMap'); l('r', false, 'roughnessMap')
  return m
})

export const glowSprite = () => canvasTex('glow', 64, 64, (c) => {
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.65)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = g; c.fillRect(0, 0, 64, 64)
})
