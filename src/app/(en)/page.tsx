import { HomePage } from '@/components/pages/HomePage'
import { get } from '@/lib/content'
import { meta } from '@/lib/seo'
export const metadata = meta('en', '', get('en').meta.home)
export default function Page() { return <HomePage lang="en" /> }
