'use client'
import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
export function useProgress(ref: RefObject<HTMLElement | null>, fn: (p: number) => void, start = 'top top', end = 'bottom bottom') {
  useEffect(() => {
    const s = ScrollTrigger.create({ trigger: ref.current, start, end, onUpdate: (x) => fn(x.progress), onRefresh: (x) => fn(x.progress) })
    return () => s.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
