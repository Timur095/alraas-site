'use client'
import { useRef, useState } from 'react'
import { motionOff } from '@/three/support'
import { Scene, type SceneHandle } from './Scene'
import { useProgress } from './useProgress'

export function Process({ title, items }: { title: string; items: { h: string; p: string }[] }) {
  const sec = useRef<HTMLElement>(null), sc = useRef<SceneHandle>(null), [n, set] = useState(0)
  useProgress(sec, (p) => { const i = Math.min(3, Math.round(p * 3)); set(i); sc.current?.progress(motionOff() ? i / 3 : p) })
  const go = (i: number) => { const e = sec.current!, r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i / 3) + 1, behavior: motionOff() ? 'auto' : 'smooth' }) }
  return (
    <section ref={sec} className="proc">
      <div className="proc-pin">
        <Scene ref={sc} id="process" alt="" />
        <div className="proc-shade" />
        <div className="wrap proc-in">
          <h2 className="h2">{title}</h2>
          <ol>{items.map((s, i) => <li key={s.h} className={i === n ? 'on' : i < n ? 'done' : ''}><button type="button" aria-current={i === n ? 'step' : undefined} onClick={() => go(i)}><b>{i + 1}</b>{s.h}</button><div><p>{s.p}</p></div></li>)}</ol>
        </div>
      </div>
    </section>
  )
}
