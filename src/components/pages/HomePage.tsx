import Link from 'next/link'
import { get, path, ui, type Lang } from '@/lib/content'
import { Hero } from '../Hero'
import { Process } from '../Process'
import { Globe } from '../Globe'
import { AboutScene } from '../AboutScene'
import { Advantages, Catalog, Enquiry, Values } from '../Blocks'
export function HomePage({ lang }: { lang: Lang }) {
  const c = get(lang), t = ui(lang)
  return <>
    <Hero lang={lang} t={t} second={c.hero} />
    <Catalog lang={lang} />
    <Process title={c.steps.title} items={c.steps.items} />
    <Advantages lang={lang} />
    <Globe lang={lang} t={t} />
    <section className="abt" id="about"><AboutScene alt="" /><div className="wrap abt-in"><div className="abt-t"><h2 className="h2" data-reveal>{c.aboutTeaser.title}</h2><p data-reveal>{c.aboutTeaser.text}</p><Link className="btn ghost" data-reveal href={path(lang, 'about/')}>{t.about}</Link></div></div><div className="wrap"><Values lang={lang} /></div></section>
    <Enquiry lang={lang} head={c.cta} />
  </>
}
