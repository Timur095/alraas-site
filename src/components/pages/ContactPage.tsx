import { get, type Lang } from '@/lib/content'
import { Enquiry, OfficeMap } from '../Blocks'
export function ContactPage({ lang }: { lang: Lang }) { const c = get(lang).contact; return <><Enquiry lang={lang} head={{ title: c.h1, text: c.lead, h1: true }} /><OfficeMap lang={lang} /></> }
