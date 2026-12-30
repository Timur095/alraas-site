'use client'
import Link from 'next/link'
import { useRef } from 'react'
import { path, type Lang, type Ui } from '@/lib/content'
import { motionOff } from '@/three/support'
import { Scene, type SceneHandle } from './Scene'
import { useProgress } from './useProgress'

export function Hero({ lang, t, second }: { lang: Lang; t: Ui; second: { title: string; lead: string } }) {
  const sec = useRef<HTMLElement>(null), sc = useRef<SceneHandle>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  useProgress(sec, (p) => {
    if (motionOff() || document.documentElement.dataset.gl === 'off') { a.current!.style.cssText = b.current!.style.cssText = ''; return }
    sc.current?.progress(p)
    const f = (x: number, u: number, v: number) => Math.min(1, Math.max(0, (x - u) / (v - u))), A = 1 - f(p, 0.12, 0.42), B = f(p, 0.55, 0.85)
    const put = (e: HTMLElement, o: number, y: number) => { e.style.opacity = String(o); e.style.transform = `translate3d(0,${y}px,0)`; e.style.visibility = o < 0.02 ? 'hidden' : 'visible' }
    put(a.current!, A, (1 - A) * -60); put(b.current!, B, (1 - B) * 60)
  })
  return (
    <section ref={sec} className="hero">
      <div className="hero-pin">
        <Scene ref={sc} id="hero" alt={t.heroAlt} posterTall="hero-tall" eager />
        <div className="hero-shade" />
        <div ref={a} className="wrap hero-a">
          <h1>{t.h1}</h1>
          <p>{t.sub}</p>
          <div className="acts"><Link className="btn big" href={path(lang, 'contact/')}>{t.offer}</Link><Link className="btn big ghost" href={path(lang, 'products/')}>{t.catalog}</Link></div>
        </div>
        <div ref={b} className="wrap hero-b"><h2 className="h2">{second.title}</h2><p>{second.lead}</p></div>
      </div>
    </section>
  )
}
