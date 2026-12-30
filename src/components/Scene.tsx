'use client'
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import type { SceneId } from '@/three/scenes'
import type { Stage } from '@/three/engine'
import { detectSupport } from '@/three/support'

export interface SceneHandle { progress(p: number): void }
interface Props { id: SceneId; alt: string; poster?: string; posterTall?: string; eager?: boolean; priority?: 'hero' | 'card' | 'icon'; orbit?: boolean; shift?: boolean; icon?: string; className?: string; ref?: Ref<SceneHandle>; onStage?: (s: Stage) => void }

/** Poster first, live 3D on top once the section is near and the device can run it. */
export function Scene({ id, alt, poster, posterTall, eager, priority = 'hero', orbit, shift, icon, className = '', ref, onStage }: Props) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), prog = useRef(0), view = useRef<{ setProgress(p: number): void; remove(): void } | null>(null), cb = useRef(onStage)
  cb.current = onStage
  useImperativeHandle(ref, () => ({ progress(p) { prog.current = p; view.current?.setProgress(p) } }), [])
  useEffect(() => {
    let dead = false
    const start = async () => {
      if (dead || !detectSupport().ok) { document.documentElement.dataset.gl = 'off'; return }
      const [{ Engine }, { SCENES }] = await Promise.all([import('@/three/engine'), import('@/three/scenes')])
      const { default: factory } = await SCENES[id]()
      if (dead || !cv.current) return
      const v = Engine.get().add(cv.current, factory, { priority, hoverTarget: cv.current.closest<HTMLElement>('[data-card]'), onReady: (s) => { box.current?.classList.add('live'); cb.current?.(s) } })
      v.setProgress(prog.current); view.current = v
    }
    let idle = 0
    const io = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return
      io.disconnect()
      if (eager && 'requestIdleCallback' in window) idle = requestIdleCallback(() => void start(), { timeout: 1200 }); else void start()
    }, { rootMargin: '60% 0px' })
    io.observe(box.current!)
    return () => { dead = true; io.disconnect(); if (idle) cancelIdleCallback(idle); view.current?.remove(); view.current = null }
  }, [id, priority, eager])
  const src = poster === '' ? null : `/3d/poster/${poster ?? id}.webp`
  return (
    <div ref={box} className={`scene ${className}`}>
      {src && <picture>{posterTall && <source media="(max-aspect-ratio: 4/5)" srcSet={`/3d/poster/${posterTall}.webp`} />}<img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" /></picture>}
      <canvas ref={cv} aria-hidden data-orbit={orbit ? '' : undefined} data-shift={shift ? '1' : undefined} data-icon={icon} />
    </div>
  )
}
