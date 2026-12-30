import Link from 'next/link'
import { ADV, CAT_SCENE, LINKEDIN, PHONE, PHONE_HREF, get, path, ui, type Content, type Lang, type Slug } from '@/lib/content'
import { Scene } from './Scene'
import { EnquiryForm, type FormData_ } from './EnquiryForm'

const brief = (c: Content, name: string, i: number) => { const li = c.about.blocks[0].body.find((b) => b.t === 'ul') as { items: string[][] } | undefined; const x = li?.items.find(([h]) => h.replace(':', '') === name || h.startsWith(name)) ?? li?.items[i]; const s = x![1].slice(x![0].length).trim(); return s[0].toUpperCase() + s.slice(1) }
export function Catalog({ lang }: { lang: Lang }) {
  const c = get(lang), t = ui(lang)
  return (
    <section className="cat" id="products"><div className="wrap">
      <div className="sec-head"><h2 className="h2" data-reveal>{c.intro}</h2><Link className="lnk" data-reveal href={path(lang, 'products/')}>{t.allProducts}</Link></div>
      <div className="bento">{c.categories.map((k, i) => (
        <article key={k.id} className="card" data-card data-reveal>
          <Scene id={CAT_SCENE[k.id]} alt={k.name} priority="card" />
          <div className="card-b">
            <h3 className="h3"><Link href={path(lang, `products/#${k.id}`)}>{k.name}</Link></h3>
            <p>{brief(c, k.name, i)}</p>
            <ul>{k.products.map((s) => <li key={s}><Link href={path(lang, `products/${s}/`)}>{c.products[s as Slug].short}</Link></li>)}</ul>
            <div className="acts"><Link className="btn sm" href={path(lang, `contact/?category=${k.id}`)}>{t.offer}<span className="sr">: {k.name}</span></Link><Link className="lnk" href={path(lang, `products/#${k.id}`)}>{t.more}<span className="sr">: {k.name}</span></Link></div>
          </div>
        </article>))}</div>
    </div></section>
  )
}
export function Advantages({ lang }: { lang: Lang }) {
  const a = get(lang).advantages
  return <section className="adv" id="advantages"><div className="wrap adv-g"><h2 className="h2" data-reveal>{a.title}</h2>{a.items.map((x, i) => <div key={x.h} className="glass" data-card data-reveal><Scene id="icons" icon={ADV[i]} alt="" poster={'icon-' + ADV[i]} priority="icon" className="ico" /><h3>{x.h}</h3><p>{x.p}</p></div>)}</div></section>
}
export function Values({ lang }: { lang: Lang }) { const v = get(lang).values; return <div className="vals"><h2 className="h3" data-reveal>{v.title}</h2><ul>{v.items.map((x) => <li key={x.h} data-reveal><h3>{x.h}</h3><p>{x.p}</p></li>)}</ul></div> }
export const formData = (lang: Lang): FormData_ => { const c = get(lang); return { types: c.contact.types, cats: c.categories.map((k) => ({ id: k.id, name: k.name, products: k.products.map((s) => ({ slug: s, name: c.products[s as Slug].short })) })) } }
export function Enquiry({ lang, head }: { lang: Lang; head: { title: string; text: string; h1?: boolean } }) {
  const t = ui(lang), c = get(lang), H = head.h1 ? 'h1' : 'h2'
  return (
    <section className={head.h1 ? 'enq first' : 'enq'} id="request"><div className="wrap enq-in">
      <div className="enq-l"><H className="h2">{head.title}</H><p>{head.text}</p>
        <dl><dt>{t.address}</dt><dd>Al Raas Commodities Trading FZCO<br />{t.addr}<br />P.O. Box 449115</dd><dt>{t.phone}</dt><dd><a href={PHONE_HREF}>{PHONE}</a></dd><dt>LinkedIn</dt><dd><a href={LINKEDIN} target="_blank" rel="noopener">Al Raas Commodities Trading FZCO</a></dd></dl>
        {head.h1 && <p className="note">{c.contact.office}</p>}
      </div>
      <EnquiryForm t={t} data={formData(lang)} />
    </div></section>
  )
}
export function OfficeMap({ lang }: { lang: Lang }) {
  const t = ui(lang), c = get(lang)
  return <section className="map wrap"><iframe title={t.mapTitle} src={c.contact.map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /><div className="map-c"><h2 className="h3">{t.office}</h2><p>{t.addr}</p><a className="lnk" href={c.contact.mapLink} target="_blank" rel="noopener">{t.openMap}</a></div></section>
}
