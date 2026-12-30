'use client'
import { useCallback, useRef, useState } from 'react'
import type { Stage } from '@/three/engine'
import type { GlobeApi } from '@/three/scenes/globe'
import { REGIONS, type Lang, type Ui } from '@/lib/content'
import { Scene } from './Scene'

export function Globe({ lang, t }: { lang: Lang; t: Ui }) {
  const [on, set] = useState<string | null>(null), api = useRef<GlobeApi | null>(null), lab = useRef<Record<string, HTMLSpanElement | null>>({})
  const pick = useCallback((id: string | null) => { set((p) => { const n = p === id ? null : id; api.current?.focus(n); return n }) }, [])
  const ready = useCallback((s: Stage) => {
    const g = s.api as unknown as GlobeApi; api.current = g
    g.setMarkers(REGIONS.map((r) => ({ id: r.id, lat: r.lat, lon: r.lon, hq: 'hq' in r })))
    g.onLabels((l) => l.forEach((x) => { const e = lab.current[x.id]; if (e) { e.style.transform = `translate(${x.x.toFixed(1)}px,${x.y.toFixed(1)}px)`; e.style.opacity = String(x.v) } }))
    g.onPick((id) => { set(id); g.focus(id) })
  }, [])
  return (
    <section className="geo" id="geography">
      <div className="wrap geo-in">
        <div className="geo-side">
          <h2 className="h2" data-reveal>{t.geoTitle}</h2>
          <p data-reveal>{t.geoText}</p>
          <ul data-reveal>{REGIONS.map((r) => <li key={r.id}><button type="button" className={'hq' in r ? 'hq' : ''} aria-pressed={on === r.id} onClick={() => pick(r.id)}>{r[lang]}</button></li>)}</ul>
          <p className="note" data-reveal>{t.geoNote}</p>
        </div>
        <div className="geo-globe">
          <Scene id="globe" alt={t.geoTitle} onStage={ready} />
          <div className="labels" aria-hidden>{REGIONS.map((r) => <span key={r.id} ref={(e) => { lab.current[r.id] = e }} className={`${'hq' in r ? 'hq ' : ''}${on === r.id ? 'on ' : ''}s-${r.side}`}><b>{r[lang]}</b></span>)}</div>
          <div className="zoom"><button type="button" aria-label={t.zoomIn} onClick={() => api.current?.zoom(1)}>+</button><button type="button" aria-label={t.zoomOut} onClick={() => api.current?.zoom(-1)}>−</button>{on && <button type="button" className="rst" onClick={() => pick(on)}>{t.reset}</button>}</div>
        </div>
      </div>
    </section>
  )
}
