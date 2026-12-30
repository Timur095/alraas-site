import type { Metadata } from 'next'
import { SITE, path, type Lang } from './content'
export function meta(l: Lang, p: string, m: { title: string; description: string }): Metadata {
  return {
    title: m.title, description: m.description, metadataBase: new URL(SITE),
    alternates: { canonical: path(l, p), languages: { en: path('en', p), ru: path('ru', p), 'x-default': path('en', p) } },
    openGraph: { title: m.title, description: m.description, type: 'website', url: path(l, p), locale: l === 'ru' ? 'ru_RU' : 'en_US', siteName: 'Al Raas Commodities Trading FZCO', images: [{ url: '/img/og.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' }, icons: { icon: '/img/favicon.png' },
  }
}
