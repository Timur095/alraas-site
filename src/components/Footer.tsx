import Link from 'next/link'
import { LINKEDIN, PHONE, PHONE_HREF, path, type Content, type Lang, type Slug, type Ui } from '@/lib/content'
import { MotionToggle } from './MotionToggle'
export function Footer({ lang, t, c }: { lang: Lang; t: Ui; c: Content }) {
  return (
    <footer className="foot">
      <div className="wrap foot-top">
        <div className="foot-brand"><img src="/img/logo-light.webp" alt="Al Raas Commodities Trading FZCO" width={238} height={117} loading="lazy" /><p>{c.footer.tag}</p></div>
        <address><p>{t.addr}<br />P.O. Box 449115</p><p><a href={PHONE_HREF}>{PHONE}</a><br /><Link href={path(lang, 'contact/')}>{t.send}</Link><br /><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a></p></address>
      </div>
      <nav className="wrap foot-cats" aria-label={t.products}>
        {c.categories.map((k) => <div key={k.id}><h2><Link href={path(lang, `products/#${k.id}`)}>{k.name}</Link></h2><ul>{k.products.map((s) => <li key={s}><Link href={path(lang, `products/${s}/`)}>{c.products[s as Slug].short}</Link></li>)}</ul></div>)}
      </nav>
      <div className="wrap foot-legal"><p>© Al Raas Commodities Trading FZCO. {t.rights}</p><p>{t.assets}</p><MotionToggle stop={t.motionStop} play={t.motionPlay} /></div>
    </footer>
  )
}
