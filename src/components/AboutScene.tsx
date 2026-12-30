'use client'
import { useRef } from 'react'
import { motionOff } from '@/three/support'
import { Scene, type SceneHandle } from './Scene'
import { useProgress } from './useProgress'
export function AboutScene({ alt, eager }: { alt: string; eager?: boolean }) {
  const b = useRef<HTMLDivElement>(null), s = useRef<SceneHandle>(null)
  useProgress(b, (p) => { if (!motionOff()) s.current?.progress(p) }, eager ? 'top top' : 'top bottom', 'bottom top')
  return <div ref={b} className="about-scene"><Scene ref={s} id="about" alt={alt} eager={eager} /></div>
}
