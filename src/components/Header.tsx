'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { path, type Lang, type Ui } from '@/lib/content'

export function Header({ lang, t }: { lang: Lang; t: Ui }) {
  const [open, setOpen] = useState(false), pn = usePathname() ?? '/'
  const raw = pn.replace(/^\/ru(?=\/|$)/, '').replace(/^\//, ''), rest = raw.startsWith('_not') || raw.startsWith('404') ? '' : raw, other: Lang = lang === 'ru' ? 'en' : 'ru'
  const items: [string, string, string][] = [['', t.home, ''], ['products/', t.products, 'products'], ['about/', t.about, 'about'], ['#advantages', t.adv, '-'], ['#geography', t.geo, '-'], ['contact/', t.contact, 'contact']]
  useEffect(() => { setOpen(false) }, [pn])
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); document.getElementById('nav-toggle')?.focus() } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [open])
  return (
    <header className="top">
      <div className="bar">
        <Link className="brand" href={path(lang)} aria-label="Al Raas Commodities Trading FZCO"><img src="/img/emblem.webp" alt="" width={27} height={43} /><img className="wm" src="/img/wordmark.webp" alt="" width={126} height={21} /></Link>
        <nav id="nav" className={open ? 'nav open' : 'nav'} aria-label={t.menu}>
          <ul>{items.map(([h, n, k]) => { const cur = k === '' ? rest === '' : rest.startsWith(k); return <li key={h}><Link href={path(lang, h)} aria-current={cur ? 'page' : undefined} onClick={() => setOpen(false)}>{n}</Link></li> })}</ul>
          <Link className="btn nav-cta" href={path(lang, 'contact/')} onClick={() => setOpen(false)}>{t.offer}</Link>
        </nav>
        <div className="lang" role="group" aria-label="Language">
          {(['ru', 'en'] as Lang[]).map((l) => l === lang ? <span key={l} aria-current="true">{l.toUpperCase()}</span> : <a key={l} href={path(other, rest)} hrefLang={l} lang={l}>{l.toUpperCase()}</a>)}
        </div>
        <Link className="btn bar-cta" href={path(lang, 'contact/')}>{t.offerShort}</Link>
        <button id="nav-toggle" className="burger" type="button" aria-expanded={open} aria-controls="nav" aria-label={open ? t.close : t.menu} onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
    </header>
  )
}
