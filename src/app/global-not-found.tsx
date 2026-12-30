import type { Metadata } from 'next'
import { Shell } from '@/components/Shell'
import { ui } from '@/lib/content'
import './globals.css'
export const metadata: Metadata = { title: '404 | Al Raas' }
export default function NotFound() {
  return <Shell lang="en"><section className="nf wrap">{(['en', 'ru'] as const).map((l) => <div key={l} lang={l}><h1 className="h2">{ui(l).nf}</h1><p>{ui(l).nfText}</p><a className="btn" href={l === 'ru' ? '/ru/' : '/'}>{ui(l).home}</a> <a className="btn ghost" href={l === 'ru' ? '/ru/products/' : '/products/'}>{ui(l).products}</a></div>)}</section></Shell>
}
