import { Geologica, Golos_Text } from 'next/font/google'
import { get, LINKEDIN, PHONE, SITE, ui, type Lang } from '@/lib/content'
import { Header } from './Header'
import { Footer } from './Footer'
import { Effects } from './Effects'

const head = Geologica({ subsets: ['latin', 'cyrillic'], weight: ['300', '400', '500'], variable: '--f-head', display: 'swap' })
const body = Golos_Text({ subsets: ['latin', 'cyrillic'], weight: ['400', '500', '600'], variable: '--f-body', display: 'swap' })

export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const t = ui(lang), c = get(lang)
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Al Raas Commodities Trading FZCO', url: SITE + '/', logo: SITE + '/img/logo.png', telephone: PHONE, sameAs: [LINKEDIN], address: { '@type': 'PostalAddress', streetAddress: t.addr, postOfficeBoxNumber: '449115', addressCountry: 'AE' } }
  return (
    <html lang={lang} className={`${head.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "try{var m=localStorage.getItem('motion');if(m?m==='off':matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('still')}catch(e){}" }} />
        <a className="skip" href="#main">{t.skip}</a>
        <Header lang={lang} t={t} />
        <main id="main">{children}</main>
        <Footer lang={lang} t={t} c={c} />
        <Effects />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  )
}
