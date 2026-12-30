'use client'
import { useEffect, useId, useRef, useState } from 'react'
import { PHONE, PHONE_HREF, type Ui } from '@/lib/content'

type Err = Partial<Record<'name' | 'email' | 'phone' | 'message', string>>
export interface FormData_ { cats: { id: string; name: string; products: { slug: string; name: string }[] }[]; types: string[][] }

/**
 * Posts to the existing /send.php with the field names it already understands
 * (type, name, company, email, product, message, _gotcha). The new fields are also written
 * into the message text, so they reach the mailbox without touching the server script.
 */
export function EnquiryForm({ t, data }: { t: Ui; data: FormData_ }) {
  const f = t.f, id = useId(), form = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null)
  const [cat, setCat] = useState(''), [prod, setProd] = useState(''), [type, setType] = useState('buyer'), [err, setErr] = useState<Err>({}), [st, setSt] = useState<'idle' | 'busy' | 'ok' | 'fail' | 'offline'>('idle')
  useEffect(() => {
    const q = new URLSearchParams(location.search), p = q.get('product'), y = q.get('type'), c = q.get('category')
    const k = data.cats.find((x) => x.products.some((s) => s.slug === p))
    if (k && p) { setCat(k.id); setProd(p) } else if (c && data.cats.some((x) => x.id === c)) setCat(c)
    if (y && data.types.some(([v]) => v === y)) setType(y)
  }, [data])
  useEffect(() => { if (st === 'ok') done.current?.focus() }, [st])
  const check = (d: FormData): Err => {
    const e: Err = {}, v = (k: string) => String(d.get(k) ?? '').trim()
    if (!v('name')) e.name = f.eName
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) e.email = f.eEmail
    if (v('phone') && !/^\+?[\d\s()\-.]{6,22}$/.test(v('phone'))) e.phone = f.ePhone
    if (!v('message')) e.message = f.eMsg
    return e
  }
  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (st === 'busy') return
    const el = ev.currentTarget, d = new FormData(el), e = check(d)
    setErr(e)
    const first = Object.keys(e)[0]
    if (first) { (el.elements.namedItem(first) as HTMLElement).focus(); return }
    if (!navigator.onLine) { setSt('offline'); return }
    const extra: [string, string][] = [[f.phone, String(d.get('phone') ?? '')], [f.category, data.cats.find((c) => c.id === cat)?.name ?? ''], [f.volume, String(d.get('volume') ?? '')], [f.dest, String(d.get('destination') ?? '')]]
    const add = extra.filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`).join('\n')
    if (add) d.set('message', `${String(d.get('message')).trim()}\n\n${add}`)
    setSt('busy')
    try {
      const r = await fetch(el.action, { method: 'POST', body: new URLSearchParams([...d].map(([k, v]) => [k, String(v)])), headers: { Accept: 'text/html,application/json' }, signal: AbortSignal.timeout(25000) })
      if (!r.ok) throw new Error(String(r.status))
      setSt('ok')
    } catch { setSt(navigator.onLine ? 'fail' : 'offline') }
  }
  if (st === 'ok') return <div className="form done" ref={done} tabIndex={-1} role="status"><h2 className="h3">{f.ok}</h2><p>{f.okText}</p><button type="button" className="btn ghost" onClick={() => { setSt('idle'); setProd(''); setCat('') }}>{f.again}</button></div>
  const products = data.cats.filter((c) => !cat || c.id === cat)
  const F = ({ k, req, children }: { k: string; req?: boolean; children: React.ReactNode }) => <label htmlFor={id + k}>{children}{req && <em> *<span className="sr"> {f.req}</span></em>}</label>
  const E = ({ k }: { k: keyof Err }) => (err[k] ? <p className="err" id={id + k + 'e'}>{err[k]}</p> : null)
  const a = (k: keyof Err) => ({ 'aria-invalid': !!err[k], 'aria-describedby': err[k] ? id + k + 'e' : undefined, onInput: () => err[k] && setErr({ ...err, [k]: undefined }) })
  return (
    <form ref={form} className="form" method="POST" action="/send.php" name="enquiry" noValidate onSubmit={submit}>
      <h2 className="h3">{f.title}</h2>
      <p className="hp" aria-hidden><label>Website <input name="_gotcha" tabIndex={-1} autoComplete="off" /></label></p>
      <fieldset><legend>{f.type}</legend><div className="seg">{data.types.map(([v, n]) => <label key={v}><input type="radio" name="type" value={v} checked={type === v} onChange={() => setType(v)} /><span>{n}</span></label>)}</div></fieldset>
      <div className="fld">{F({ k: 'name', req: true, children: f.name })}<input id={id + 'name'} name="name" autoComplete="name" required {...a('name')} />{E({ k: 'name' })}</div>
      <div className="fld">{F({ k: 'company', children: f.company })}<input id={id + 'company'} name="company" autoComplete="organization" /></div>
      <div className="fld">{F({ k: 'email', req: true, children: f.email })}<input id={id + 'email'} name="email" type="email" autoComplete="email" required {...a('email')} />{E({ k: 'email' })}</div>
      <div className="fld">{F({ k: 'phone', children: f.phone })}<input id={id + 'phone'} name="phone" type="tel" autoComplete="tel" {...a('phone')} />{E({ k: 'phone' })}</div>
      <div className="fld">{F({ k: 'cat', children: f.category })}<select id={id + 'cat'} value={cat} onChange={(e) => { setCat(e.target.value); setProd('') }}><option value="">{f.anyCat}</option>{data.cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      <div className="fld">{F({ k: 'product', children: f.product })}<select id={id + 'product'} name="product" value={prod} onChange={(e) => setProd(e.target.value)}><option value="">{f.anyProduct}</option>{products.map((c) => <optgroup key={c.id} label={c.name}>{c.products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</optgroup>)}</select></div>
      <div className="fld">{F({ k: 'volume', children: f.volume })}<input id={id + 'volume'} name="volume" placeholder={f.volumePh} /></div>
      <div className="fld">{F({ k: 'dest', children: f.dest })}<input id={id + 'dest'} name="destination" placeholder={f.destPh} /></div>
      <div className="fld full">{F({ k: 'message', req: true, children: f.msg })}<textarea id={id + 'message'} name="message" rows={4} placeholder={f.msgPh} required {...a('message')} />{E({ k: 'message' })}</div>
      <div className="full send"><button className="btn big" type="submit" aria-disabled={st === 'busy'}>{st === 'busy' ? f.sending : f.submit}</button><p>{f.reply}</p></div>
      <div className="full" role="alert">{st === 'fail' && <p className="err box">{f.fail} <a href={PHONE_HREF}>{PHONE}</a>.</p>}{st === 'offline' && <p className="err box">{f.offline}</p>}</div>
    </form>
  )
}
