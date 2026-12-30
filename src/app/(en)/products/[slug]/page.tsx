import { ProductPage } from '@/components/pages/ProductPage'
import { get, slugs, type Slug } from '@/lib/content'
import { meta } from '@/lib/seo'
type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => slugs.map((slug) => ({ slug }))
export async function generateMetadata({ params }: P) { const s = (await params).slug as Slug; return meta('en', `products/${s}/`, get('en').products[s].meta) }
export default async function Page({ params }: P) { return <ProductPage lang="en" slug={(await params).slug as Slug} /> }
