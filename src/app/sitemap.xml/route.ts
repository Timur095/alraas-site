import { SITE } from '@/lib/content'
import { xml } from '@/lib/sitemap'
export const dynamic = 'force-static'
export const GET = () => xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${SITE}/en/sitemap.xml</loc></sitemap><sitemap><loc>${SITE}/ru/sitemap.xml</loc></sitemap></sitemapindex>`)
