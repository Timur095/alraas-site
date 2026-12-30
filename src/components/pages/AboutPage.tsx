import Link from 'next/link'
import { PHONE, PHONE_HREF, get, path, ui, type Lang } from '@/lib/content'
import { AboutScene } from '../AboutScene'
import { Globe } from '../Globe'
import { Values } from '../Blocks'
type B = { t: string; text?: string; items?: string[][] }
export function AboutPage({ lang }: { lang: Lang }) {
  const c = get(lang), t = ui(lang), a = c.about
  return <>
    <section className="about-h"><AboutScene alt="" eager /><div className="prod-shade" /><div className="wrap prod-hi"><h1 className="h1">{a.h1}</h1><p>{a.lead}</p></div></section>
    {a.blocks.map((b) => <section key={b.h} className="wrap split"><h2 className="h2" data-reveal>{b.h}</h2><div>{(b.body as B[]).map((x, i) => x.t === 'ul' ? <ul key={i} className="defs">{x.items!.map(([h, s]) => <li key={s} data-reveal>{h && <strong>{h.replace(/[:.]$/, '')}</strong>}<span>{((r) => r.charAt(0).toUpperCase() + r.slice(1))(h ? s.slice(h.length).trim() : s)}</span></li>)}</ul> : <p key={i} data-reveal>{x.text}</p>)}</div></section>)}
    <section className="wrap split"><h2 className="h2" data-reveal>{a.what.title}</h2><ol className="what">{a.what.items.map((x) => <li key={x} data-reveal>{x}</li>)}</ol></section>
    <Globe lang={lang} t={t} />
    <section className="wrap"><Values lang={lang} /></section>
    <section className="wrap"><div className="need two"><div><h2 className="h2">{a.partners.title}</h2><p>{a.partners.text}</p><Link className="btn big" href={path(lang, 'contact/?type=partner')}>{t.partner}</Link></div><ul>{a.partners.items.map((x) => <li key={x}>{x}</li>)}</ul></div></section>
    <section className="wrap split"><h2 className="h2">{t.details2}</h2><dl className="req"><dt>Al Raas Commodities Trading FZCO</dt><dd>{t.addr}, P.O. Box 449115</dd><dt>{t.phone}</dt><dd><a href={PHONE_HREF}>{PHONE}</a></dd></dl></section>
  </>
}
