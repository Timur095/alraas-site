'use client'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { motionOff } from '@/three/support'
/** Staggered reveal of [data-reveal] items below the fold. Uses CSS transitions, so it stays on time even while 3D is loading. */
export function Effects() {
  const pn = usePathname()
  useEffect(() => {
    if (motionOff()) return
    const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter((e) => e.getBoundingClientRect().top > innerHeight * 0.95)
    els.forEach((e) => e.classList.add('rv'))
    const show = (e: Element, i = 0) => { const h = e as HTMLElement; h.style.setProperty('--d', `${i * 80}ms`); h.classList.add('in'); setTimeout(() => { h.classList.remove('rv', 'in'); h.style.removeProperty('--d') }, 1000 + i * 80) }
    const io = new IntersectionObserver((es) => { let i = 0; for (const e of es) if (e.isIntersecting || e.boundingClientRect.top < 0) { io.unobserve(e.target); show(e.target, e.isIntersecting ? i++ : 0) } }, { rootMargin: '0px 0px -8% 0px' })
    els.forEach((e) => io.observe(e))
    const off = () => els.forEach((e) => e.classList.remove('rv', 'in'))
    // keyboard focus must never land on something invisible
    const foc = (e: FocusEvent) => { const p = (e.target as Element).closest('.rv:not(.in)'); if (p) { io.unobserve(p); show(p) } }
    addEventListener('focusin', foc); addEventListener('motionchange', off)
    return () => { io.disconnect(); off(); removeEventListener('focusin', foc); removeEventListener('motionchange', off) }
  }, [pn])
  return null
}
