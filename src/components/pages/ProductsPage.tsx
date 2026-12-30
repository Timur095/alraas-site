import Link from 'next/link'
import { CAT_SCENE, get, path, ui, type Lang, type Slug } from '@/lib/content'
import { Scene } from '../Scene'
export function ProductsPage({ lang }: { lang: Lang }) {
  const c = get(lang), t = ui(lang)
  return <>
    <section className="phead wrap"><h1 className="h1">{t.products}</h1><p>{c.productsLead}</p><nav aria-label={t.f.category}><ul className="jump">{c.categories.map((k) => <li key={k.id}><a href={`#${k.id}`}>{k.name}</a></li>)}</ul></nav></section>
    {c.categories.map((k, i) => (
      <section key={k.id} id={k.id} className="csec"><div className="wrap">
        <div className="cstage"><Scene id={CAT_SCENE[k.id]} alt={k.name} orbit eager={i === 0} /><span className="hint">{t.drag}</span><h2 className="h2">{k.name}</h2></div>
        <div className="cbody"><div><h3 className="h3">{k.title}</h3><p>{k.text}</p><Link className="btn" href={path(lang, `contact/?category=${k.id}`)}>{t.offer}<span className="sr">: {k.name}</span></Link></div>
          <ul className="rows">{k.products.map((s) => { const p = c.products[s as Slug]; return <li key={s} data-reveal><Link href={path(lang, `products/${s}/`)}><b>{p.short}</b><span className="gr">{p.grade}</span><span className="su">{p.summary}</span></Link></li> })}</ul></div>
      </div></section>))}
  </>
}
