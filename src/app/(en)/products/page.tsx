import { ProductsPage } from '@/components/pages/ProductsPage'
import { get } from '@/lib/content'
import { meta } from '@/lib/seo'
export const metadata = meta('en', 'products/', get('en').meta.products)
export default function Page() { return <ProductsPage lang="en" /> }
