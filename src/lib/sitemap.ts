import { SITE, path, slugs, type Lang } from './content'
const pages = ['', 'products/', ...slugs.map((s) => `products/${s}/`), 'about/', 'contact/']
export const xml = (b: string) => new Response(`<?xml version="1.0" encoding="utf-8"?>\n${b}`, { headers: { 'content-type': 'application/xml' } })
export const urlset = (l: Lang) => xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${pages.map((p) => `<url><loc>${SITE}${path(l, p)}</loc><xhtml:link rel="alternate" hreflang="en" href="${SITE}${path('en', p)}"/><xhtml:link rel="alternate" hreflang="ru" href="${SITE}${path('ru', p)}"/></url>`).join('')}</urlset>`)
