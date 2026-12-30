import Link from 'next/link'
import { CAT_SCENE, SITE, get, path, ui, type Lang, type Slug } from '@/lib/content'
import { Scene } from '../Scene'
type B = { t: string; text?: string; items?: string[] }
type Spec = { title: string; head: string[]; rows: string[][]; note: string }
export function ProductPage({ lang, slug }: { lang: Lang; slug: Slug }) {
  const c = get(lang), t = ui(lang), p = c.products[slug], k = c.categories.find((x) => x.id === p.category)!, rel = k.products.filter((s) => s !== slug), ask = path(lang, `contact/?product=${slug}`)
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[t.home, ''], [t.products, 'products/'], [p.name, `products/${slug}/`]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path(lang, u) })) }
  return <>
    <section className="prod-h"><Scene id={CAT_SCENE[k.id]} alt={k.name} orbit shift eager /><div className="prod-shade" />
      <div className="wrap prod-hi"><nav className="crumbs" aria-label="Breadcrumb"><Link href={path(lang, 'products/')}>{t.products}</Link><Link href={path(lang, `products/#${k.id}`)}>{k.name}</Link></nav><h1 className="h1">{p.name}</h1><p>{p.lead}</p><div className="acts"><Link className="btn big" href={ask}>{t.offer}</Link>{p.specs.length > 0 && <a className="btn big ghost" href="#spec">{t.spec}</a>}</div></div>
    </section>
    <section className="wrap prod-b">
      <div className="prose">{p.sections.map((s) => <div key={s.h} data-reveal><h2>{s.h}</h2>{(s.body as B[]).map((b, i) => b.t === 'ul' ? <ul key={i}>{b.items!.map((x) => <li key={x}>{x}</li>)}</ul> : <p key={i}>{b.text}</p>)}</div>)}</div>
      <aside className="glass facts"><p className="grade">{p.grade}</p>{p.facts.length > 0 && <><h2>{t.facts}</h2><dl>{(p.facts as string[][]).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></>}<Link className="btn" href={ask}>{t.offer}</Link></aside>
    </section>
    {(p.specs as Spec[]).map((s, i) => <section key={i} className="wrap spec" id={i ? undefined : 'spec'}><h2 className="h2">{t.spec}</h2><div className="tw" tabIndex={0} role="region" aria-label={s.title}><table><caption>{s.title}</caption><thead><tr>{s.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{s.rows.map((r) => <tr key={r[0]}>{r.map((x, j) => j ? <td key={j}>{x}</td> : <th key={j} scope="row">{x}</th>)}</tr>)}</tbody></table></div>{s.note && <p className="note">{s.note}</p>}</section>)}
    {rel.length > 0 && <section className="wrap rel"><h2 className="h3">{t.sameCat}</h2><ul className="rows">{rel.map((s) => { const q = c.products[s as Slug]; return <li key={s}><Link href={path(lang, `products/${s}/`)}><b>{q.short}</b><span className="gr">{q.grade}</span><span className="su">{q.summary}</span></Link></li> })}</ul></section>}
    <section className="wrap"><div className="need"><h2 className="h2">{t.needThis}</h2><p>{t.needText}</p><Link className="btn big" href={ask}>{t.offer}</Link></div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
  </>
}
